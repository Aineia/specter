import {ghostClose} from "./overlay-controls.js";
// Viewport stitching deliberately uses the browser's rendered pixels. No DOM
// cloning, page resizing, or hiding viewport-sized fixed app shells.
const MAX_TILES = 64;
const MAX_PIXELS = 80_000_000;
const MAX_SIDE = 32760;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tick = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
const check = (signal) => { if (signal?.aborted) throw new Error("Screenshot cancelled."); };
const isRoot = (target) => target === document.scrollingElement;
const parentOf = (node) => node.parentElement || node.getRootNode()?.host || null;
function* elementsIn(root) {
  for (const element of root.querySelectorAll("*")) {
    yield element;
    if (element.shadowRoot && element.id !== "specter-inspector" && !element.hasAttribute("data-specter-capture-ui")) yield* elementsIn(element.shadowRoot);
  }
}
const dimensions = (target) => isRoot(target)
  ? { width: Math.max(target.scrollWidth, target.clientWidth), height: Math.max(target.scrollHeight, target.clientHeight), vw: document.documentElement.clientWidth, vh: innerHeight }
  : { width: target.scrollWidth, height: target.scrollHeight, vw: target.clientWidth, vh: target.clientHeight };

export function scrollAreas() {
  const output = [];
  const visit = (root) => {
    for (const el of root.querySelectorAll("*")) {
      if (el.id === "specter-inspector" || el.closest("[data-specter-capture-ui]")) continue;
      if (el.shadowRoot) visit(el.shadowRoot);
      if (el === document.scrollingElement || el === document.body) continue;
      const box = el.getBoundingClientRect(), css = getComputedStyle(el);
      if (box.width < 160 || box.height < 120 || box.bottom <= 0 || box.right <= 0 || box.top >= innerHeight || box.left >= innerWidth || css.visibility === "hidden" || css.display === "none") continue;
      if ((el.scrollHeight > el.clientHeight + 4 && /auto|scroll/.test(css.overflowY)) || (el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(css.overflowX))) output.push(el);
    }
  };
  visit(document);
  return output.sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight).slice(0, 8);
}

function patchStyle(el, prop, value, changes) {
  const previous = el.style.getPropertyValue(prop), priority = el.style.getPropertyPriority(prop);
  changes.push(() => previous ? el.style.setProperty(prop, previous, priority) : el.style.removeProperty(prop));
  el.style.setProperty(prop, value, "important");
}

function viewportRect(target, frameCrop) {
  let local;
  if (isRoot(target)) local = { x: 0, y: 0, width: document.documentElement.clientWidth, height: innerHeight };
  else {
    const rect = target.getBoundingClientRect();
    // Rotation/skew cannot be reconstructed by axis-aligned viewport crops.
    for (let el = target; el; el = parentOf(el)) {
      const transform = getComputedStyle(el).transform;
      if (transform !== "none") {
        const matrix = new DOMMatrixReadOnly(transform);
        if (!matrix.is2D || Math.abs(matrix.b) > .001 || Math.abs(matrix.c) > .001 || matrix.a <= 0 || matrix.d <= 0) throw new Error("This area is rotated or transformed in 3D. Capture the page or open the preview in a new tab.");
      }
    }
    const sx = rect.width / target.offsetWidth, sy = rect.height / target.offsetHeight;
    local = { x: rect.left + target.clientLeft * sx, y: rect.top + target.clientTop * sy, width: target.clientWidth * sx, height: target.clientHeight * sy };
    for (let ancestor = parentOf(target); ancestor && ancestor !== document.body; ancestor = parentOf(ancestor)) {
      const css = getComputedStyle(ancestor), rect = ancestor.getBoundingClientRect();
      if (/hidden|clip|auto|scroll/.test(css.overflowX) && (local.x < rect.left - 1 || local.x + local.width > rect.right + 1) || /hidden|clip|auto|scroll/.test(css.overflowY) && (local.y < rect.top - 1 || local.y + local.height > rect.bottom + 1)) throw new Error("The selected area is clipped by its parent. Enlarge it or open the preview in a new tab.");
    }
  }
  if (local.x < -1 || local.y < -1 || local.x + local.width > innerWidth + 1 || local.y + local.height > innerHeight + 1) throw new Error("The selected area must fit on screen. Enlarge the preview or open it in a new tab.");
  if (!frameCrop) return { ...local, screenWidth: innerWidth };
  const sx = frameCrop.width / innerWidth, sy = frameCrop.height / innerHeight;
  return { x: frameCrop.x + local.x * sx, y: frameCrop.y + local.y * sy, width: local.width * sx, height: local.height * sy, screenWidth: frameCrop.screenWidth };
}

async function settle(target, signal) {
  await tick(); await wait(100); check(signal);
  const root = isRoot(target) ? document : target;
  const images = [...root.querySelectorAll("img")].filter((img) => {
    const r = img.getBoundingClientRect(); return !img.complete && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  });
  if (images.length) await Promise.race([Promise.all(images.map((img) => img.decode().catch(() => {}))), wait(1200)]);
  check(signal);
}

export async function browserTile() {
  const result = await chrome.runtime.sendMessage({ type: "captureTile" });
  if (!result?.dataUrl) throw new Error(result?.error || "Could not capture this tab. Keep it active and try again.");
  return result.dataUrl;
}

// Returns a complete PNG, or throws. Failed/missing tiles never produce a
// supposedly successful partial image. All mutations are undone in finally.
export async function captureFullPage({ target = document.scrollingElement, frameCrop, takeTile = browserTile, signal, onProgress = () => {} } = {}) {
  if (!target?.isConnected) throw new Error("The capture target is no longer available.");
  const changes = [], x = target.scrollLeft, y = target.scrollTop;
  const overlay = document.getElementById("specter-inspector");
  const pause = document.createElement("style");
  pause.textContent = "*{scroll-behavior:auto!important;scroll-snap-type:none!important;animation-play-state:paused!important;transition:none!important;caret-color:transparent!important}";
  document.documentElement.append(pause);
  try {
    check(signal);
    if (overlay) patchStyle(overlay, "visibility", "hidden", changes);
    patchStyle(target, "scroll-behavior", "auto", changes);
    patchStyle(target, "scroll-snap-type", "none", changes);
    patchStyle(target, "overflow-anchor", "none", changes);
    // Sticky headers become normal-flow content once, instead of recurring in
    // every tile. Fixed shells and fixed containers with descendants stay intact.
    const fixed = [];
    for (const el of elementsIn(isRoot(target) ? document : target)) {
      if (el === overlay || overlay?.contains(el) || el.closest("[data-specter-capture-ui]")) continue;
      const css = getComputedStyle(el);
      if (css.position === "sticky") {
        patchStyle(el, "position", "relative", changes);
        for (const prop of ["top", "right", "bottom", "left"]) patchStyle(el, prop, "auto", changes);
      } else if (css.position === "fixed" && !el.contains(target)) {
        const rect = el.getBoundingClientRect();
        if (rect.height <= innerHeight * .3 && rect.width * rect.height < innerWidth * innerHeight * .35 && !el.querySelector("iframe")) fixed.push({ el, bottom: rect.top >= innerHeight / 2, value: el.style.getPropertyValue("visibility"), priority: el.style.getPropertyPriority("visibility") });
      }
    }
    for (const entry of fixed) changes.push(() => entry.value ? entry.el.style.setProperty("visibility", entry.value, entry.priority) : entry.el.style.removeProperty("visibility"));
    if (document.fonts) await Promise.race([document.fonts.ready, wait(1500)]);
    // Warm lazy content without changing viewport dimensions. Bound growth so
    // infinite feeds cannot keep the browser scrolling or allocate forever.
    target.scrollTo({ left: 0, top: 0, behavior: "instant" });
    let size = dimensions(target), steps = 0, previousHeight = 0;
    const started = performance.now();
    while (true) {
      check(signal);
      if (++steps > MAX_TILES || performance.now() - started > 20000) throw new Error("This page keeps loading or is too long. Capture a smaller area instead.");
      const nextY = Math.min((steps - 1) * Math.max(1, size.vh - 1), Math.max(0, size.height - size.vh));
      target.scrollTo({ left: 0, top: nextY, behavior: "instant" });
      await settle(target, signal);
      const next = dimensions(target);
      onProgress("Preparing page", {current:null,total:null});
      if (target.scrollTop + size.vh >= next.height - 1) {
        if (previousHeight === next.height) { size = next; break; }
        previousHeight = next.height;
        await wait(150);
      }
      size = next;
    }
    target.scrollTo({ left: 0, top: 0, behavior: "instant" });
    await settle(target, signal);
    const crop = viewportRect(target, frameCrop);
    const positions = (total, viewport) => {
      if (!Number.isFinite(total) || viewport < 1) throw new Error("This area has no visible size.");
      const result = [0], end = Math.max(0, total - viewport);
      while (result.at(-1) < end) result.push(Math.min(end, result.at(-1) + viewport));
      return result;
    };
    const xs = positions(size.width, size.vw), ys = positions(size.height, size.vh);
    if (xs.length * ys.length > MAX_TILES) throw new Error("This page is too large. Choose a smaller scrollable area.");
    let canvas, context, scaleX, scaleY, count = 0;
    for (const [row, top] of ys.entries()) for (const [column, left] of xs.entries()) {
      check(signal);
      if (!target.isConnected) throw new Error("The page changed during capture. Please try again.");
      target.scrollTo({ left, top, behavior: "instant" });
      await settle(target, signal);
      if (Math.abs(target.scrollLeft - left) > 1 || Math.abs(target.scrollTop - top) > 1) throw new Error("This page prevented scrolling. Choose its scrollable content area instead.");
      const now = dimensions(target);
      if (Math.abs(now.height - size.height) > 1 || Math.abs(now.width - size.width) > 1) throw new Error("The page size changed during capture. Wait for loading to finish, then try again.");
      const currentCrop = viewportRect(target, frameCrop);
      if (Math.abs(currentCrop.x - crop.x) > 1 || Math.abs(currentCrop.y - crop.y) > 1 || Math.abs(currentCrop.width - crop.width) > 1 || Math.abs(currentCrop.height - crop.height) > 1) throw new Error("The preview moved or resized during capture. Please try again.");
      for (const entry of fixed) {
        const show = left === 0 && (entry.bottom ? top === ys.at(-1) : top === 0);
        if (show) entry.value ? entry.el.style.setProperty("visibility", entry.value, entry.priority) : entry.el.style.removeProperty("visibility");
        else entry.el.style.setProperty("visibility", "hidden", "important");
      }
      await tick(); check(signal);
      const url = await takeTile(); check(signal);
      if (Math.abs(target.scrollLeft - left) > 1 || Math.abs(target.scrollTop - top) > 1) throw new Error("The page scrolled during capture. Keep the page still and try again.");
      const image = await createImageBitmap(await (await fetch(url)).blob());
      try {
        const ratio = image.width / crop.screenWidth;
        if (!canvas) {
          scaleX = crop.width / size.vw * ratio; scaleY = crop.height / size.vh * ratio;
          const width = Math.round(size.width * scaleX), height = Math.round(size.height * scaleY);
          if (width < 1 || height < 1 || width > MAX_SIDE || height > MAX_SIDE || width * height > MAX_PIXELS) throw new Error("The image would be too large at this zoom. Zoom out or choose a smaller area.");
          canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
          context = canvas.getContext("2d");
          if (!context) throw new Error("The browser could not allocate the screenshot.");
        }
        if (Math.abs(crop.width / size.vw * ratio - scaleX) > .01 || crop.x * ratio < -1 || crop.y * ratio < -1 || (crop.x + crop.width) * ratio > image.width + 1 || (crop.y + crop.height) * ratio > image.height + 1) throw new Error("Browser zoom or viewport changed during capture. Please try again.");
        // Last scroll positions clamp to the document's bottom/right edge. Draw
        // only the new strip, so overlapping tiles do not overwrite earlier
        // fixed headers or repeat content at fractional device pixel ratios.
        const trimX = column ? xs[column - 1] + size.vw - left : 0;
        const trimY = row ? ys[row - 1] + size.vh - top : 0;
        const dx = Math.round((left + trimX) * scaleX), dy = Math.round((top + trimY) * scaleY);
        context.drawImage(image,
          (crop.x + trimX * crop.width / size.vw) * ratio,
          (crop.y + trimY * crop.height / size.vh) * ratio,
          (size.vw - trimX) * crop.width / size.vw * ratio,
          (size.vh - trimY) * crop.height / size.vh * ratio,
          dx, dy, Math.round((left + size.vw) * scaleX) - dx, Math.round((top + size.vh) * scaleY) - dy);
      } finally { image.close(); }
      onProgress(`Captured ${++count} of ${xs.length * ys.length} sections`, {current:count,total:xs.length*ys.length});
    }
    check(signal);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("The browser could not encode this screenshot. Choose a smaller area.");
    return { blob, width: canvas.width, height: canvas.height };
  } finally {
    for (const restore of changes.reverse()) restore();
    // Restore positions before removing the forced instant scroll behavior.
    target.scrollTo({ left: x, top: y, behavior: "instant" });
    pause.remove();
  }
}

function captureUI(title) {
  const host = document.createElement("div"); host.dataset.specterCaptureUi = "";
  host.style.cssText = "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2147483647;max-width:calc(100vw - 32px)";
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `<style>:host{font:13px system-ui;color-scheme:light}*{box-sizing:border-box}section{width:320px;max-width:calc(100vw - 32px);padding:16px;border:1px solid #dedde5;border-radius:14px;background:#fff;color:#18181d;box-shadow:0 8px 32px #0003}header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}button{font:inherit;cursor:pointer;border:1px solid #dedde5;background:#f7f6fb;color:#18181d;border-radius:8px;padding:9px 12px}button:focus-visible{outline:2px solid #5b4ddb;outline-offset:2px}.target{display:block;width:100%;text-align:left;margin-top:8px}.detail{font-size:12px;color:#595663;margin-top:5px}p{line-height:1.5;margin:10px 0 0}#options{max-height:55vh;overflow:auto}</style><section role="dialog" aria-label="Screenshot"><header><strong></strong><button id="cancel" aria-label="Cancel screenshot">✕</button></header><div id="options"></div></section>`;
  shadow.querySelector("strong").textContent = title;ghostClose(shadow.querySelector("#cancel"));
  document.documentElement.append(host);
  return { host, shadow, options: shadow.querySelector("#options"), cancel: shadow.querySelector("#cancel") };
}

export async function chooseTarget(areas, frames, signal) {
  const ui = captureUI("What would you like to capture?");
  const items = [{ label: "Whole page", detail: "The outer page, including horizontal overflow", kind: "page" }, ...areas.map((target, index) => ({ label: target.getAttribute("aria-label") || target.id || `Scrollable area ${index + 1}`, detail: `${target.scrollWidth} × ${target.scrollHeight} · content only`, kind: "area", target })), ...frames];
  return new Promise((resolve, reject) => {
    const close = () => { ui.host.remove(); document.removeEventListener("keydown", key, true); signal?.removeEventListener("abort", cancel); };
    const cancel = () => { close(); reject(new Error("Screenshot cancelled.")); };
    const key = (event) => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); cancel(); } };
    ui.cancel.onclick = cancel;
    for (const item of items) {
      const button = document.createElement("button"); button.className = "target";
      button.append(document.createTextNode(item.label));
      const detail = document.createElement("div"); detail.className = "detail"; detail.textContent = item.detail;
      button.append(detail); button.onclick = () => { close(); resolve(item); }; ui.options.append(button);
    }
    ui.options.querySelector("button")?.focus();
    document.addEventListener("keydown", key, true); signal?.addEventListener("abort", cancel, { once: true });
  });
}

let active = null;
export function cancelCapture() { active?.abort(); }

export async function captureEmbedded({ frameCrop, signal, onProgress }) {
  const areas = scrollAreas(), root = document.scrollingElement;
  const target = root.scrollHeight <= innerHeight + 4 && areas.length ? areas[0] : root;
  const { blob } = await captureFullPage({ target, frameCrop, signal, onProgress });
  return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob); });
}

export async function launchCapture({ mode = "auto", notify = () => {} } = {}) {
  if (active) { notify("A screenshot is already in progress."); return false; }
  const controller = new AbortController(); active = controller;
  const scrollPositions = [], changes = [];
  let progress, progressId=null, frameId, frameRequest;
  const key = (event) => { if (event.key === "Escape") { event.preventDefault(); event.stopImmediatePropagation(); controller.abort(); } };
  try {
    const areas = scrollAreas();
    let frames = [];
    let visiblePreviews = 0;
    if (mode !== "page" && document.querySelector("iframe")) {
      const result = await chrome.runtime.sendMessage({ type: "captureFrames" });
      for (const frame of document.querySelectorAll("iframe")) {
        const rect = frame.getBoundingClientRect();
        const visibleArea = Math.max(0, Math.min(rect.right, innerWidth) - Math.max(0, rect.left)) * Math.max(0, Math.min(rect.bottom, innerHeight) - Math.max(0, rect.top));
        if (rect.width < 160 || rect.height < 120 || visibleArea < innerWidth * innerHeight * .2) continue;
        visiblePreviews++;
        const source = frame.hasAttribute("srcdoc") ? "about:srcdoc" : frame.src || "about:blank";
        let candidates = (result?.frames || []).filter((entry) => entry.frameId !== 0 && entry.url === source);
        if (candidates.length > 1) candidates = candidates.filter((entry) => Math.abs(entry.width - frame.clientWidth) <= 1 && Math.abs(entry.height - frame.clientHeight) <= 1);
        if (candidates.length === 1) frames.push({ label: frame.title || "App preview", detail: (new URL(source).hostname || "Embedded app") + " · frame content", kind: "frame", frame, frameId: candidates[0].frameId });
      }
    }
    check(controller.signal);
    const root = document.scrollingElement;
    const editorLayout = root.scrollHeight <= innerHeight + 4 && root.scrollWidth <= innerWidth + 4;
    const dominantAreas = areas.filter((area) => area.clientWidth * area.clientHeight >= innerWidth * innerHeight * .3);
    if (mode === "auto" && editorLayout && visiblePreviews && !frames.length) throw new Error("This preview is restricted. Open the app preview in a new tab, then capture it there.");
    const selected = mode === "page" ? { kind: "page" }
      : mode === "auto" && editorLayout && frames.length === 1 ? frames[0]
      : mode === "auto" && editorLayout && !frames.length && dominantAreas.length === 1 ? { kind: "area", target: dominantAreas[0] }
      : mode === "auto" && !editorLayout ? { kind: "page" }
      : areas.length || frames.length ? await chooseTarget(areas, frames, controller.signal) : { kind: "page" };
    check(controller.signal);
    // Save every scrolling ancestor because bringing a preview into view may
    // otherwise leave its editor or document in a different position.
    const element = selected.frame || selected.target;
    for (let node = element ? parentOf(element) : null; node; node = parentOf(node)) scrollPositions.push([node, node.scrollLeft, node.scrollTop]);
    if (element) element.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    document.addEventListener('keydown',key,true);
    progressId=crypto.randomUUID();
    const nativeProgress=await chrome.runtime.sendMessage({type:'openCaptureProgress',id:progressId}).catch(()=>null);
    check(controller.signal);
    let status,bar;
    if(!nativeProgress?.available){progressId=null;progress=captureUI('Saving screenshot');progress.cancel.onclick=()=>controller.abort();status=document.createElement('p');status.setAttribute('role','status');status.textContent='Preparing page';bar=document.createElement('progress');bar.max=1;bar.style.cssText='display:block;width:100%;height:16px;margin:14px 0;accent-color:#5b4ddb';bar.setAttribute('aria-label','Screenshot progress');const hint=document.createElement('p');hint.textContent='Esc · Cancel';hint.style.fontSize='12px';progress.options.append(status,bar,hint);}
    const report=(text,state={})=>{if(progressId)chrome.runtime.sendMessage({type:'updateCaptureProgress',id:progressId,text,...state}).catch(()=>{});else{status.textContent=text;if(state.total){bar.max=state.total;bar.value=state.current;}else bar.removeAttribute('value');}};
    let blob;
    if (selected.kind === "frame") {
      frameId = selected.frameId;
      const inspector = document.getElementById("specter-inspector");
      if (inspector) patchStyle(inspector, "visibility", "hidden", changes);
      const crop = viewportRect(selected.frame);
      if (crop.x < -1 || crop.y < -1 || crop.x + crop.width > innerWidth + 1 || crop.y + crop.height > innerHeight + 1) throw new Error("The preview must fit on screen. Enlarge it or open it in a new tab.");
      frameRequest = crypto.randomUUID();
      const abort = () => { chrome.runtime.sendMessage({ type: "cancelFrameCapture", frameId, requestId: frameRequest }).catch(() => {}); };
      controller.signal.addEventListener("abort", abort, { once: true });
      try {
        if(progress)progress.host.style.visibility = "hidden";
        const result = await chrome.runtime.sendMessage({ type: "captureFrameRequest", frameId, requestId: frameRequest, crop,progressId });
        check(controller.signal);
        if (!result?.dataUrl) throw new Error(result?.error || "This embedded preview cannot be captured. Open it in a new tab and try again.");
        blob = await (await fetch(result.dataUrl)).blob();
      } finally { controller.signal.removeEventListener("abort", abort); }
    } else {
      const result = await captureFullPage({ target: selected.target || document.scrollingElement, signal: controller.signal, onProgress: report, takeTile: async () => {
        if(progress)progress.host.style.visibility = "hidden";
        try { await tick(); return await browserTile(); }
        finally { if(progress)progress.host.style.visibility = ""; }
      } });
      blob = result.blob;
    }
    check(controller.signal);
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url; link.download = selected.kind === "page" ? "specter-page.png" : "specter-preview.png";
    document.documentElement.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    notify("Screenshot saved."); return true;
  } catch (error) { notify(error.message || "Screenshot failed. Please try again."); return false; }
  finally {
    if(progressId)chrome.runtime.sendMessage({type:'closeCaptureProgress',id:progressId}).catch(()=>{});
    progress?.host.remove(); document.removeEventListener("keydown", key, true);
    for (const restore of changes.reverse()) restore();
    for (const [node, x, y] of scrollPositions) node.scrollTo({ left: x, top: y, behavior: "instant" });
    active = null;
  }
}
