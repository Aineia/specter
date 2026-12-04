import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createViewportCapture } from "../recovery-source/capture-background.js";

const moduleSource = await readFile(new URL("../recovery-source/capture-page.js", import.meta.url));
const artifacts = new URL("./artifacts/capture/", import.meta.url);
await mkdir(artifacts, { recursive: true });
const serve = async (req, res) => {
  if(["/overlay-controls.js","/lucide-icons.js"].includes(req.url)){res.setHeader("Content-Type","text/javascript");return res.end(await readFile(new URL("../recovery-source"+req.url,import.meta.url)));}
  if (req.url === "/capture-page.js") { res.setHeader("Content-Type", "text/javascript"); return res.end(moduleSource); }
  res.setHeader("Content-Type", "text/html"); res.end("<!doctype html><html><head><style>body{margin:0}*{box-sizing:border-box}</style></head><body></body></html>");
};
const servers = [createServer(serve), createServer(serve)];
for (const server of servers) await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origins = servers.map((server) => `http://127.0.0.1:${server.address().port}`);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
let context, page, calls, failOn, busy = false;
const errors = [];
async function setup(html, dpr = 1) {
  await context?.close();
  context = await browser.newContext({ viewport: { width: 800, height: 600 }, deviceScaleFactor: dpr });
  page = await context.newPage(); calls = 0; failOn = 0;
  page.on("pageerror", (error) => errors.push(error.message));
  await context.exposeFunction("takeScreenshotTile", async () => {
    assert(!busy, "capture calls must be sequential"); busy = true;
    try {
      if (++calls === failOn) throw new Error("Injected capture failure");
      return "data:image/png;base64," + (await page.screenshot({ type: "png" })).toString("base64");
    } finally { busy = false; }
  });
  await page.goto(origins[0]);
  await page.evaluate((html) => { document.body.innerHTML = html; }, html);
}

async function capture({ frame = page, selector = null, crop = null, points = [], failure = null } = {}) {
  return frame.evaluate(async ({ selector, crop, points, failure }) => {
    const { captureFullPage } = await import("/capture-page.js");
    const target = selector ? document.querySelector(selector) : document.scrollingElement;
    const original = { x: target.scrollLeft, y: target.scrollTop, style: target.style.cssText };
    const controller = new AbortController(); let tiles = 0;
    try {
      const result = await captureFullPage({ target, frameCrop: crop, signal: controller.signal, takeTile: async () => {
        const image = await window.takeScreenshotTile();
        if (++tiles === 1 && failure === "abort") controller.abort();
        if (tiles === 1 && failure === "resize") target.firstElementChild.style.height = "2300px";
        return image;
      } });
      const bitmap = await createImageBitmap(result.blob), canvas = document.createElement("canvas");
      canvas.width = bitmap.width; canvas.height = bitmap.height;
      const ctx = canvas.getContext("2d"); ctx.drawImage(bitmap, 0, 0); bitmap.close();
      const sx = result.width / target.scrollWidth, sy = result.height / target.scrollHeight;
      const samples = points.map(([x, y]) => [...ctx.getImageData(Math.round(x * sx), Math.round(y * sy), 1, 1).data]);
      return { width: result.width, height: result.height, samples, data: canvas.toDataURL(), original, after: { x: target.scrollLeft, y: target.scrollTop, style: target.style.cssText } };
    } catch (error) { return { error: error.message, original, after: { x: target.scrollLeft, y: target.scrollTop, style: target.style.cssText } }; }
  }, { selector, crop, points, failure });
}
async function record(name, result) {
  assert(!result.error, result.error);
  if (result.data) await writeFile(new URL(`${name}.png`, artifacts), Buffer.from(result.data.split(",")[1], "base64"));
  assert.equal(result.after.x, result.original.x, "restore horizontal scroll");
  assert.equal(result.after.y, result.original.y, "restore vertical scroll");
}
const rgb = (sample) => sample.slice(0, 3);
let passed = 0;
async function test(name, run) { await run(); console.log("PASS:", name); passed++; }
try {
  await test("document, fixed/sticky content once, bottom tile and scroll/style restoration", async () => {
    await setup('<header id="fixed" style="position:fixed;top:0;width:100%;height:30px;background:#ff00ff;z-index:5;visibility:visible!important"></header><div id="sticky" style="position:sticky;top:0;height:40px;background:#ffff00"></div><div style="height:550px;background:#ff0000"></div><div style="height:550px;background:#00ff00"></div><div style="height:550px;background:#0000ff"></div><footer style="position:fixed;bottom:0;height:20px;width:100%;background:#00ffff"></footer><div id="specter-inspector" style="position:fixed;inset:0;visibility:visible!important;background:#000"></div>');
    await page.evaluate(() => { document.documentElement.style.setProperty("scroll-behavior", "smooth", "important"); scrollTo({ top: 220, behavior: "instant" }); });
    const r = await capture({ points: [[400, 10], [400, 300], [400, 800], [400, 1300], [400, 1680]] });
    await record("document", r); assert.equal(r.height, 1690);
    assert.deepEqual(r.samples.map(rgb), [[255, 0, 255], [255, 0, 0], [0, 255, 0], [0, 0, 255], [0, 255, 255]]);
    assert.equal(await page.locator("#fixed").evaluate((el) => el.style.getPropertyPriority("visibility")), "important");
    assert.equal(await page.locator("#sticky").evaluate((el) => el.style.position), "sticky");
    assert.equal(await page.locator("#specter-inspector").evaluate((el) => el.style.visibility), "visible");
  });
  for (const dpr of [1, 1.25, 2]) await test(`2D overflow and pixel scale ${dpr}`, async () => {
    await setup('<div style="display:grid;grid-template-columns:600px 600px;width:1200px;height:1400px"><div style="background:#ff0000"></div><div style="background:#00ff00"></div><div style="background:#0000ff"></div><div style="background:#ffff00"></div></div>', dpr);
    const r = await capture({ points: [[200, 200], [1000, 200], [200, 1200], [1000, 1200]] });
    await record(`overflow-${dpr}`, r); assert.equal(r.width, 1200 * dpr); assert.equal(r.height, 1400 * dpr);
    assert.deepEqual(r.samples.map(rgb), [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0]]);
  });
  await test("nested scroll inside fixed app shell, styles and scroll restored", async () => {
    await setup('<main style="position:fixed;inset:0;display:flex;background:#222"><nav style="width:180px;flex:none">EDITOR</nav><div id="pane" style="width:620px;height:600px;overflow:auto;scroll-behavior:smooth!important;scroll-snap-type:y mandatory!important"><div style="height:700px;background:#ff0000"></div><div style="height:700px;background:#00ff00"></div><div style="height:700px;background:#0000ff"></div></div></main>');
    await page.locator("#pane").evaluate((el) => el.scrollTo({ top: 137, behavior: "instant" }));
    const r = await capture({ selector: "#pane", points: [[100, 100], [100, 1000], [100, 2000]] });
    await record("fixed-app-pane", r); assert.equal(r.width, 620); assert.equal(r.height, 2100);
    assert.deepEqual(r.samples.map(rgb), [[255, 0, 0], [0, 255, 0], [0, 0, 255]]);
    assert.equal(await page.locator("#pane").evaluate((el) => el.style.getPropertyPriority("scroll-behavior")), "important");
  });
  await test("scaled preview and borders", async () => {
    await setup('<div id="pane" style="position:fixed;left:80px;top:30px;transform:scale(.75);transform-origin:top left;width:800px;height:600px;overflow:auto;border:4px solid black"><div style="height:700px;background:#ff0000"></div><div style="height:700px;background:#00ff00"></div><div style="height:700px;background:#0000ff"></div></div>');
    const r = await capture({ selector: "#pane", points: [[100, 100], [100, 1000], [100, 2000]] });
    await record("scaled-preview", r); assert.equal(r.width, 594); assert.equal(r.height, 1575);
    assert.deepEqual(r.samples.map(rgb), [[255, 0, 0], [0, 255, 0], [0, 0, 255]]);
  });
  await test("lazy layout growth settles before capture", async () => {
    await setup('<div style="height:1000px;background:#ff0000"></div>');
    await page.evaluate(() => addEventListener("scroll", () => { if (!window.added && scrollY > 300) { window.added = true; const el = document.createElement("div"); el.style.cssText = "height:600px;background:#00ff00"; document.body.append(el); } }));
    const r = await capture({ points: [[100, 200], [100, 1400]] });
    await record("lazy-growth", r); assert.equal(r.height, 1600); assert.deepEqual(r.samples.map(rgb), [[255, 0, 0], [0, 255, 0]]);
  });
  await test("cross-origin iframe crop excludes editor chrome", async () => {
    await setup(`<nav style="height:40px;background:#222">EDITOR</nav><iframe id="preview" src="${origins[1]}" style="position:fixed;left:100px;top:50px;width:606px;height:506px;border:3px solid black"></iframe>`);
    const frame = await (await page.locator("iframe").elementHandle()).contentFrame();
    await frame.locator("body").waitFor({ state: "attached" });
    await frame.locator("body").evaluate((body) => { body.innerHTML = '<div style="height:500px;background:#ff0000"></div><div style="height:500px;background:#00ff00"></div><div style="height:500px;background:#0000ff"></div>'; });
    const r = await capture({ frame, crop: { x: 103, y: 53, width: 600, height: 500, screenWidth: 800 }, points: [[100, 100], [100, 750], [100, 1400]] });
    await record("cross-origin-preview", r); assert.equal(r.width, 600); assert.equal(r.height, 1500);
    assert.deepEqual(r.samples.map(rgb), [[255, 0, 0], [0, 255, 0], [0, 0, 255]]);
  });
  for (const failure of ["tile", "abort", "resize"]) await test(`${failure} fails without partial success and restores page`, async () => {
    await setup('<div id="pane" style="width:600px;height:400px;overflow:auto;scroll-behavior:smooth!important"><div style="height:1600px;background:red"></div></div>');
    await page.locator("#pane").evaluate((el) => el.scrollTo({ top: 123, behavior: "instant" }));
    if (failure === "tile") failOn = 2;
    const r = await capture({ selector: "#pane", failure });
    assert(r.error, "must report failure"); assert(!r.data, "must not export incomplete PNG");
    assert.equal(r.after.y, r.original.y); assert.equal(r.after.x, r.original.x);
    assert.equal(r.after.style, r.original.style);
  });
  await test("rotated/clipped area is rejected instead of distorted", async () => {
    await setup('<div id="pane" style="position:fixed;left:100px;top:100px;width:300px;height:300px;overflow:auto;transform:rotate(4deg)"><div style="height:800px"></div></div>');
    const r = await capture({ selector: "#pane" }); assert.match(r.error, /rotated/); assert.equal(calls, 0);
  });
  await test("parent clipping rejects a misleading crop", async () => {
    await setup('<div style="width:300px;height:400px;overflow:hidden"><div id="pane" style="width:600px;height:400px;overflow:auto"><div style="height:1000px"></div></div></div>');
    const r = await capture({ selector: "#pane" }); assert.match(r.error, /clipped/); assert.equal(calls, 0);
  });
  await test("finite virtualized list stitches the rendered rows", async () => {
    await setup('<div id="pane" style="width:600px;height:400px;overflow:auto"><div id="rows" style="position:relative;height:2400px"></div></div>');
    await page.evaluate(() => {
      const pane = document.querySelector("#pane"), rows = document.querySelector("#rows"), colors = ["#ff0000", "#00ff00", "#0000ff", "#ffff00"];
      const render = () => { const first = Math.floor(pane.scrollTop / 100); rows.innerHTML = Array.from({ length: Math.min(6, 24 - first) }, (_, i) => `<div style="position:absolute;left:0;right:0;top:${(first + i) * 100}px;height:100px;background:${colors[(first + i) % 4]}">${first + i}</div>`).join(""); };
      pane.addEventListener("scroll", render); render();
    });
    const r = await capture({ selector: "#pane", points: [[300, 50], [300, 550], [300, 1150], [300, 2350]] });
    await record("virtualized-list", r); assert.equal(r.height, 2400);
    assert.deepEqual(r.samples.map(rgb), [[255, 0, 0], [0, 255, 0], [255, 255, 0], [255, 255, 0]]);
  });
  await test("oversized output is rejected before canvas allocation", async () => {
    await setup('<div style="width:50000px;height:100px;background:red"></div>');
    const r = await capture(); assert.match(r.error, /too large/); assert(!r.data);
  });
  await test("infinite loading stops at the preparation bound", async () => {
    await setup('<div style="height:1000px;background:red"></div>');
    await page.evaluate(() => addEventListener("scroll", () => {
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
        const extra = document.createElement("div"); extra.style.height = "600px"; document.body.append(extra);
      }
    }));
    const r = await capture(); assert.match(r.error, /keeps loading|too long/); assert.equal(calls, 0); assert.equal(r.after.y, r.original.y);
  });
  await test("automatic preview selection forwards a cross-origin crop and downloads preview only", async () => {
    await setup(`<iframe id="preview" title="App preview" src="${origins[1]}" style="position:fixed;left:100px;top:50px;width:600px;height:500px;border:0"></iframe>`);
    const frame = await (await page.locator("iframe").elementHandle()).contentFrame();
    await frame.locator("body").waitFor({ state: "attached" });
    await frame.evaluate(() => { document.body.innerHTML = '<div style="height:1500px;background:#00ff00"></div>'; });
    let forwarded;
    await context.exposeBinding("routeCaptureMessage", async (_, message) => {
      if (message.type === "captureFrames") return { frames: [{ frameId: 0, url: page.url() }, { frameId: 1, url: frame.url() }] };
      if (message.type === "captureTile") return { dataUrl: "data:image/png;base64," + (await page.screenshot()).toString("base64") };
      if (message.type === "captureFrameRequest") {
        forwarded = message;
        return { dataUrl: await frame.evaluate(async (crop) => { const module = await import("/capture-page.js"); return await module.captureEmbedded({ frameCrop: crop }); }, message.crop) };
      }
    });
    for (const target of [page, frame]) await target.evaluate(() => { window.chrome = { runtime: { sendMessage: (message) => window.routeCaptureMessage(message) } }; });
    const download = page.waitForEvent("download");
    const result = await page.evaluate(async () => { const { launchCapture } = await import("/capture-page.js"); const notes = []; const ok = await launchCapture({ notify: (text) => notes.push(text) }); return { ok, notes }; });
    assert(result.ok, result.notes.join(" ")); assert.equal(forwarded.frameId, 1);
    assert.deepEqual(forwarded.crop, { x: 100, y: 50, width: 600, height: 500, screenWidth: 800 });
    assert.equal((await download).suggestedFilename(), "specter-preview.png");
    assert.equal(await page.locator("[data-specter-capture-ui]").count(), 0);
  });
  await test("restricted srcdoc preview reports failure instead of capturing editor chrome", async () => {
    await setup('<iframe title="Artifact" srcdoc="<p>App preview</p>" style="position:fixed;left:100px;top:50px;width:600px;height:500px;border:0"></iframe>');
    await page.evaluate(() => { window.chrome = { runtime: { sendMessage: async () => ({ frames: [] }) } }; });
    const result = await page.evaluate(async () => { const { launchCapture } = await import("/capture-page.js"); const notes = []; return { ok: await launchCapture({ notify: (text) => notes.push(text) }), notes }; });
    assert.equal(result.ok, false); assert.match(result.notes.join(" "), /restricted.*new tab/);
    assert.equal(calls, 0); assert.equal(await page.locator("[data-specter-capture-ui]").count(), 0);
  });
  await test("background capture queue rate limits and rejects tab switches/navigation", async () => {
    let active = 1, currentURL = "https://example.test", count = 0;
    const times = [];
    const api = { tabs: { query: async () => [{ id: active }], get: async () => ({ url: currentURL }), captureVisibleTab: async () => { times.push(Date.now()); count++; return "data:image/png;base64,AA=="; } } };
    const capture = createViewportCapture(api, 25), sender = { tab: { id: 1, windowId: 2, url: currentURL } };
    await Promise.all([capture(sender), capture(sender), capture(sender)]);
    assert.equal(count, 3); assert(times[1] - times[0] >= 24 && times[2] - times[1] >= 24);
    active = 3; await assert.rejects(capture(sender), /switched tabs/); assert.equal(count, 3);
    active = 1; currentURL = "https://different.test"; await assert.rejects(capture(sender), /navigated/); assert.equal(count, 3);
    let attempts = 0;
    api.tabs.captureVisibleTab = async () => { if (++attempts === 1) throw new Error("quota"); return "data:image/png;base64,AA=="; };
    sender.tab.url = currentURL; await capture(sender); assert.equal(attempts, 2);
    api.tabs.captureVisibleTab = async () => { active = 7; return "data:image/png;base64,AA=="; };
    await assert.rejects(capture(sender), /switched tabs/);
  });
  assert.deepEqual(errors, []);
  console.log(`All ${passed} capture scenarios passed. Rendered pixels verified; no page errors.`);
} finally {
  await browser.close(); for (const server of servers) server.close();
}
