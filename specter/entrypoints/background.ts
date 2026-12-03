// Real force-state via the Chrome DevTools Protocol (CSS.forcePseudoState).
// This is how DevTools forces :hover/:focus/:active — works on any site,
// including cross-origin and Tailwind, where reading stylesheets can't.

declare const chrome: any;
const attached = new Set<number>();

async function ensure(tabId: number) {
  if (attached.has(tabId)) return;
  await chrome.debugger.attach({ tabId }, "1.3");
  attached.add(tabId);
  await chrome.debugger.sendCommand({ tabId }, "DOM.enable");
  await chrome.debugger.sendCommand({ tabId }, "CSS.enable");
}

async function force(tabId: number, selector: string, states: string[]) {
  await ensure(tabId);
  const doc = await chrome.debugger.sendCommand({ tabId }, "DOM.getDocument", { depth: 1 });
  const q = await chrome.debugger.sendCommand({ tabId }, "DOM.querySelector", { nodeId: doc.root.nodeId, selector });
  if (!q || !q.nodeId) return;
  await chrome.debugger.sendCommand({ tabId }, "CSS.forcePseudoState", { nodeId: q.nodeId, forcedPseudoClasses: states });
}

async function detach(tabId: number) {
  try { await chrome.debugger.detach({ tabId }); } catch {} // always attempt, even if our set is stale
  attached.delete(tabId);
}

// Extract a dominant-colour palette from ANY image. We fetch the bytes here in
// the background (extension host perms bypass the page's cross-origin wall) and
// decode them with OffscreenCanvas, so getImageData never taints — unlike the
// content script reading an on-page <img>, which fails on cross-origin images.
// Build a representative palette from raw RGBA pixels. Clusters by coarse
// colour, but stores each cluster's TRUE average (not a quantised swatch) and
// ranks by frequency × saturation so vivid brand colours beat anti-aliasing
// halos and near-white backgrounds. Dedupes near-identical results.
function paletteFromPixels(d: Uint8ClampedArray): string[] {
  const buckets: Record<number, { r: number; g: number; b: number; n: number; w: number }> = {};
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) continue; // skip transparent
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4); // 16 levels/channel
    const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    const w = 1 + 3 * sat; // boost vivid pixels so the gradient wins over the bg
    const e = buckets[key] || (buckets[key] = { r: 0, g: 0, b: 0, n: 0, w: 0 });
    e.r += r; e.g += g; e.b += b; e.n++; e.w += w;
  }
  const hex = (r: number, g: number, b: number) => "#" + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
  const ranked = Object.values(buckets)
    .sort((a, b) => b.w - a.w)
    .map((e) => ({ r: e.r / e.n, g: e.g / e.n, b: e.b / e.n }));
  const out: { r: number; g: number; b: number }[] = [];
  for (const c of ranked) {
    if (out.some((o) => Math.abs(o.r - c.r) + Math.abs(o.g - c.g) + Math.abs(o.b - c.b) < 40)) continue; // dedupe near-identical
    out.push(c);
    if (out.length === 6) break;
  }
  return out.map((c) => hex(c.r, c.g, c.b));
}

const MIME_FMT: Record<string, string> = {
  "image/png": "PNG", "image/jpeg": "JPG", "image/jpg": "JPG", "image/webp": "WEBP",
  "image/gif": "GIF", "image/svg+xml": "SVG", "image/avif": "AVIF", "image/bmp": "BMP",
  "image/x-icon": "ICO", "image/vnd.microsoft.icon": "ICO", "image/heic": "HEIC",
};
function fmtFromMime(mime: string): string {
  return MIME_FMT[mime.split(";")[0].trim().toLowerCase()] || (mime.split("/")[1] || mime).toUpperCase().slice(0, 5);
}

// Returns the palette AND the true format read from the response/blob MIME type
// (accurate even when the URL has no file extension, e.g. CDN paths).
async function imageInfo(url: string): Promise<{ palette: string[] | null; fmt: string | null }> {
  const res = await fetch(url, { credentials: "include" });
  const blob = await res.blob();
  const mime = blob.type || res.headers.get("content-type") || "";
  const fmt = mime ? fmtFromMime(mime) : null;
  let palette: string[] | null = null;
  try {
    const bmp = await createImageBitmap(blob);
    const n = 64;
    const c = new OffscreenCanvas(n, n);
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.imageSmoothingEnabled = false; // keep real pixels — don't blend strokes into the bg
      ctx.drawImage(bmp, 0, 0, n, n);
      palette = paletteFromPixels(ctx.getImageData(0, 0, n, n).data);
    }
    bmp.close();
  } catch { /* SVG/decoder issues → palette stays null, fmt still useful */ }
  return { palette, fmt };
}

export default defineBackground(() => {
  chrome.runtime.onMessage.addListener((msg: any, sender: any, send: any) => {
    if (msg?.type === "imgInfo") {
      imageInfo(msg.url).then((r) => send(r)).catch(() => send({ palette: null, fmt: null }));
      return true;
    }
    if (msg?.type === "convert") {
      // Re-encode a raster image to another format (e.g. WebP) at the given quality,
      // cross-origin-safe (we fetch the bytes here). Returns a data URL.
      (async () => {
        const res = await fetch(msg.url, { credentials: "include" });
        const bmp = await createImageBitmap(await res.blob());
        const cv = new OffscreenCanvas(bmp.width, bmp.height);
        cv.getContext("2d")!.drawImage(bmp, 0, 0); bmp.close();
        const out = await cv.convertToBlob({ type: "image/" + msg.format, quality: msg.quality });
        const bytes = new Uint8Array(await out.arrayBuffer());
        let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + 0x8000)));
        return { dataUrl: `data:image/${msg.format};base64,${btoa(bin)}`, size: out.size, w: cv.width, h: cv.height };
      })().then((r) => send(r)).catch(() => send(null));
      return true;
    }
    if (msg?.type === "capture") {
      // Snapshot the visible tab; the content script crops to the element rect.
      const winId = sender?.tab?.windowId;
      chrome.tabs.captureVisibleTab(winId, { format: "png" }).then((url: string) => send(url)).catch(() => send(null));
      return true;
    }
  });
  // A long-lived port keeps the service worker awake during inspection, so
  // force/detach run instantly instead of after a cold-start delay.
  // With allFrames:true every frame opens its own port for the same tabId; we
  // ref-count them so one frame unloading doesn't detach the debugger (and kill
  // force-state) for the still-active frames.
  const portCount = new Map<number, number>();
  chrome.runtime.onConnect.addListener((port: any) => {
    if (port.name !== "specter-inspect") return;
    const tabId = port.sender?.tab?.id;
    if (tabId != null) portCount.set(tabId, (portCount.get(tabId) || 0) + 1);
    port.onMessage.addListener(async (m: any) => {
      if (tabId == null) return;
      if (m.type === "force") { try { await force(tabId, m.selector, m.states); } catch {} try { port.postMessage({ type: "forced" }); } catch {} }
      else if (m.type === "detach") { await detach(tabId); }
    });
    port.onDisconnect.addListener(() => {
      if (tabId == null) return;
      const n = (portCount.get(tabId) || 1) - 1;
      if (n <= 0) { portCount.delete(tabId); detach(tabId); } else portCount.set(tabId, n);
    });
  });
  chrome.debugger.onDetach.addListener((src: any) => { if (src.tabId != null) attached.delete(src.tabId); });
});
