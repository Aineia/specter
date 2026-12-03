import { registerCaptureMessages } from "./capture-background.js";
var background = (function() {
  "use strict";
  function q(r) {
    return r == null || typeof r == "function" ? { main: r } : r;
  }
  const M = /* @__PURE__ */ new Set();
  async function _(r) {
    M.has(r) || (await chrome.debugger.attach({ tabId: r }, "1.3"), M.add(r), await chrome.debugger.sendCommand({ tabId: r }, "DOM.enable"), await chrome.debugger.sendCommand({ tabId: r }, "CSS.enable"));
  }
  async function D(r, d, t) {
    if (!chrome.debugger) return false;
    await _(r);
    const i = await chrome.debugger.sendCommand({ tabId: r }, "DOM.getDocument", { depth: 1 }), c = await chrome.debugger.sendCommand({ tabId: r }, "DOM.querySelector", { nodeId: i.root.nodeId, selector: d });
    return !c || !c.nodeId ? false : (await chrome.debugger.sendCommand({ tabId: r }, "CSS.forcePseudoState", { nodeId: c.nodeId, forcedPseudoClasses: t }), true);
  }
  async function N(r) {
    try {
      await chrome.debugger.detach({ tabId: r });
    } catch {
    }
    M.delete(r);
  }
  function W(r) {
    const d = {};
    for (let n = 0; n < r.length; n += 4) {
      if (r[n + 3] < 128) continue;
      const a = r[n], l = r[n + 1], x = r[n + 2], f = a >> 4 << 8 | l >> 4 << 4 | x >> 4, k = 1 + 3 * ((Math.max(a, l, x) - Math.min(a, l, x)) / 255), h = d[f] || (d[f] = { r: 0, g: 0, b: 0, n: 0, w: 0 });
      h.r += a, h.g += l, h.b += x, h.n++, h.w += k;
    }
    const t = (n, a, l) => "#" + [n, a, l].map((x) => Math.round(x).toString(16).padStart(2, "0")).join(""), i = Object.values(d).sort((n, a) => a.w - n.w).map((n) => ({ r: n.r / n.n, g: n.g / n.n, b: n.b / n.n })), c = [];
    for (const n of i) if (!c.some((a) => Math.abs(a.r - n.r) + Math.abs(a.g - n.g) + Math.abs(a.b - n.b) < 40) && (c.push(n), c.length === 6)) break;
    return c.map((n) => t(n.r, n.g, n.b));
  }
  const U = { "image/png": "PNG", "image/jpeg": "JPG", "image/jpg": "JPG", "image/webp": "WEBP", "image/gif": "GIF", "image/svg+xml": "SVG", "image/avif": "AVIF", "image/bmp": "BMP", "image/x-icon": "ICO", "image/vnd.microsoft.icon": "ICO", "image/heic": "HEIC" };
  function G(r) {
    return U[r.split(";")[0].trim().toLowerCase()] || (r.split("/")[1] || r).toUpperCase().slice(0, 5);
  }
  async function z(r) {
    const d = await fetch(r, { credentials: "omit" }), t = await d.blob(), i = t.type || d.headers.get("content-type") || "", c = i ? G(i) : null;
    let n = null;
    try {
      const a = await createImageBitmap(t), l = 64, f = new OffscreenCanvas(l, l).getContext("2d");
      f && (f.imageSmoothingEnabled = false, f.drawImage(a, 0, 0, l, l), n = W(f.getImageData(0, 0, l, l).data)), a.close();
    } catch {
    }
    return { palette: n, fmt: c };
  }
  const V = q(() => {
    registerCaptureMessages();
    chrome.tabs.onRemoved?.addListener((tabId) => chrome.storage.local.remove("specter-review:" + tabId));
    var d;
    chrome.runtime.onMessage.addListener((t, i, c) => {
      var n;
      if ((t == null ? void 0 : t.type) === "imgInfo") return z(t.url).then((a) => c(a)).catch(() => c({ palette: null, fmt: null })), true;
      if ((t == null ? void 0 : t.type) === "convert") return (async () => {
        const a = await fetch(t.url, { credentials: "omit" }), l = await createImageBitmap(await a.blob()), x = new OffscreenCanvas(l.width, l.height);
        x.getContext("2d").drawImage(l, 0, 0), l.close();
        const f = await x.convertToBlob({ type: "image/" + t.format, quality: t.quality }), C = new Uint8Array(await f.arrayBuffer());
        let k = "";
        for (let h = 0; h < C.length; h += 32768) k += String.fromCharCode.apply(null, Array.from(C.subarray(h, h + 32768)));
        return { dataUrl: `data:image/${t.format};base64,${btoa(k)}`, size: f.size, w: x.width, h: x.height };
      })().then((a) => c(a)).catch(() => c(null)), true;

    }), (d = chrome.commands) == null || d.onCommand.addListener(async (t) => {
      try {
        const [i] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!(i != null && i.id)) return;
        if (t === "toggle-inspect") {
          const c = (await chrome.storage.local.get("settings")).settings || {};
          await chrome.storage.local.set({ settings: { ...c, inspectEnabled: !c.inspectEnabled } });
        } else t === "pick-color" ? chrome.tabs.sendMessage(i.id, { type: "pickColor" }).catch(() => {
        }) : t === "full-page-screenshot" && chrome.tabs.sendMessage(i.id, { type: "fullPageShot" }).catch(() => {
        });
      } catch {
      }
    });
    const r = /* @__PURE__ */ new Map();
    chrome.runtime.onConnect.addListener((t) => {
      var c, n;
      if (t.name !== "specter-inspect") return;
      const i = (n = (c = t.sender) == null ? void 0 : c.tab) == null ? void 0 : n.id;
      i != null && r.set(i, (r.get(i) || 0) + 1), t.onMessage.addListener(async (a) => {
        if (i != null) if (a.type === "force") {
          let l = false;
          try {
            l = await D(i, a.selector, a.states);
          } catch {
            l = false;
          }
          try {
            t.postMessage({ type: l ? "forced" : "forceFailed" });
          } catch {
          }
        } else a.type === "detach" && await N(i);
      }), t.onDisconnect.addListener(() => {
        if (i == null) return;
        const a = (r.get(i) || 1) - 1;
        a <= 0 ? (r.delete(i), N(i)) : r.set(i, a);
      });
    }), chrome.debugger.onDetach.addListener((t) => {
      t.tabId != null && M.delete(t.tabId);
    });
  });
  function Y() {
  }
  var P = { exports: {} }, Z = P.exports, O;
  function H() {
    return O || (O = 1, (function(r, d) {
      (function(t, i) {
        i(r);
      })(typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : Z, function(t) {
        if (!(globalThis.chrome && globalThis.chrome.runtime && globalThis.chrome.runtime.id)) throw new Error("This script should only be loaded in a browser extension.");
        if (globalThis.browser && globalThis.browser.runtime && globalThis.browser.runtime.id) t.exports = globalThis.browser;
        else {
          const i = "The message port closed before a response was received.", c = (n) => {
            const a = { alarms: { clear: { minArgs: 0, maxArgs: 1 }, clearAll: { minArgs: 0, maxArgs: 0 }, get: { minArgs: 0, maxArgs: 1 }, getAll: { minArgs: 0, maxArgs: 0 } }, bookmarks: { create: { minArgs: 1, maxArgs: 1 }, get: { minArgs: 1, maxArgs: 1 }, getChildren: { minArgs: 1, maxArgs: 1 }, getRecent: { minArgs: 1, maxArgs: 1 }, getSubTree: { minArgs: 1, maxArgs: 1 }, getTree: { minArgs: 0, maxArgs: 0 }, move: { minArgs: 2, maxArgs: 2 }, remove: { minArgs: 1, maxArgs: 1 }, removeTree: { minArgs: 1, maxArgs: 1 }, search: { minArgs: 1, maxArgs: 1 }, update: { minArgs: 2, maxArgs: 2 } }, browserAction: { disable: { minArgs: 0, maxArgs: 1, fallbackToNoCallback: true }, enable: { minArgs: 0, maxArgs: 1, fallbackToNoCallback: true }, getBadgeBackgroundColor: { minArgs: 1, maxArgs: 1 }, getBadgeText: { minArgs: 1, maxArgs: 1 }, getPopup: { minArgs: 1, maxArgs: 1 }, getTitle: { minArgs: 1, maxArgs: 1 }, openPopup: { minArgs: 0, maxArgs: 0 }, setBadgeBackgroundColor: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, setBadgeText: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, setIcon: { minArgs: 1, maxArgs: 1 }, setPopup: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, setTitle: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true } }, browsingData: { remove: { minArgs: 2, maxArgs: 2 }, removeCache: { minArgs: 1, maxArgs: 1 }, removeCookies: { minArgs: 1, maxArgs: 1 }, removeDownloads: { minArgs: 1, maxArgs: 1 }, removeFormData: { minArgs: 1, maxArgs: 1 }, removeHistory: { minArgs: 1, maxArgs: 1 }, removeLocalStorage: { minArgs: 1, maxArgs: 1 }, removePasswords: { minArgs: 1, maxArgs: 1 }, removePluginData: { minArgs: 1, maxArgs: 1 }, settings: { minArgs: 0, maxArgs: 0 } }, commands: { getAll: { minArgs: 0, maxArgs: 0 } }, contextMenus: { remove: { minArgs: 1, maxArgs: 1 }, removeAll: { minArgs: 0, maxArgs: 0 }, update: { minArgs: 2, maxArgs: 2 } }, cookies: { get: { minArgs: 1, maxArgs: 1 }, getAll: { minArgs: 1, maxArgs: 1 }, getAllCookieStores: { minArgs: 0, maxArgs: 0 }, remove: { minArgs: 1, maxArgs: 1 }, set: { minArgs: 1, maxArgs: 1 } }, devtools: { inspectedWindow: { eval: { minArgs: 1, maxArgs: 2, singleCallbackArg: false } }, panels: { create: { minArgs: 3, maxArgs: 3, singleCallbackArg: true }, elements: { createSidebarPane: { minArgs: 1, maxArgs: 1 } } } }, downloads: { cancel: { minArgs: 1, maxArgs: 1 }, download: { minArgs: 1, maxArgs: 1 }, erase: { minArgs: 1, maxArgs: 1 }, getFileIcon: { minArgs: 1, maxArgs: 2 }, open: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, pause: { minArgs: 1, maxArgs: 1 }, removeFile: { minArgs: 1, maxArgs: 1 }, resume: { minArgs: 1, maxArgs: 1 }, search: { minArgs: 1, maxArgs: 1 }, show: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true } }, extension: { isAllowedFileSchemeAccess: { minArgs: 0, maxArgs: 0 }, isAllowedIncognitoAccess: { minArgs: 0, maxArgs: 0 } }, history: { addUrl: { minArgs: 1, maxArgs: 1 }, deleteAll: { minArgs: 0, maxArgs: 0 }, deleteRange: { minArgs: 1, maxArgs: 1 }, deleteUrl: { minArgs: 1, maxArgs: 1 }, getVisits: { minArgs: 1, maxArgs: 1 }, search: { minArgs: 1, maxArgs: 1 } }, i18n: { detectLanguage: { minArgs: 1, maxArgs: 1 }, getAcceptLanguages: { minArgs: 0, maxArgs: 0 } }, identity: { launchWebAuthFlow: { minArgs: 1, maxArgs: 1 } }, idle: { queryState: { minArgs: 1, maxArgs: 1 } }, management: { get: { minArgs: 1, maxArgs: 1 }, getAll: { minArgs: 0, maxArgs: 0 }, getSelf: { minArgs: 0, maxArgs: 0 }, setEnabled: { minArgs: 2, maxArgs: 2 }, uninstallSelf: { minArgs: 0, maxArgs: 1 } }, notifications: { clear: { minArgs: 1, maxArgs: 1 }, create: { minArgs: 1, maxArgs: 2 }, getAll: { minArgs: 0, maxArgs: 0 }, getPermissionLevel: { minArgs: 0, maxArgs: 0 }, update: { minArgs: 2, maxArgs: 2 } }, pageAction: { getPopup: { minArgs: 1, maxArgs: 1 }, getTitle: { minArgs: 1, maxArgs: 1 }, hide: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, setIcon: { minArgs: 1, maxArgs: 1 }, setPopup: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, setTitle: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, show: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true } }, permissions: { contains: { minArgs: 1, maxArgs: 1 }, getAll: { minArgs: 0, maxArgs: 0 }, remove: { minArgs: 1, maxArgs: 1 }, request: { minArgs: 1, maxArgs: 1 } }, runtime: { getBackgroundPage: { minArgs: 0, maxArgs: 0 }, getPlatformInfo: { minArgs: 0, maxArgs: 0 }, openOptionsPage: { minArgs: 0, maxArgs: 0 }, requestUpdateCheck: { minArgs: 0, maxArgs: 0 }, sendMessage: { minArgs: 1, maxArgs: 3 }, sendNativeMessage: { minArgs: 2, maxArgs: 2 }, setUninstallURL: { minArgs: 1, maxArgs: 1 } }, sessions: { getDevices: { minArgs: 0, maxArgs: 1 }, getRecentlyClosed: { minArgs: 0, maxArgs: 1 }, restore: { minArgs: 0, maxArgs: 1 } }, storage: { local: { clear: { minArgs: 0, maxArgs: 0 }, get: { minArgs: 0, maxArgs: 1 }, getBytesInUse: { minArgs: 0, maxArgs: 1 }, remove: { minArgs: 1, maxArgs: 1 }, set: { minArgs: 1, maxArgs: 1 } }, managed: { get: { minArgs: 0, maxArgs: 1 }, getBytesInUse: { minArgs: 0, maxArgs: 1 } }, sync: { clear: { minArgs: 0, maxArgs: 0 }, get: { minArgs: 0, maxArgs: 1 }, getBytesInUse: { minArgs: 0, maxArgs: 1 }, remove: { minArgs: 1, maxArgs: 1 }, set: { minArgs: 1, maxArgs: 1 } } }, tabs: { captureVisibleTab: { minArgs: 0, maxArgs: 2 }, create: { minArgs: 1, maxArgs: 1 }, detectLanguage: { minArgs: 0, maxArgs: 1 }, discard: { minArgs: 0, maxArgs: 1 }, duplicate: { minArgs: 1, maxArgs: 1 }, executeScript: { minArgs: 1, maxArgs: 2 }, get: { minArgs: 1, maxArgs: 1 }, getCurrent: { minArgs: 0, maxArgs: 0 }, getZoom: { minArgs: 0, maxArgs: 1 }, getZoomSettings: { minArgs: 0, maxArgs: 1 }, goBack: { minArgs: 0, maxArgs: 1 }, goForward: { minArgs: 0, maxArgs: 1 }, highlight: { minArgs: 1, maxArgs: 1 }, insertCSS: { minArgs: 1, maxArgs: 2 }, move: { minArgs: 2, maxArgs: 2 }, query: { minArgs: 1, maxArgs: 1 }, reload: { minArgs: 0, maxArgs: 2 }, remove: { minArgs: 1, maxArgs: 1 }, removeCSS: { minArgs: 1, maxArgs: 2 }, sendMessage: { minArgs: 2, maxArgs: 3 }, setZoom: { minArgs: 1, maxArgs: 2 }, setZoomSettings: { minArgs: 1, maxArgs: 2 }, update: { minArgs: 1, maxArgs: 2 } }, topSites: { get: { minArgs: 0, maxArgs: 0 } }, webNavigation: { getAllFrames: { minArgs: 1, maxArgs: 1 }, getFrame: { minArgs: 1, maxArgs: 1 } }, webRequest: { handlerBehaviorChanged: { minArgs: 0, maxArgs: 0 } }, windows: { create: { minArgs: 0, maxArgs: 1 }, get: { minArgs: 1, maxArgs: 2 }, getAll: { minArgs: 0, maxArgs: 1 }, getCurrent: { minArgs: 0, maxArgs: 1 }, getLastFocused: { minArgs: 0, maxArgs: 1 }, remove: { minArgs: 1, maxArgs: 1 }, update: { minArgs: 2, maxArgs: 2 } } };
            if (Object.keys(a).length === 0) throw new Error("api-metadata.json has not been included in browser-polyfill");
            class l extends WeakMap {
              constructor(s, o = void 0) {
                super(o), this.createItem = s;
              }
              get(s) {
                return this.has(s) || this.set(s, this.createItem(s)), super.get(s);
              }
            }
            const x = (e) => e && typeof e == "object" && typeof e.then == "function", f = (e, s) => (...o) => {
              n.runtime.lastError ? e.reject(new Error(n.runtime.lastError.message)) : s.singleCallbackArg || o.length <= 1 && s.singleCallbackArg !== false ? e.resolve(o[0]) : e.resolve(o);
            }, C = (e) => e == 1 ? "argument" : "arguments", k = (e, s) => function(m, ...u) {
              if (u.length < s.minArgs) throw new Error(`Expected at least ${s.minArgs} ${C(s.minArgs)} for ${e}(), got ${u.length}`);
              if (u.length > s.maxArgs) throw new Error(`Expected at most ${s.maxArgs} ${C(s.maxArgs)} for ${e}(), got ${u.length}`);
              return new Promise((b, w) => {
                if (s.fallbackToNoCallback) try {
                  m[e](...u, f({ resolve: b, reject: w }, s));
                } catch (g) {
                  console.warn(`${e} API method doesn't seem to support the callback parameter, falling back to call it without a callback: `, g), m[e](...u), s.fallbackToNoCallback = false, s.noCallback = true, b();
                }
                else s.noCallback ? (m[e](...u), b()) : m[e](...u, f({ resolve: b, reject: w }, s));
              });
            }, h = (e, s, o) => new Proxy(s, { apply(m, u, b) {
              return o.call(u, e, ...b);
            } });
            let E = Function.call.bind(Object.prototype.hasOwnProperty);
            const B = (e, s = {}, o = {}) => {
              let m = /* @__PURE__ */ Object.create(null), u = { has(w, g) {
                return g in e || g in m;
              }, get(w, g, p) {
                if (g in m) return m[g];
                if (!(g in e)) return;
                let A = e[g];
                if (typeof A == "function") if (typeof s[g] == "function") A = h(e, e[g], s[g]);
                else if (E(o, g)) {
                  let v = k(g, o[g]);
                  A = h(e, e[g], v);
                } else A = A.bind(e);
                else if (typeof A == "object" && A !== null && (E(s, g) || E(o, g))) A = B(A, s[g], o[g]);
                else if (E(o, "*")) A = B(A, s[g], o["*"]);
                else return Object.defineProperty(m, g, { configurable: true, enumerable: true, get() {
                  return e[g];
                }, set(v) {
                  e[g] = v;
                } }), A;
                return m[g] = A, A;
              }, set(w, g, p, A) {
                return g in m ? m[g] = p : e[g] = p, true;
              }, defineProperty(w, g, p) {
                return Reflect.defineProperty(m, g, p);
              }, deleteProperty(w, g) {
                return Reflect.deleteProperty(m, g);
              } }, b = Object.create(e);
              return new Proxy(b, u);
            }, I = (e) => ({ addListener(s, o, ...m) {
              s.addListener(e.get(o), ...m);
            }, hasListener(s, o) {
              return s.hasListener(e.get(o));
            }, removeListener(s, o) {
              s.removeListener(e.get(o));
            } }), K = new l((e) => typeof e != "function" ? e : function(o) {
              const m = B(o, {}, { getContent: { minArgs: 0, maxArgs: 0 } });
              e(m);
            }), R = new l((e) => typeof e != "function" ? e : function(o, m, u) {
              let b = false, w, g = new Promise((T) => {
                w = function(y) {
                  b = true, T(y);
                };
              }), p;
              try {
                p = e(o, m, w);
              } catch (T) {
                p = Promise.reject(T);
              }
              const A = p !== true && x(p);
              if (p !== true && !A && !b) return false;
              const v = (T) => {
                T.then((y) => {
                  u(y);
                }, (y) => {
                  let $;
                  y && (y instanceof Error || typeof y.message == "string") ? $ = y.message : $ = "An unexpected error occurred", u({ __mozWebExtensionPolyfillReject__: true, message: $ });
                }).catch((y) => {
                  console.error("Failed to send onMessage rejected reply", y);
                });
              };
              return v(A ? p : g), true;
            }), Q = ({ reject: e, resolve: s }, o) => {
              n.runtime.lastError ? n.runtime.lastError.message === i ? s() : e(new Error(n.runtime.lastError.message)) : o && o.__mozWebExtensionPolyfillReject__ ? e(new Error(o.message)) : s(o);
            }, j = (e, s, o, ...m) => {
              if (m.length < s.minArgs) throw new Error(`Expected at least ${s.minArgs} ${C(s.minArgs)} for ${e}(), got ${m.length}`);
              if (m.length > s.maxArgs) throw new Error(`Expected at most ${s.maxArgs} ${C(s.maxArgs)} for ${e}(), got ${m.length}`);
              return new Promise((u, b) => {
                const w = Q.bind(null, { resolve: u, reject: b });
                m.push(w), o.sendMessage(...m);
              });
            }, X = { devtools: { network: { onRequestFinished: I(K) } }, runtime: { onMessage: I(R), onMessageExternal: I(R), sendMessage: j.bind(null, "sendMessage", { minArgs: 1, maxArgs: 3 }) }, tabs: { sendMessage: j.bind(null, "sendMessage", { minArgs: 2, maxArgs: 3 }) } }, L = { clear: { minArgs: 1, maxArgs: 1 }, get: { minArgs: 1, maxArgs: 1 }, set: { minArgs: 1, maxArgs: 1 } };
            return a.privacy = { network: { "*": L }, services: { "*": L }, websites: { "*": L } }, B(n, X, a);
          };
          t.exports = c(chrome);
        }
      });
    })(P)), P.exports;
  }
  H();
  function S(r, ...d) {
  }
  const J = { debug: (...r) => S(console.debug, ...r), log: (...r) => S(console.log, ...r), warn: (...r) => S(console.warn, ...r), error: (...r) => S(console.error, ...r) };
  let F;
  try {
    F = V.main(), F instanceof Promise && console.warn("The background's main() function return a promise, but it must be synchronous");
  } catch (r) {
    throw J.error("The background crashed on startup!"), r;
  }
  return F;
})();
background;
