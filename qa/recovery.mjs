// Browser-rendered UI regression checks. Extension APIs are mocked here;
// native debugger, capture permissions and store installation need manual QA.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, extname } from "node:path";

const root = resolve(fileURLToPath(new URL("../Specter-test-chromium/", import.meta.url)));
const artifacts = fileURLToPath(new URL("./artifacts/", import.meta.url));
await mkdir(artifacts, { recursive: true });
const server = createServer(async (req, res) => {
  const route = new URL(req.url, "http://localhost").pathname;
  if (route === "/fixture") {
    res.setHeader("Content-Type", "text/html");
    return res.end('<!doctype html><html><body style="margin:60px"><button id="fixture" style="padding:20px;color:#111;background:#fff">Inspect this button</button></body></html>');
  }
  const path = resolve(root, `.${decodeURIComponent(route)}`);
  if (!path.startsWith(root + "/")) { res.writeHead(403); return res.end(); }
  try {
    res.setHeader("Content-Type", ({ ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml" })[extname(path)] || "application/octet-stream");
    res.end(await readFile(path));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const errors = [];
const focusWarnings=[];
const context = await browser.newContext({ viewport: { width: 362, height: 600 }, colorScheme: "light" });
await context.addInitScript(() => {
  const listeners = [];
  window.__runtimeMessages = [];
  const store = {};
  const event = () => ({ addListener() {}, removeListener() {}, hasListener() { return false; } });
  window.__store = store;
  window.chrome = {
    runtime: { id: "specter-test", getURL: (path) => location.origin + "/" + path, onMessage: { addListener(fn) { window.__runtimeMessages.push(fn); } }, onConnect: event(),
      connect: () => ({ onMessage: event(), onDisconnect: event(), postMessage() {}, disconnect() {} }), sendMessage: async () => null },
    storage: { local: {
      get: (key, cb) => { const result = typeof key === "string" ? { [key]: store[key] } : { ...store }; if (cb) cb(result); return Promise.resolve(result); },
      set: async (patch) => { const changes = {}; for (const [key, value] of Object.entries(patch)) { changes[key] = { oldValue: store[key], newValue: value }; store[key] = value; } for (const fn of listeners) fn(changes, "local"); }
    }, onChanged: { addListener(fn) { listeners.push(fn); }, removeListener(fn) { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); } } },
    tabs: { query: async () => [{ id: 1, url:location.href }], sendMessage: async () => null, create() {} },
    scripting: { executeScript: async () => [] }
  };
});
const page = await context.newPage();
page.on("pageerror", (e) => errors.push(e.message));
page.on("console",message=>{if(/Blocked aria-hidden/.test(message.text()))focusWarnings.push(message.text());});
const theme = () => page.locator("html").getAttribute("data-theme");
const menu = page.getByRole("dialog", { name: "Settings" });
const settings = page.getByRole("button", { name: "Settings", exact: true });
try {
  await page.goto(origin + "/popup.html");
  await settings.waitFor();
  assert.equal(await theme(), "light");
  await page.evaluate(()=>document.body.style.minHeight="1200px");await settings.focus();await page.evaluate(()=>scrollTo(0,180));
  await page.waitForFunction(()=>document.activeElement?.dataset.compactControl==='settings');
  await page.evaluate(()=>scrollTo(0,0));
  await page.waitForFunction(()=>document.activeElement?.dataset.headerOriginal==='settings');
  assert.deepEqual(focusWarnings,[],'header focus must never be aria-hidden');await page.evaluate(()=>document.body.style.minHeight='');
  const tokensPanel = page.getByRole("region", { name: "Design tokens", exact: true });
  assert(await tokensPanel.isVisible());
  assert(await page.getByRole("region", { name: "Design review", exact: true }).isVisible());
  assert.equal(await page.locator(".tool-disclosure").count(), 0);
  assert((await tokensPanel.boundingBox()).y < (await page.getByRole("heading", { name: "Page health", exact: true }).boundingBox()).y);
  assert.equal(await page.getByText("Then hover any element on the page", { exact: true }).count(), 0);
  assert.equal(await page.locator("html").evaluate(el => getComputedStyle(el).width), "362px");
  await page.setViewportSize({width: 230, height: 600});
  assert.equal(await page.locator("html").evaluate(el => getComputedStyle(el).width), "362px", "must not shrink to initial popup viewport");
  await page.setViewportSize({width: 362, height: 600});
  await tokensPanel.getByRole("tab", { name: "Use your tokens" }).click();
  await tokensPanel.getByRole("button", { name: /^(Check page|Re-check page)$/ }).click();
  assert(await tokensPanel.getByRole("button", { name: /^(Check page|Re-check page)$/ }).isEnabled());
  await page.getByText("Paste tokens first.", {exact:true}).waitFor();
  assert.equal(await tokensPanel.getByRole("button", {name:/^(Check page|Re-check page)$/}).evaluate(el => getComputedStyle(el).cursor), "pointer");
  await page.evaluate(() => {
    window.__originalExecute = chrome.scripting.executeScript;
    window.__originalTimer = window.setTimeout;
    chrome.scripting.executeScript = () => new Promise(() => {});
    window.setTimeout = (fn, ms, ...args) => window.__originalTimer(fn, ms === 10000 ? 50 : ms, ...args);
  });
  await tokensPanel.getByRole("tab", {name:"Explore this page"}).click();
  await tokensPanel.getByRole("button", {name:"Explore page styles"}).click();
  await page.getByText("Page did not respond. Try again.", {exact:true}).waitFor();
  assert(await tokensPanel.getByRole("button", {name:"Explore page styles"}).isEnabled());
  await page.evaluate(() => { chrome.scripting.executeScript = window.__originalExecute; window.setTimeout = window.__originalTimer; });
  await page.screenshot({ animations: "disabled", path: `${artifacts}/popup-light.png` });
  await tokensPanel.getByRole("tab", {name:"Use your tokens"}).click();
  await tokensPanel.getByRole("textbox", {name:"Tokens"}).fill('{}');
  await tokensPanel.getByRole("button",{name:/^(Check page|Re-check page)$/,exact:true}).click();
  await page.getByText('No supported values found. Paste colours, spacing, text sizes or corner radii.',{exact:true}).waitFor();
  await tokensPanel.getByRole("textbox", { name: "Tokens" }).fill('{"colors":{"brand":"#5b4ddb"},"spacing":[8]}');
  await tokensPanel.getByRole("button", { name: /^(Check page|Re-check page)$/ }).click();
  await page.waitForFunction(() => window.__store["specter-site-references"]?.[location.origin]?.colors?.brand === "#5b4ddb");
  await tokensPanel.locator("textarea").fill('{"colors":{"brand":"#ffffff80","overlay":"rgba(255,0,0,0.5)"}}');
  await tokensPanel.getByRole("button",{name:/^(Check page|Re-check page)$/,exact:true}).click();
  await page.waitForFunction(()=>window.__store["specter-site-references"]?.[location.origin]?.colors?.brand==='#ffffff80'&&window.__store["specter-site-references"]?.[location.origin]?.colors?.overlay==='rgba(255,0,0,0.5)');
  await page.getByText('2 unsupported or translucent colours are skipped.',{exact:true}).waitFor();
  await tokensPanel.locator("textarea").fill('{"colors":{"brand":"#ffffff"}}');
  await tokensPanel.getByRole("button", { name: "Check page", exact: true }).click();
  await page.waitForFunction(() => window.__store["specter-site-references"]?.[location.origin]?.colors?.brand === "#ffffff");
  await tokensPanel.locator(".reference-manage > summary").click();await tokensPanel.getByRole("button",{name:"Remove saved tokens",exact:true}).click();
  await tokensPanel.getByRole("textbox", { name: "Tokens" }).waitFor();
  await page.evaluate(() => {
    window.__healthGate = new Promise(resolve => { window.__finishScan = resolve; });
    chrome.scripting.executeScript = async () => { await window.__healthGate; return [{result:{colors:[],fontSizes:[],families:[],requests:0,weightKb:0}}]; };
  });
  await page.getByRole("button", {name:"Scan page health", exact:true}).click();
  await page.getByRole("button", {name:"Scanning page health", exact:true}).waitFor();
  assert.equal(await page.getByRole("button", {name:"Scanning page health", exact:true}).isEnabled(), false);
  await page.evaluate(() => window.__finishScan());
  await page.getByRole("button", {name:"Re-scan page health", exact:true}).waitFor();
  assert.equal(await page.getByRole("button", {name:"Re-scan page health", exact:true}).innerText(), "Re-scan");
  await page.evaluate(() => { chrome.scripting.executeScript = async () => { throw new Error("Blocked page"); }; });
  await page.getByRole("button", {name:"Re-scan page health", exact:true}).click();
  await page.getByRole("button", {name:"Retry page health scan", exact:true}).waitFor();
  await page.evaluate(() => { chrome.scripting.executeScript = window.__originalExecute; });
  await settings.click();
  await menu.waitFor();
  const themeGroup = menu.getByRole("group", {name:"Theme",exact:true});
  assert.equal(await themeGroup.evaluate(el => getComputedStyle(el).padding), "4px");
  const bounds = await menu.boundingBox();
  const triggerBounds = await settings.boundingBox();
  assert(bounds.y >= triggerBounds.y + triggerBounds.height, "menu must sit below trigger");
  assert(bounds.x >= 0 && bounds.x + bounds.width <= 362, "menu must fit popup width");
  await menu.getByRole("button", { name: "Dark", exact: true }).click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
  const darkColors = await page.evaluate(() => {
    const css = getComputedStyle(document.documentElement);
    return Object.fromEntries(["--accent", "--accent-fg", "--text", "--muted", "--faint", "--bg", "--surface", "--surface2"].map((key) => [key, css.getPropertyValue(key).trim()]));
  });
  function contrast(a, b) {
    const lum = (hex) => { const rgb = hex.slice(1).match(/../g).map((x) => parseInt(x, 16) / 255).map((x) => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722; };
    const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
  }
  const accentContrast = contrast(darkColors["--accent"], darkColors["--accent-fg"]);
  assert(accentContrast >= 4.5);
  for (const fg of ["--text", "--muted", "--faint"]) for (const bg of ["--bg", "--surface", "--surface2"]) assert(contrast(darkColors[fg], darkColors[bg]) >= 4.5, `${fg} on ${bg}`);
  await page.screenshot({ animations: "disabled", path: `${artifacts}/settings-dark.png` });
  await menu.getByRole("button", { name: "Close settings" }).click();
  assert.equal(await menu.count(), 0);
  await settings.click();
  await page.keyboard.press("Escape");
  assert.equal(await menu.count(), 0);
  assert.equal(await settings.evaluate((node) => document.activeElement === node), true);
  await settings.click();
  await page.getByText("Specter", { exact: true }).click();
  assert.equal(await menu.count(), 0);
  await settings.click();
  await menu.getByRole("button", { name: "System", exact: true }).click();
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
  await menu.getByRole("button", { name: "Light", exact: true }).click();
  await page.emulateMedia({ colorScheme: "dark" });
  assert.equal(await theme(), "light", "explicit light overrides system dark");
  await page.screenshot({ animations: "disabled", path: `${artifacts}/settings-light.png` });
  await menu.getByRole("button", { name: "Close settings" }).click();
  await page.getByRole("button", { name: "Keyboard shortcuts" }).click();
  const shortcutBox = await page.locator("[data-shortcuts-menu]").boundingBox();
  assert(shortcutBox.x >= 0 && shortcutBox.x + shortcutBox.width <= 362);
  assert(shortcutBox.y >= 0 && shortcutBox.y + shortcutBox.height <= 600);
  assert.equal(await page.locator("[data-shortcuts-menu]").evaluate(el => el.scrollWidth > el.clientWidth), false);
  await page.screenshot({ animations: "disabled", path: `${artifacts}/shortcuts-fit.png` });
  await page.getByRole("button", { name: "Close shortcuts" }).click();
  await page.getByRole("button", { name: "Keyboard shortcuts" }).click();
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("button", { name: "Close shortcuts" }).count(), 0);

  // Content-script behavior on a real rendered fixture, using the same storage API.
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.goto(origin + "/fixture");
  await page.evaluate(() => { window.__store.settings = { inspectEnabled: true, theme: "system", quickKeys: true }; });
  await page.addScriptTag({ url: origin + "/content-scripts/content.js" });
  const stop = page.getByRole("button", { name: "Stop inspecting", exact: true });
  await page.locator("#specter-inspector").waitFor();
  assert.equal(await stop.isVisible(), false, "no floating stop control over page content");
  await page.locator("#fixture").evaluate(el=>el.style.backgroundImage="linear-gradient(black, white)");
  await page.mouse.move(100, 85);
  await page.getByRole("button", { name: "Close inspector", exact: true }).waitFor();
  await page.getByText('Cannot measure reliably here. Check the rendered background.',{exact:true}).waitFor();
  const overlayColor = () => page.locator("#specter-inspector").evaluate((el) => el.style.getPropertyValue("--bg"));
  assert.equal(await overlayColor(), "#18181d");
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForFunction(() => document.querySelector("#specter-inspector").style.getPropertyValue("--bg") === "#ffffff");
  await page.screenshot({ animations: "disabled", path: `${artifacts}/inspector-light.png` });
  await page.getByRole("button", { name: "Close inspector", exact: true }).click();
  await page.waitForFunction(() => window.__store.settings.inspectEnabled === false);
  assert.equal(await stop.isVisible(), false);
  const start = () => page.evaluate(() => chrome.storage.local.set({ settings: { ...window.__store.settings, inspectEnabled: true } }));
  await start(); await page.mouse.move(110, 90);
  await page.getByRole("button", { name: "Close inspector", exact: true }).waitFor();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => window.__store.settings.inspectEnabled === false);
  assert.equal(await stop.isVisible(), false);
  // Exercise the real full-page message handler without an optional callback.
  // A missing callback must never prevent the capture operation from starting.
  await page.evaluate(() => {
    window.__captureStarted = false;
    chrome.runtime.sendMessage = async (message) => { if (message.type === "captureTile") window.__captureStarted = true; return {error:"Injected test failure"}; };
    for (const handler of window.__runtimeMessages) handler({type:"fullPageShot"}, {}, () => {});
  });
  await page.waitForFunction(() => window.__captureStarted === true);
  assert.deepEqual(errors, []);
  assert.deepEqual(focusWarnings,[]);
  console.log(`PASS: default/theme switching, live System scheme, explicit preference, settings position/close/Escape/outside click, shortcut dismissal, inspector close/Escape, no floating stop overlay. Dark accent contrast: ${accentContrast.toFixed(2)}:1. No page errors.`);
} finally {
  await browser.close();
  server.close();
}
