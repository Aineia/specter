import {inspectTarget} from './hit-target.js';
import {matchingTokens} from './matched-tokens.js';
import {installTokenViewer} from './token-viewer.js';
import {lucideMarkup} from './lucide-icons.js';
import {checkImageSize} from './image-resource.js';
import {copyImage,saveOriginalImage,saveWebPImage,svgMarkup,downloadImageBlob} from './image-actions.js';
import {ghostClose,tooltipStyle,iconButton,controlIcon,floatingHelperPosition} from "./overlay-controls.js";
import {createAccessibilityOverlay} from "./accessibility-overlay.js";
import {cancelPicker,registerPickerCleanup,cancelSelection,registerSelectionCleanup} from "./interaction.js";
import "./browser-api.js";
import { referenceStatus, opaqueColour } from "./reference.js";
import { nearbyColors } from "./nearby-colors.js";
import { installFindingOverlay } from "./finding-overlay.js";
import { launchCapture, captureEmbedded, cancelCapture } from "./capture-page.js";
import { DEFAULT_THEME, resolveTheme, watchTheme } from "./theme.js";
var content = (function() {
  "use strict";
  var vo = Object.defineProperty;
  var wo = (Fe2, Ce2, Pe2) => Ce2 in Fe2 ? vo(Fe2, Ce2, { enumerable: true, configurable: true, writable: true, value: Pe2 }) : Fe2[Ce2] = Pe2;
  var Re = (Fe2, Ce2, Pe2) => wo(Fe2, typeof Ce2 != "symbol" ? Ce2 + "" : Ce2, Pe2);
  function Fe(a) {
    return a;
  }
  const Ce = { colors: {}, spacing: [], fontSizes: [], radii: [] }, Pe = { inspectEnabled: false, gridBase: 8, theme: DEFAULT_THEME, heatmap: false, a11y: false, contrastLevel: "AA", quickKeys: true };
  async function hn() {
    const { settings: a } = await chrome.storage.local.get("settings");
    return { ...Pe, ...a ?? {} };
  }
  async function bn() {
    const data = {...await chrome.storage.local.get("tokens"),...await chrome.storage.local.get("specter-site-references")};
    const origin=location.origin, site=data['specter-site-references']?.[origin];
    const legacy=data.tokens?.baseline?.approved&&data.tokens.baseline.origin===origin?data.tokens:null;
    const saved={...Ce,...(site||legacy||{})};
    saved.colors=Object.fromEntries(Object.entries(saved.colors).map(([key,value])=>[key,opaqueColour(value)]).filter(([,value])=>value));
    return saved;
  }
  const kt = { white: "#ffffff", black: "#000000", red: "#ff0000", green: "#008000", blue: "#0000ff", yellow: "#ffff00", orange: "#ffa500", purple: "#800080", gray: "#808080", grey: "#808080", silver: "#c0c0c0", transparent: "#00000000", pink: "#ffc0cb", cyan: "#00ffff", magenta: "#ff00ff", lime: "#00ff00", teal: "#008080", navy: "#000080", maroon: "#800000", olive: "#808000", slategray: "#708090", indigo: "#4b0082", violet: "#ee82ee", gold: "#ffd700" };
  function Se(a) {
    if (a = a.trim().toLowerCase(), a in kt) return kt[a];
    const r = a.match(/^#?([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/);
    if (r) {
      let o = r[1];
      return o.length === 3 && (o = o.split("").map((f) => f + f).join("")), o.length === 8 && (o = o.slice(0, 6)), "#" + o;
    }
    const s = a.match(/rgba?\(([^)]+)\)/);
    if (s) {
      const [o, f, d] = s[1].split(/[ ,/]+/).map((p) => parseInt(p.trim(), 10));
      if ([o, f, d].every((p) => !isNaN(p))) return "#" + [o, f, d].map((p) => p.toString(16).padStart(2, "0")).join("");
    }
    return a;
  }
  function Ye(a) {
    const r = a.replace("#", "");
    return [0, 2, 4].map((s) => parseInt(r.slice(s, s + 2), 16));
  }
  function $t([a, r, s]) {
    const o = (f) => (f /= 255, f <= 0.03928 ? f / 12.92 : Math.pow((f + 0.055) / 1.055, 2.4));
    return 0.2126 * o(a) + 0.7152 * o(r) + 0.0722 * o(s);
  }
  function Mt(a, r) {
    const s = $t(Ye(a)), o = $t(Ye(r)), [f, d] = s > o ? [s, o] : [o, s];
    return (f + 0.05) / (d + 0.05);
  }
  function Ct(a, r) {
    const [s, o, f] = Ye(a), [d, p, b] = Ye(r);
    return Math.sqrt((s - d) ** 2 + (o - p) ** 2 + (f - b) ** 2);
  }
  function Et(a, r) {
    let s = null;
    for (const o in r) {
      const f = Ct(a, r[o]);
      (!s || f < s.d) && (s = { name: o, d: f, hex: r[o] });
    }
    return s;
  }
  function ge(a) {
    return parseFloat(a) || 0;
  }
  function dt(a, r) {
    return r.length === 0 || r.some(value=>Math.abs(Number(value)-a)<.01);
  }
  function St(a, r) {
    return r.length ? r.reduce((s, o) => Math.abs(o - a) < Math.abs(s - a) ? o : s) : null;
  }
  function Ne(a) {
    return a.replace(/^--/, "");
  }
  function xn(a) {
    const r = [];
    let s = a, o = 0;
    for (; s && s.nodeType === 1 && o < 5; ) {
      if (s.id) {
        r.unshift("#" + s.id);
        break;
      }
      const f = s.tagName.toLowerCase(), d = s.parentElement;
      let p = f;
      if (d) {
        const b = Array.from(d.children).filter((G) => G.tagName === s.tagName);
        b.length > 1 && (p += `:nth-of-type(${b.indexOf(s) + 1})`);
      }
      r.unshift(p), s = d, o++;
    }
    return r.join(" > ");
  }
  function vn(a) {
    if (a.id) return `//*[@id="${a.id}"]`;
    const r = [];
    let s = a;
    for (; s && s.nodeType === 1 && s !== document.body; ) {
      const o = s.parentElement, f = o ? Array.from(o.children).filter((d) => d.tagName === s.tagName).indexOf(s) + 1 : 1;
      r.unshift(`${s.tagName.toLowerCase()}[${f}]`), s = o;
    }
    return "/html/body/" + r.join("/");
  }
  function wn(a) {
    const r = Object.keys(a).find((f) => f.startsWith("__reactFiber$") || f.startsWith("__reactInternalInstance$"));
    if (!r) return null;
    let s = a[r], o = 0;
    for (; s && o < 30; ) {
      const f = s.type;
      if (f && typeof f != "string") {
        const d = f.displayName || f.name;
        if (d && /^[A-Z]/.test(d) && d !== "Object") return d;
      }
      s = s.return, o++;
    }
    return null;
  }
  function He(a) {
    if (!a || /^transparent$/i.test(a)) return null;
    const r = a.match(/rgba?\(([^)]+)\)/i);
    if (!r) return null;
    const s = r[1].split(",").map((f) => parseFloat(f.trim())), o = s[3] == null ? 1 : s[3];
    return o === 0 ? null : { r: s[0], g: s[1], b: s[2], a: o };
  }
  function yn(a, r) {
    return { r: a.a * a.r + (1 - a.a) * r.r, g: a.a * a.g + (1 - a.a) * r.g, b: a.a * a.b + (1 - a.a) * r.b };
  }
  function Tt({ r: a, g: r, b: s }) {
    return "#" + [a, r, s].map((o) => Math.round(Math.max(0, Math.min(255, o))).toString(16).padStart(2, "0")).join("");
  }
  function Oe(a) {
    const r = He(a);
    if (!r) return null;
    const s = Tt(r);
    return r.a < 1 ? `${s} \xB7 ${Math.round(r.a * 100)}%` : s;
  }
  function An(a) {
    const r = [];let known=true,opaque=false;
    for(let node=a;node;node=node.parentElement){const style=getComputedStyle(node);if(Number(style.opacity)!==1||style.mixBlendMode!=='normal'||style.filter!=='none'||(style.backdropFilter&&style.backdropFilter!=='none'))known=false;}
    let s = a;
    for (; s; ) {
      const style=getComputedStyle(s);
      if(style.backgroundImage!=='none')known=false;
      for(const pseudo of ['::before','::after']){const p=getComputedStyle(s,pseudo);if(p.content!=='none'&&p.content!=='normal'&&(p.backgroundImage!=='none'||He(p.backgroundColor)))known=false;}
      const f = He(style.backgroundColor);
      if(f?.a>=1)opaque=true;
      if (f && r.push({ c: f, node: s }), f && f.a >= 1) break;
      s = s.parentElement;
    }
    let o = { r: 255, g: 255, b: 255 };
    for (let f = r.length - 1; f >= 0; f--) o = yn(r[f].c, o);
    const bounds=a.getBoundingClientRect(),x=Math.max(0,Math.min(innerWidth-1,bounds.left+bounds.width/2)),y=Math.max(0,Math.min(innerHeight-1,bounds.top+bounds.height/2));
    if(document.elementsFromPoint(x,y).some(node=>!node.contains(a)&&!a.contains(node)&&(/^(IMG|VIDEO|CANVAS|SVG)$/.test(node.tagName)||getComputedStyle(node).backgroundImage!=='none')))known=false;
    return { hex: Tt(o), source: r.length ? r[0].node : null,known:known&&opaque };
  }
  function Lt(a) {
    return (a.display.includes("flex") || a.display.includes("grid")) && (parseFloat(a.rowGap) > 0 || parseFloat(a.columnGap) > 0);
  }
  function zt(a) {
    if (Lt(getComputedStyle(a))) return a;
    let r = a.parentElement, s = 0;
    for (; r && s < 4; ) {
      if (Lt(getComputedStyle(r))) return r;
      r = r.parentElement, s++;
    }
    return null;
  }
  function kn(a) {
    let r = a.parentElement, s = 0;
    for (; r && s < 4; ) {
      const o = getComputedStyle(r);
      if (o.display.includes("flex") || o.display.includes("grid")) return { el: r, cs: o };
      r = r.parentElement, s++;
    }
    return null;
  }
  function $n(a, r, s) {
    var qe;
    const o = getComputedStyle(a), f = a.getBoundingClientRect(), d = [], p = Object.keys(r.colors).length > 0, b = a.tagName.toLowerCase(), G = [], J = wn(a);
    if (J && G.push({ label: "Component", value: `<${J}>`, status: "info" }), G.push({ label: "Selector", value: xn(a), status: "info" }), G.push({ label: "XPath", value: vn(a), status: "info" }), b === "img") {
      const $ = a, S = $.currentSrc || $.src || "", Q = (S.split(/[?#]/)[0].split(".").pop() || "").toLowerCase(), de = ["png", "jpg", "jpeg", "webp", "gif", "svg", "avif", "bmp", "ico", "heic"].includes(Q) ? Q === "jpeg" ? "JPG" : Q.toUpperCase() : "\u2026";
      d.push({ label: "Format", value: de, status: "info" }), $.naturalWidth && d.push({ label: "Natural", value: `${$.naturalWidth}\xD7${$.naturalHeight}px`, status: "info" }), d.push({ label: "Displayed", value: `${Math.round(f.width)}\xD7${Math.round(f.height)}px`, status: "info" }), $.naturalWidth && f.width > $.naturalWidth * 1.1 && d.push({ label: "Scaling", value: `\u2717 upscaled ${Math.round(f.width / $.naturalWidth * 100)}%`, status: "warn" });
      const pe = ge(o.borderTopLeftRadius);
      return pe > 0 && d.push({ label: "Radius", value: `${pe}px`, status: dt(pe, r.radii) ? "ok" : r.radii.length ? "warn" : "info" }), d.push({ label: "Alt text", value: $.getAttribute("alt") != null ? $.alt ? `\u201C${$.alt.slice(0, 28)}\u201D` : "(empty \u2014 decorative)" : "\u2717 missing", status: $.getAttribute("alt") != null ? "info" : "warn" }), d.push({ label: "Source", value: ((qe = S.split("/").pop()) == null ? void 0 : qe.split("?")[0]) || S, status: "info" }), d.push(...G), { tag: b, width: Math.round(f.width), height: Math.round(f.height), checks: d, tokenOn: 0, tokenTotal: 0, display: o.display, flow: null, hasGap: false };
    }
    const N = ge(o.fontSize), X = dt(N, r.fontSizes), ee = X ? null : St(N, r.fontSizes);
    d.push({ label: "Font size", value: `${N}px` + (X && r.fontSizes.length ? " \xB7 on scale" : ee != null ? ` \xB7 outside reference scale` : ""), status: r.fontSizes.length ? X ? "ok" : "warn" : "info" });
    const Y = { 100: "Thin", 200: "Extra-light", 300: "Light", 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold", 800: "Extra-bold", 900: "Black" }, u = parseInt(o.fontWeight) || 400;
    d.push({ label: "Weight", value: `${u} \xB7 ${Y[u] || ""}`.trim(), status: "info" }), d.push({ label: "Line height", value: o.lineHeight === "normal" ? "normal (auto)" : `${ge(o.lineHeight)}px`, status: "info" }), d.push({ label: "Font family", value: o.fontFamily.split(",")[0].replace(/["']/g, ""), status: "info" });
    const be = o.display, xe = be.includes("flex"), fe = be.includes("grid");
    if (xe || fe) {
      d.push({ label: "display", value: fe ? be.includes("inline") ? "inline-grid" : "grid" : be.includes("inline") ? "inline-flex" : "flex", status: "ok" }), xe && (d.push({ label: "flex-direction", value: o.flexDirection, status: "info" }), o.flexWrap !== "nowrap" && d.push({ label: "flex-wrap", value: o.flexWrap, status: "info" })), fe && (d.push({ label: "grid-auto-flow", value: o.gridAutoFlow, status: "info" }), o.gridTemplateColumns && o.gridTemplateColumns !== "none" && d.push({ label: "grid-template-columns", value: `${o.gridTemplateColumns.split(/\s+/).length} cols`, status: "info" }));
      const $ = ge(o.rowGap), S = ge(o.columnGap);
      ($ || S) && d.push({ label: "gap", value: $ === S ? `${$}px` : `row ${$}px \xB7 column ${S}px`, status: "info" }), d.push({ label: "justify-content", value: o.justifyContent, status: "info" }), d.push({ label: "align-items", value: o.alignItems, status: "info" });
    }
    if (!(xe || fe)) {
      const $ = kn(a);
      if ($) {
        const S = $.cs, Q = S.display.includes("grid");
        d.push({ label: "In layout", value: `${Q ? "grid" : "flex"} item`, status: "ok" });
        const se = ge(S.rowGap), de = ge(S.columnGap);
        (se || de) && d.push({ label: "Parent gap", value: se === de ? `${se}px` : `row ${se}px \xB7 column ${de}px`, status: "info" }), !Q && o.alignSelf && o.alignSelf !== "auto" && o.alignSelf !== "normal" && d.push({ label: "align-self", value: o.alignSelf, status: "info" });
      }
    }
    const ve = Se(o.color), Ee = He(o.backgroundColor), we = An(a), K = we.hex;
    if (p) {
      const $ = Et(ve, r.colors);
      $ && $.d === 0 ? d.push({ label: "Text colour", value: `${ve} \xB7 ${Ne($.name)}`, status: "ok" }) : d.push({ label: "Text colour", value: $ ? `${ve} \xB7 outside reference` : `${ve} \xB7 no tokens`, status: "warn" });
    } else d.push({ label: "Text colour", value: ve, status: "info" });
    const A = !(Ee && Ee.a >= 1) && we.source && we.source !== a ? ` \xB7 from <${we.source.tagName.toLowerCase()}>` : "";
    if(!we.known)d.push({label:"Background",value:"Layered or unspecified — not measured",status:"info"});
    else if (Ee || we.source) if (p) {
      const $ = Et(K, r.colors);
      $ && $.d === 0 ? d.push({ label: "Background", value: `${K} \xB7 ${Ne($.name)}${A}`, status: "ok" }) : d.push({ label: "Background", value: $ ? `${K} \xB7 outside reference${A}` : `${K}${A}`, status: "warn" });
    } else d.push({ label: "Background", value: `${K}${A}`, status: "info" });
    else d.push({ label: "Background", value: "transparent", status: "info" });
    const L = Mt(ve, K), R = N >= 24 || N >= 18.66 && (parseInt(o.fontWeight) || 400) >= 700, O = s != null && s.aaa ? R ? 4.5 : 7 : R ? 3 : 4.5, D = s != null && s.aaa ? "AAA" : "AA";
    let U = "";
    const measurable=we.known&&He(o.color)?.a===1;
    if (measurable && L < O && p) {
      let $ = null;
      for (const S in r.colors) if (Mt(r.colors[S], K) >= O) {
        const Q = Ct(ve, r.colors[S]);
        (!$ || Q < $.d) && ($ = { name: S, d: Q });
      }
      $ && (U = ` \u2192 ${Ne($.name)}`);
    }
    if(!measurable)d.push({label:"Contrast",value:"Cannot measure reliably here. Check the rendered background.",status:"info"});
    else d.push({ label: "Contrast", value: `${L.toFixed(2)} : 1 ${L >= O ? `\xB7 ${D} pass` : U ? `fails ${D}${U}` : `\xB7 fails ${D}`}`, status: L >= O ? "ok" : "warn" });
    const T = ge(o.borderTopLeftRadius);
    if (T > 0) {
      const $ = dt(T, r.radii), S = $ ? null : St(T, r.radii);
      d.push({ label: "Radius", value: `${T}px` + ($ && r.radii.length ? " \xB7 on scale" : S != null ? ` \xB7 off scale \u2192 ${S}px` : ""), status: r.radii.length ? $ ? "ok" : "warn" : "info" });
    }
    const H = [o.borderTopWidth, o.borderRightWidth, o.borderBottomWidth, o.borderLeftWidth].map(ge), W = [o.borderTopColor, o.borderRightColor, o.borderBottomColor, o.borderLeftColor], ne = [o.borderTopStyle, o.borderRightStyle, o.borderBottomStyle, o.borderLeftStyle], oe = ["top", "right", "bottom", "left"], te = H.map(($, S) => $ > 0 && ne[S] !== "none" && !!He(W[S]));
    if (te.some(Boolean)) if (te.every(Boolean) && H.every((S) => S === H[0]) && W.every((S) => S === W[0]) && ne.every((S) => S === ne[0])) d.push({ label: "Border", value: `${H[0]}px ${ne[0]} ${Oe(W[0])}`, status: "info" });
    else for (let S = 0; S < 4; S++) te[S] && d.push({ label: `Border ${oe[S]}`, value: `${H[S]}px ${ne[S]} ${Oe(W[S])}`, status: "info" });
    if (o.boxShadow && o.boxShadow !== "none") {
      const $ = o.boxShadow.match(/rgba?\([^)]+\)|#[0-9a-fA-F]{3,8}/);
      let S = o.boxShadow;
      if ($) {
        const Q = Oe($[0]);
        Q && (S = o.boxShadow.replace($[0], Q.split(" \xB7 ")[0]));
      }
      d.push({ label: "Shadow", value: S.length > 42 ? S.slice(0, 42) + "\u2026" : S, status: "info" });
    }
    o.outlineStyle && o.outlineStyle !== "none" && ge(o.outlineWidth) > 0 && d.push({ label: "Outline", value: `${ge(o.outlineWidth)}px ${o.outlineStyle} ${Oe(o.outlineColor)}`, status: "info" });
    for (const $ of ["::before", "::after"]) {
      const S = getComputedStyle(a, $);
      if (!S.content || S.content === "none" || S.content === "normal") continue;
      const Q = ge(S.width), se = ge(S.height), de = Math.min(Q, se);
      Q > 0 && se > 0 && de <= 3 && Math.max(Q, se) >= 8 && He(S.backgroundColor) && d.push({ label: `${$} line`, value: `${Math.round(de)}px ${Oe(S.backgroundColor)}`, status: "info" });
    }
    o.letterSpacing && o.letterSpacing !== "normal" && d.push({ label: "Letter sp.", value: o.letterSpacing, status: "info" }), o.textTransform && o.textTransform !== "none" && d.push({ label: "Transform", value: o.textTransform, status: "info" });
    const re = a.tagName.toLowerCase(), Te = a.getAttribute("role");
    if (re === "button" || re === "a" || re === "input" || re === "select" || re === "textarea" || Te === "button" || Te === "link") {
      const $ = f.width < 44 || f.height < 44;
      d.push({ label: "Tap target", value: `${Math.round(f.width)}\xD7${Math.round(f.height)}${$ ? " \xB7 \u2717 under 44px" : " \xB7 \u2713 \u226544px"}`, status: $ ? "warn" : "ok" }), (a.getAttribute("aria-label") || a.getAttribute("title") || a.textContent || "").trim() || d.push({ label: "A11y name", value: "\u2717 no accessible name", status: "warn" });
    }
    re === "img" && a.getAttribute("alt") == null && d.push({ label: "Alt text", value: "\u2717 missing alt", status: "warn" });
    const ye = ["Text colour", "Background", "Font size", "Radius"];
    let le = 0, ce = 0;
    for (const $ of d) ye.includes($.label) && $.status !== "info" && (ce++, $.status === "ok" && le++);
    d.push(...G);
    const Le = fe ? "grid" : xe ? o.flexDirection : null, je = !!zt(a);
    return { tag: re, width: Math.round(f.width), height: Math.round(f.height), checks: d, tokenOn: le, tokenTotal: ce, display: o.display, flow: Le, hasGap: je };
  }
  const Mn = { dark: { bg: "#18181d", text: "#f5f5f7", muted: "#d0ced8", faint: "#aaa7b8", border: "#45434f", line: "#323039", accent: "#b6a8ff", sec: "#22d3ee", ok: "#34d399", warn: "#fbbf24", danger: "#dc2626", pd: "#22d3ee", mg: "#fbbf24", cb: "rgba(182,168,255,.10)", surf2: "#24232b" }, light: { bg: "#ffffff", text: "#000000", muted: "#333333", faint: "#777777", border: "#e2e2e6", line: "#f1f1f3", accent: "#5b4ddb", sec: "#0891b2", ok: "#16a34a", warn: "#d97706", danger: "#dc2626", pd: "#0891b2", mg: "#d97706", cb: "rgba(91,77,219,.10)", surf2: "#f2f2f4" } }, Cn = { matches: ["<all_urls>"], allFrames: true, runAt: "document_idle", main() {
    try {
      const e = window.FontFace;
      if (e && document.fonts) {
        const t = (n, i) => {
          try {
            new e(n, `url(${chrome.runtime.getURL("fonts/" + i)})`, { weight: "100 900", display: "swap" }).load().then((l) => document.fonts.add(l)).catch(() => {
            });
          } catch {
          }
        };
        t("Geist Variable", "geist.woff2"), t("Geist Mono Variable", "geist-mono.woff2");
      }
    } catch {
    }
    let a = false, r = false;
    const s = () => {
      var e;
      try {
        return !!((e = chrome.runtime) != null && e.id);
      } catch {
        return false;
      }
    }, o = /Mac/i.test(navigator.platform || navigator.userAgent) ? "\u2325 Option" : "Alt";
    let f, d, p = null, b = null, G = null, J = null, N = null, X = null, ee = null, Y = null, u = null, be = 0, xe = [], fe = false, ve = 0, Ee = 0;
    const we = /* @__PURE__ */ new Set(["DOM"]);
    let K = false, k = false, A = null, L = null, R = null, O = [], D = 0, U = false, T = null, H = [], W = 0, ne = false, oe = false, te = false;
    try {
      chrome.storage.local.get("specter_legendSeen", (e) => {
        te = !!(e && e.specter_legendSeen);
      });
    } catch {
    }
    const re = [];
    let elementCaptureAbort=null;
    let Te = false, Me = null, ye = false, le = null, ce = null, Le = true, je = false, qe = 0, $ = 0, S = false, Q = null, se = null, de = null, pe = null, ze = null;
    const Ie = "data-specter-force", ancestorMarker="data-specter-state-ancestor";let stateRequest=0;
    function et() {
      return pe || (s() ? (pe = chrome.runtime.connect({ name: "specter-inspect" }), pe.onMessage.addListener((e) => {
        if(e.requestId!==stateRequest)return;
        e.type === "forced" && se ? me(se) : e.type === "forceFailed" && (tt(), u && me(u), it("Can't simulate states on this element"));
      }), pe.onDisconnect.addListener(() => {
        pe = null;
      }), pe) : null);
    }
    const In = (e) => e === "focus" ? ["focus", "focus-visible"] : e === "active" ? ["active"] : e === "hover" ? ["hover"] : [];
    function tt() {
      stateRequest++;document.querySelectorAll(`[${ancestorMarker}]`).forEach(node=>node.removeAttribute(ancestorMarker));
      document.querySelectorAll(`[${Ie}]`).forEach((e) => e.removeAttribute(Ie)), se = null, de = null, ze && (clearInterval(ze), ze = null);
      try {
        et().postMessage({ type: "detach" });
      } catch {
      }
    }
    function Nn(e, t) {
      const requestId=++stateRequest;document.querySelectorAll(`[${ancestorMarker}]`).forEach(node=>node.removeAttribute(ancestorMarker));
      let parent=e.parentElement;for(let i=0;parent&&i<12;i++,parent=parent.parentElement)parent.setAttribute(ancestorMarker,'');
      document.querySelectorAll(`[${Ie}]`).forEach((n) => n.removeAttribute(Ie)), e.setAttribute(Ie, ""), se = e, de = t;
      try {
        et().postMessage({ type: "force", selector: `[${Ie}]`, states: In(t),ancestorSelector:`[${ancestorMarker}]`,requestId });
      } catch {
      }
      ze || (ze = setInterval(() => {
        var n;
        if (!s()) {
          clearInterval(ze), ze = null;
          return;
        }
        try {
          (n = et()) == null || n.postMessage({ type: "ping" });
        } catch {
        }
      }, 4e3));
    }
    function _e() {
      p = document.createElement("div"), p.id = "specter-inspector", p.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none;";
      const e = p.attachShadow({ mode: "open" }), t = document.createElement("style");
      t.textContent = `
        *{box-sizing:border-box;margin:0;font-family:"Geist Variable","Geist",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
        /* numeric values render in Geist Mono for clean tabular alignment */
        .num,.cbox,.mlabel .x,.crow .ca,.crow .cb{font-family:"Geist Mono Variable","Geist Mono",ui-monospace,SFMono-Regular,Menlo,monospace}
        @keyframes specterIn{from{opacity:0;transform:translateY(6px) scale(.985)}to{opacity:1;transform:none}}
        .fill{position:fixed;background:var(--cb);pointer-events:none;transition:left .1s cubic-bezier(.4,0,.2,1),top .1s cubic-bezier(.4,0,.2,1),width .1s cubic-bezier(.4,0,.2,1),height .1s cubic-bezier(.4,0,.2,1)}
        .outline{position:fixed;outline:1.5px solid var(--accent);border-radius:2px;pointer-events:none;transition:left .1s cubic-bezier(.4,0,.2,1),top .1s cubic-bezier(.4,0,.2,1),width .1s cubic-bezier(.4,0,.2,1),height .1s cubic-bezier(.4,0,.2,1)}
        .card{--px:18px;--sp:14px;position:fixed;display:flex;flex-direction:column;width:420px;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:18px;
          box-shadow:0 20px 60px rgba(0,0,0,.5);overflow:hidden;max-height:86vh;font-size:13.5px;pointer-events:auto}
        .card.in{animation:specterIn .15s cubic-bezier(.4,0,.2,1)}
        /* fixed header + footer, only the middle scrolls */
        .scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}
        .scroll::-webkit-scrollbar{width:10px}.scroll::-webkit-scrollbar-thumb{background:var(--border);border-radius:10px;border:3px solid var(--bg)}.scroll::-webkit-scrollbar-thumb:hover{background:var(--faint)}.scroll::-webkit-scrollbar-track{background:transparent}
        .fhead{flex:none;border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:8px;padding:16px var(--px) 14px}.ffoot{flex:none;border-top:1px solid var(--line)}
        .inspector-close{display:inline-flex;align-items:center;justify-content:center;padding:0;pointer-events:auto;flex:none;min-width:32px;min-height:32px;border:1px solid var(--border);border-radius:8px;background:var(--surf2);color:var(--text);cursor:pointer;font-size:16px}
        button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
        .hd{display:flex;align-items:center;gap:8px;padding:0}
        .card.pinned .hd{cursor:grab}.card.pinned .hd:active{cursor:grabbing}
        .kind{font-weight:700;font-size:15px;color:var(--accent)}
        .cls{color:var(--muted);font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:140px}
        .pin{font-size:12px;color:var(--bg);background:var(--accent);border-radius:6px;padding:2px 7px;font-weight:700}
        .tok{font-size:12px;border-radius:6px;padding:2px 8px;font-weight:700;white-space:nowrap}
        .tok.good{background:var(--ok);color:var(--bg)}.tok.bad{background:var(--warn);color:var(--bg)}
        .outlineB{position:fixed;outline:1.5px solid var(--sec);border-radius:2px;pointer-events:none}
        /* compare mode: A = solid violet (anchor), B = dotted amber (compared-to) */
        .outline.cmp{outline:3px solid var(--accent);outline-offset:1px}
        .outlineB.cmp{outline:3px dotted var(--warn);outline-offset:1px}
        .outline.frozen{outline-color:var(--mg);outline-style:dashed}
        .freeze{position:fixed;background:var(--warn);color:#1a1205;font-size:9.5px;font-weight:800;letter-spacing:.05em;padding:3px 7px;border-radius:6px;pointer-events:none;transform:translateY(-115%);box-shadow:0 6px 18px rgba(0,0,0,.4);z-index:4;white-space:nowrap}
        .mlabel{position:fixed;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:8px;padding:6px 10px;font-size:12px;font-weight:600;pointer-events:none;box-shadow:0 10px 28px rgba(0,0,0,.5);white-space:nowrap}
        .mlabel .x{color:var(--sec)}.mlabel .s2{color:var(--muted);font-weight:400;font-size:12px}
        /* header help button */
        .hhelp{position:relative;margin-left:auto;width:22px;height:22px;border-radius:50%;border:1px solid var(--border);display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:var(--muted);cursor:pointer;flex:none}
        .hhelp:hover,.hhelp.on{color:var(--accent);border-color:var(--accent)}
        .hhelp::after{content:attr(data-tip);position:absolute;top:128%;right:0;background:var(--text);color:var(--bg);font-size:12px;font-weight:700;padding:4px 8px;border-radius:6px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s;z-index:5}
        .hhelp:hover::after{opacity:1}
        /* side legend popover */
        .legendcard{position:fixed;width:304px;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.5);padding:6px 0 2px;z-index:2147483647;pointer-events:auto;animation:specterIn .15s cubic-bezier(.4,0,.2,1);overflow:hidden}
        .lgtitle{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--faint);padding:10px 16px 8px}
        .legendcard .legend{padding:0;border-bottom:none}
        /* info tooltip on the box-model number */
        .ihint{position:relative;display:inline-flex;align-items:center;margin-left:6px;color:var(--muted);cursor:help;vertical-align:middle}
        .ihint::after{content:attr(data-tip);position:absolute;bottom:150%;left:50%;transform:translateX(-50%);width:200px;background:var(--text);color:var(--bg);font-size:12px;font-weight:600;line-height:1.35;padding:7px 9px;border-radius:8px;opacity:0;pointer-events:none;transition:opacity .12s;z-index:4}
        .ihint:hover::after{opacity:1}
        /* shortcuts legend */
        .legend{display:flex;flex-direction:column;border-top:1px solid var(--line)}
        .lgrow{display:flex;align-items:flex-start;gap:14px;font-size:12px;padding:9px 16px;border-bottom:1px solid var(--line)}
        .lgrow:last-child{border-bottom:none}
        .lgk{flex:none;min-width:104px;color:var(--text);font-weight:700;font-family:"Geist Mono Variable",ui-monospace,Menlo,monospace}
        .lgv{color:var(--muted);line-height:1.35}
        /* inspect back + grid */
        .hback{cursor:pointer;color:var(--muted);font-weight:700;margin-right:4px}.hback:hover{color:var(--accent)}
        .gridl{position:fixed;inset:0;pointer-events:none;z-index:0;background-image:linear-gradient(to right,rgba(127,127,127,.13) 1px,transparent 1px),linear-gradient(to bottom,rgba(127,127,127,.13) 1px,transparent 1px);background-size:var(--grid,8px) var(--grid,8px)}
        .gapline{position:fixed;background:var(--accent);pointer-events:none;z-index:3}
        .gaplabel{position:fixed;background:var(--accent);color:var(--bg);font-size:10px;font-weight:700;padding:1px 5px;border-radius:5px;pointer-events:none;transform:translate(-50%,-50%);z-index:4;font-family:"Geist Mono Variable",ui-monospace,Menlo,monospace}
        .sub{padding:0;color:var(--muted);font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .crumbs{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:0;font-size:12px}
        .crumb{color:var(--muted);cursor:pointer}.crumb:hover{color:var(--accent)}
        .crumb.cur{color:var(--text);font-weight:600}.sep{color:var(--faint)}
        .kids{color:var(--accent);cursor:pointer;font-weight:600}
        /* non-clickable zone label \u2014 gives the top half the same hierarchy as the row sections */
        .zlbl{padding:var(--sp) var(--px) 7px;font-size:12px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--accent);display:flex;align-items:center}
        .bmbadge{margin-left:8px;font-size:11px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--faint);background:var(--surf2);border:1px solid var(--border);border-radius:6px;padding:1px 7px}
        .bmbadge.fg{color:var(--accent);background:var(--cb);border-color:transparent}
        .flowg{margin-right:7px;font-size:15px;font-weight:700;color:var(--accent);line-height:1}
        .zlbl.lz{padding-top:2px}
        .gtog{margin-left:auto;display:inline-flex;align-items:center;gap:5px;cursor:pointer;font-size:11px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--faint);background:var(--surf2);border:1px solid var(--border);border-radius:7px;padding:3px 9px 3px 8px;transition:color .14s ease,background .14s ease}
        .gtog svg{flex:none}
        .gtog:hover{color:var(--text)}
        .gtog.on{color:var(--accent);background:var(--cb);border-color:transparent}
        .cdot{display:inline-block;width:11px;height:11px;border-radius:3px;border:1px solid var(--border);margin-right:7px;vertical-align:-1px;flex:none}
        .gapfill{position:fixed;background:repeating-linear-gradient(-45deg,color-mix(in srgb,var(--accent) 30%,transparent) 0 5px,transparent 5px 10px);outline:1px solid color-mix(in srgb,var(--accent) 55%,transparent);pointer-events:none;z-index:3}
        .states{display:flex;align-items:center;gap:12px;padding:var(--sp) var(--px)}
        .stgroup{display:inline-flex;background:transparent;border:1px solid var(--border);border-radius:12px;padding:4px;gap:4px}
        .st{font-size:14px;padding:7px 15px;border-radius:9px;color:var(--muted);cursor:pointer;border:none;background:transparent;font-weight:600;transition:background .14s ease,color .14s ease}
        .st:hover{color:var(--text)}
        .st.on{background:var(--accent);color:var(--bg)}
        .st.on:hover{background:var(--accent)}.st:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
        /* box model \u2014 nested rings; numbers centred inside each band; a side's
           border goes strong (text) when it has spacing, grey when it's zero. */
        .bm{padding:4px var(--px) var(--sp)}
        .ring{position:relative;border:1.5px dashed;border-radius:12px}
        .mbox{padding:30px 44px}
        .pbox{padding:28px 38px;border-radius:10px}
        .cbox{display:flex;align-items:center;justify-content:center;gap:7px;background:var(--cb);border-radius:8px;padding:13px;font-weight:700;font-size:14px;color:var(--text);white-space:nowrap}
        .blabel{position:absolute;top:6px;left:12px;font-size:12px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--faint);opacity:.85;pointer-events:none}
        .bn{position:absolute;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;font-family:"Geist Mono Variable",ui-monospace,Menlo,monospace}
        .bn.on{color:var(--text)}.bn.off{color:var(--faint);opacity:.45;font-weight:500}
        .mbox>.bn.t,.mbox>.bn.b{left:0;right:0;height:30px}.mbox>.bn.t{top:0}.mbox>.bn.b{bottom:0}
        .mbox>.bn.l,.mbox>.bn.r{top:0;bottom:0;width:44px}.mbox>.bn.l{left:0}.mbox>.bn.r{right:0}
        .pbox>.bn.t,.pbox>.bn.b{left:0;right:0;height:28px}.pbox>.bn.t{top:0}.pbox>.bn.b{bottom:0}
        .pbox>.bn.l,.pbox>.bn.r{top:0;bottom:0;width:38px}.pbox>.bn.l{left:0}.pbox>.bn.r{right:0}
        /* rows: an aligned 3-col grid (label \xB7 value \xB7 copy) \u2014 no per-row dividers;
           sections carry the only structural lines, so the rhythm comes from spacing. */
        .row{display:grid;grid-template-columns:108px 1fr auto;align-items:center;gap:10px;padding:8px var(--px);cursor:pointer}
        .row:hover{background:var(--line)}
        .lbl{color:var(--muted)}
        .val{min-width:0;word-break:break-word}
        .sug{margin-left:8px;color:var(--accent);font-weight:600;white-space:nowrap}
        .cpic{flex:none;color:var(--muted);opacity:0;transition:opacity .12s}
        .row:hover .cpic{opacity:.7}
        .sec{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:6px;padding:var(--sp) var(--px) 8px;border-top:1px solid var(--line);font-size:12px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--accent);cursor:pointer;user-select:none}
        .sec:hover{opacity:.75}
        .chev{width:16px;height:16px;flex:none;color:var(--accent);transition:transform .15s}.chev.c{transform:rotate(-90deg)}
        .v-ok{color:var(--ok)}.v-warn{color:var(--warn)}.v-info{color:var(--text)}
        .palette{display:flex;align-items:center;gap:12px;margin-top:6px;padding:var(--sp) var(--px);border-top:1px solid var(--line)}
        .palcopy{margin-left:auto;flex:none;position:relative;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;background:var(--surf2);border:1px solid var(--border);color:var(--muted);cursor:pointer;transition:background .12s,color .12s}
        .palcopy:hover{background:var(--line);color:var(--accent)}.palcopy:active{transform:scale(.9)}
        .palcopy.done{background:var(--accent);color:var(--bg);border-color:var(--accent)}
        .palcopy::after{content:attr(data-tip);position:absolute;bottom:126%;right:0;background:var(--text);color:var(--bg);font-size:12px;font-weight:700;padding:4px 7px;border-radius:6px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s;z-index:3}
        .palcopy:hover::after{opacity:1}
        .palette .plbl{color:var(--muted);width:86px;flex:none}
        .sws{display:flex;gap:9px;flex-wrap:wrap}
        .sw2{position:relative;width:27px;height:27px;border-radius:7px;border:1px solid var(--border);cursor:pointer;transition:transform .1s}
        .sw2:hover{transform:scale(1.12)}
        .sw2::after{content:attr(data-tip);position:absolute;bottom:135%;left:50%;transform:translateX(-50%);background:var(--text);color:var(--bg);font-size:12px;font-weight:700;padding:3px 7px;border-radius:6px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s;z-index:2}
        .sw2:hover::after{opacity:1}
        .foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px var(--px)}
        .hint{color:var(--faint);font-size:12px;min-width:0}
        .cprow{display:flex;gap:8px;flex:none}
        /* ghost icon buttons \u2014 no chrome until hover, themed accent on interaction */
        .cpy{position:relative;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;background:transparent;color:var(--muted);border-radius:9px;cursor:pointer;border:1px solid transparent;transition:background .12s,color .12s,border-color .12s}
        .cpy:hover{background:var(--surf2);border-color:var(--border);color:var(--accent)}.cpy svg{opacity:.9}
        .cpy[data-cp="webp"]{width:auto;min-width:32px;gap:4px;padding:0 6px}.cpy .format-label{font:600 12px/1 system-ui;white-space:nowrap}.cpy svg{flex-shrink:0}.tok.good,.hhelp{display:inline-flex;align-items:center;justify-content:center;gap:3px}
        .cpy:active{transform:scale(.9)}.st:active{transform:scale(.94)}.sw2:active{transform:scale(.96)}.hhelp:active{transform:scale(.9)}
        .cpy.done{background:var(--accent);color:var(--bg);border-color:var(--accent)}.cpy.done svg{opacity:1}
        .cpy::after{content:attr(data-tip);position:absolute;bottom:126%;right:0;background:var(--text);color:var(--bg);font-size:12px;font-weight:700;padding:4px 7px;border-radius:6px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s;z-index:3}
        .cpy:hover::after,.cpy.done::after{opacity:1}
        /* compare (redline) view */
        .cmphd{display:flex;align-items:center;gap:12px;padding:16px 18px 8px}
        .cmptitle{font-weight:700;font-size:15px;color:var(--text);margin-right:auto}
        .cmpsave,.cmpback{width:32px;height:32px;padding:0;justify-content:center;border:1px solid transparent;border-radius:8px;background:transparent;cursor:pointer;color:var(--muted);display:inline-flex;align-items:center}
        .cmpsave:hover,.cmpback:hover{background:var(--surf2);border-color:var(--accent);color:var(--accent)}.cmpsave:focus-visible,.cmpback:focus-visible{outline:2px solid var(--accent);outline-offset:2px}.cmpback{font-size:14px;font-weight:700}.cmpback:hover{color:var(--text)}
        .cmpleg{display:flex;gap:16px;padding:0 18px 12px;font-size:12px}
        .cmpleg span{display:inline-flex;align-items:center;gap:7px;color:var(--muted)}
        .cmpleg i{width:9px;height:9px;border-radius:3px;flex:none}
        .crow{display:flex;align-items:center;gap:10px;padding:8px 18px;border-bottom:1px solid var(--line);font-size:12.5px}
        .crow .cl{color:var(--faint);width:64px;flex:none}
        .crow .ca{flex:1;min-width:0;color:var(--text)}
        .crow .cb{flex:1;min-width:0;color:var(--muted)}
        .crow.diff{background:color-mix(in srgb,var(--warn) 14%,transparent)}
        .crow.diff .ca{color:var(--accent);font-weight:600}
        .crow.diff .cb{color:var(--warn);font-weight:700}
        /* off-token heatmap */
        .heat{position:fixed;border:1.5px solid rgba(220,38,38,.85);background:rgba(220,38,38,.07);pointer-events:none;border-radius:2px}
        .heatchip{position:fixed;top:12px;left:50%;transform:translateX(-50%);background:var(--warn);color:var(--bg);font-size:12px;font-weight:700;padding:7px 13px;border-radius:9px;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.4);z-index:6}
        /* accessibility overlay */
        .a11y{position:fixed;pointer-events:none;border:1.5px solid;border-radius:2px}
        .a11y.err{border-color:var(--danger);background:rgba(220,38,38,.06)}
        .a11y.head{border-color:var(--sec);background:rgba(34,211,238,.06)}
        .a11ylab{position:absolute;top:0;left:0;transform:translateY(-100%);font-size:9px;font-weight:800;letter-spacing:.02em;padding:2px 5px;border-radius:5px 5px 5px 0;white-space:nowrap;font-family:"Geist Mono Variable",ui-monospace,Menlo,monospace}
        .a11y.err .a11ylab{background:var(--danger);color:#fff}.a11y.head .a11ylab{background:var(--sec);color:#05222a}
        .a11ychip{position:fixed;top:12px;left:50%;transform:translateX(-50%);background:var(--sec);color:#05222a;font-size:12px;font-weight:700;padding:7px 13px;border-radius:9px;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.4);z-index:6}
      `, J = document.createElement("div"), J.className = "fill", J.style.display = "none", G = document.createElement("div"), G.className = "outline", G.style.display = "none", N = document.createElement("div"), N.className = "outlineB", N.style.display = "none", X = document.createElement("div"), X.className = "mlabel", X.style.display = "none", ee = document.createElement("div"), ee.className = "freeze", ee.style.display = "none", ee.textContent = "\u2744 FROZEN \xB7 click to pin", b = document.createElement("div"), b.className = "card", b.style.display = "none", b.addEventListener("mousedown", Hn), Y = document.createElement("div"), Y.className = "legendcard", Y.style.display = "none", e.append(t, J, G, N, X, ee, b, Y), document.documentElement.appendChild(p), ft();

    }
    function Hn(e) {
      if (!r || !b || e.target.closest("button") || !e.target.closest(".hd")) return;
      fe = true;
      const t = b.getBoundingClientRect();
      ve = e.clientX - t.left, Ee = e.clientY - t.top, e.preventDefault(), document.addEventListener("mousemove", Rt, true), document.addEventListener("mouseup", Ft, true);
    }
    function Rt(e) {
      !fe || !b || (b.style.left = Math.max(0, Math.min(e.clientX - ve, innerWidth - 60)) + "px", b.style.top = Math.max(0, Math.min(e.clientY - Ee, innerHeight - 40)) + "px", e.preventDefault());
    }
    function Ft() {
      fe = false, document.removeEventListener("mousemove", Rt, true), document.removeEventListener("mouseup", Ft, true);
    }
    function ft() {
      if (!p) return;
      const e = Mn[resolveTheme(d?.theme)];
      for (const t in e) p.style.setProperty("--" + t, e[t]);
      p.style.setProperty("--grid", ((d == null ? void 0 : d.gridBase) || 8) + "px");
    }
    function nt(e) {
      const t = e.tagName.toLowerCase();
      let i = { button: "Button", a: "Link", input: "Input", textarea: "Input", select: "Select", img: "Image", svg: "Icon", nav: "Nav", ul: "List", ol: "List", li: "List item", label: "Label", p: "Text", span: "Text", h1: "Heading", h2: "Heading", h3: "Heading", h4: "Heading", section: "Section", header: "Header", footer: "Footer", form: "Form", table: "Table" }[t] || t;
      e.getAttribute("role") === "button" && (i = "Button");
      const c = (e.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map((m) => "." + m).join(""), l = (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 42);
      return { kind: i, cls: c, label: l };
    }
    function me(e) {
      var x;
      se && se !== e && tt(), u = e;
      const t = getComputedStyle(e), n = e.getBoundingClientRect(), i = (g) => Math.round(parseFloat(g) || 0), c = [t.paddingTop, t.paddingRight, t.paddingBottom, t.paddingLeft].map(i), l = [t.marginTop, t.marginRight, t.marginBottom, t.marginLeft].map(i), m = !de;
      G == null || G.classList.remove("cmp"), N == null || N.classList.remove("cmp"), J && (J.style.display = m ? "block" : "none", Object.assign(J.style, { left: n.left + "px", top: n.top + "px", width: n.width + "px", height: n.height + "px" })), G && (G.style.display = m ? "block" : "none", Object.assign(G.style, { left: n.left + "px", top: n.top + "px", width: n.width + "px", height: n.height + "px" }));
      const M = (b == null ? void 0 : b.style.display) === "none", y = Q === e ? ((x = b == null ? void 0 : b.querySelector(".scroll")) == null ? void 0 : x.scrollTop) ?? 0 : 0;
      Zn($n(e, f, { aaa: (d == null ? void 0 : d.contrastLevel) === "AAA" }), nt(e), c, l, Math.round(n.width), Math.round(n.height));
      const w = b == null ? void 0 : b.querySelector(".scroll");
      w && y && (w.scrollTop = y), Q = e, b && (b.style.display = ye ? "none" : "flex", b.style.pointerEvents = r ? "auto" : "none", b.classList.toggle("pinned", r), M && !ye && (b.classList.remove("in"), b.offsetWidth, b.classList.add("in"))), e.tagName.toLowerCase() === "img" && Xn(e), ye && mt(), It();
    }
    const Pt = (e, t, n, i) => {
      const c = (M) => M > 0 ? "var(--text)" : "var(--border)", l = (M) => M > 0 ? "on" : "off", m = `border-top-color:${c(e[0])};border-right-color:${c(e[1])};border-bottom-color:${c(e[2])};border-left-color:${c(e[3])}`;
      return `<div class="ring ${t}" style="${m}"><span class="blabel">${n}</span><span class="bn t ${l(e[0])}">${e[0]}</span><span class="bn r ${l(e[1])}">${e[1]}</span><span class="bn b ${l(e[2])}">${e[2]}</span><span class="bn l ${l(e[3])}">${e[3]}</span>` + i + "</div>";
    };
    function On() {
      xe = [];
      let e = (u == null ? void 0 : u.parentElement) || null;
      for (; e && e !== document.documentElement && xe.length < 4; ) xe.unshift(e), e = e.parentElement;
      const t = xe.map((c, l) => `<span class="crumb" data-ci="${l}">${c.tagName.toLowerCase()}</span>`);
      t.push(`<span class="crumb cur">${u == null ? void 0 : u.tagName.toLowerCase()}</span>`);
      const n = u ? u.childElementCount : 0;
      let i = t.join('<span class="sep">\u203A</span>');
      return n > 0 && (i += `<span class="sep">\u203A</span><span class="kids">${n} ${n === 1 ? "child" : "children"}</span>`), re.length && (i = '<span class="hback" data-back title="Back to previous element">\u2039 back</span>' + i), i;
    }
    function Wn() {
      return `<div class="lgtitle">Help \xB7 shortcuts</div><div class="legend">${[["Click", "pin / unpin element"], ["Shift-hold", "freeze target (precise click)"], ["\u2191 \u2193", "climb to parent / child"], ["\u2039 back", "previous element"], [`${o}-hover`, "measure gap to another"], ["C", "pick a colour (eyedropper)"], ["P", "full-page screenshot"], ["G", "toggle 8px grid"], ["S", "spacing to neighbours"], ["Esc", "stop inspecting"]].map(([t, n]) => `<div class="lgrow"><span class="lgk">${ie(t)}</span><span class="lgv">${ie(n)}</span></div>`).join("")}</div>`;
    }
    function jt() {
      if (!Y || !b) return;
      const e = b.getBoundingClientRect(), t = 304, n = 10;
      let i = e.right + n;
      i + t > innerWidth && (i = e.left - t - n), i < 8 && (i = 8);
      let c = e.top;
      const l = Y.offsetHeight || 280;
      c + l > innerHeight && (c = Math.max(8, innerHeight - l - 8)), Y.style.left = i + "px", Y.style.top = c + "px";
    }
    function qn() {
      if (Y) {
        if (oe = !oe, !te) {
          te = true;
          try {
            chrome.storage.local.set({ specter_legendSeen: true });
          } catch {
          }
        }
        oe ? (Y.innerHTML = Wn(), Y.style.display = "block", jt()) : Y.style.display = "none", u && me(u);
      }
    }
    function _n() {
      Te = !Te, p || _e(), Te ? (!Me && (p != null && p.shadowRoot) && (Me = document.createElement("div"), Me.className = "gridl", p.shadowRoot.prepend(Me)), Me && (Me.style.display = "block")) : Me && (Me.style.display = "none");
    }
    function Gn() {
      ye = !ye, p || _e(), !le && (p != null && p.shadowRoot) && (le = document.createElement("div"), le.style.cssText = "position:fixed;inset:0;pointer-events:none", p.shadowRoot.appendChild(le)), ye ? (mt(), b && (b.style.display = "none")) : (le && (le.innerHTML = ""), u && me(u));
    }
    function mt() {
      if (!le) return;
      if (!ye || !u) {
        le.innerHTML = "";
        return;
      }
      const e = u.getBoundingClientRect();
      if (e.width < 1 || e.height < 1) {
        le.innerHTML = "";
        return;
      }
      const t = e.left + e.width / 2, n = e.top + e.height / 2, i = (E, j, B, P) => `<div class="gapline" style="left:${E - 0.5}px;top:${Math.min(j, B)}px;width:1px;height:${Math.abs(B - j)}px"></div><div class="gaplabel" style="left:${E}px;top:${(j + B) / 2}px">${Math.round(P)}</div>`, c = (E, j, B, P) => `<div class="gapline" style="left:${Math.min(E, j)}px;top:${B - 0.5}px;height:1px;width:${Math.abs(j - E)}px"></div><div class="gaplabel" style="left:${(E + j) / 2}px;top:${B}px">${Math.round(P)}</div>`, l = (E) => E.left < e.right - 1 && E.right > e.left + 1, m = (E) => E.top < e.bottom - 1 && E.bottom > e.top + 1;
      let M = null, y = null, w = null, x = null, g = 0, v = 0, C = 0, F = 0;
      const h = document.querySelectorAll("body *"), z = Math.min(h.length, 4e3);
      for (let E = 0; E < z; E++) {
        const j = h[E];
        if (j === u || j === p || u.contains(j) || j.contains(u)) continue;
        const B = j.getBoundingClientRect();
        if (!(B.width < 1 || B.height < 1)) {
          if (B.bottom <= e.top + 1 && l(B)) {
            const P = e.top - B.bottom;
            (M == null || P < M) && (M = P, g = B.bottom);
          }
          if (B.top >= e.bottom - 1 && l(B)) {
            const P = B.top - e.bottom;
            (y == null || P < y) && (y = P, v = B.top);
          }
          if (B.right <= e.left + 1 && m(B)) {
            const P = e.left - B.right;
            (w == null || P < w) && (w = P, C = B.right);
          }
          if (B.left >= e.right - 1 && m(B)) {
            const P = B.left - e.right;
            (x == null || P < x) && (x = P, F = B.left);
          }
        }
      }
      let q = "";
      M != null && M >= 1 && (q += i(t, g, e.top, M)), y != null && y >= 1 && (q += i(t, e.bottom, v, y)), w != null && w >= 1 && (q += c(C, e.left, n, w)), x != null && x >= 1 && (q += c(e.right, F, n, x)), le.innerHTML = q || `<div class="gaplabel" style="left:${Math.min(Math.max(40, t), innerWidth - 40)}px;top:${Math.max(10, e.top - 14)}px">no adjacent elements</div>`;
    }
    function Dn() {
      p != null && p.shadowRoot && (ce || (ce = document.createElement("div"), ce.style.cssText = "position:fixed;inset:0;pointer-events:none", p.shadowRoot.insertBefore(ce, b)));
    }
    function It() {
      if (Dn(), !ce) return;
      if (!u || !Le) {
        ce.innerHTML = "";
        return;
      }
      const e = zt(u);
      if (!e) {
        ce.innerHTML = "";
        return;
      }
      const t = getComputedStyle(e), n = Math.round(parseFloat(t.columnGap) || 0), i = Math.round(parseFloat(t.rowGap) || 0);
      if (!n && !i) {
        ce.innerHTML = "";
        return;
      }
      const c = Array.from(e.children).filter((w) => {
        if (!De(w)) return false;
        const x = getComputedStyle(w).position;
        return x !== "absolute" && x !== "fixed";
      }).slice(0, 120).map((w) => w.getBoundingClientRect()).filter((w) => w.width > 0 && w.height > 0);
      if (c.length < 2) {
        ce.innerHTML = "";
        return;
      }
      const l = Math.max(n, i) * 3 + 12, m = (w, x, g, v, C) => `<div class="gapfill" style="left:${w}px;top:${x}px;width:${Math.max(g, 0.5)}px;height:${Math.max(v, 0.5)}px"></div><div class="gaplabel" style="left:${w + g / 2}px;top:${x + v / 2}px">${Math.round(C)}</div>`, M = [];
      for (const w of [...c].sort((x, g) => x.top - g.top || x.left - g.left)) {
        const x = M.find((g) => w.top < g[0].bottom - 2 && w.bottom > g[0].top + 2);
        x ? x.push(w) : M.push([w]);
      }
      let y = "";
      if (n) for (const w of M) {
        w.sort((x, g) => x.left - g.left);
        for (let x = 0; x < w.length - 1; x++) {
          const g = w[x], v = w[x + 1], C = v.left - g.right;
          if (C < 0.5 || C > l) continue;
          const F = Math.max(g.top, v.top), h = Math.min(g.bottom, v.bottom) - F;
          h > 1 && (y += m(g.right, F, C, h, C));
        }
      }
      if (i && M.length > 1) {
        const w = M.map((x) => ({ top: Math.min(...x.map((g) => g.top)), bottom: Math.max(...x.map((g) => g.bottom)), left: Math.min(...x.map((g) => g.left)), right: Math.max(...x.map((g) => g.right)) })).sort((x, g) => x.top - g.top);
        for (let x = 0; x < w.length - 1; x++) {
          const g = w[x], v = w[x + 1], C = v.top - g.bottom;
          if (C < 0.5 || C > l) continue;
          const F = Math.max(g.left, v.left), h = Math.min(g.right, v.right) - F;
          h > 1 && (y += m(F, g.bottom, h, C, C));
        }
      }
      ce.innerHTML = y;
    }
    const Ge = /* @__PURE__ */ new Map(), Kn = lucideMarkup('copy',15), ot = (e) => `<div class="sws">${e.map((t) => `<span class="sw2" data-val="${t}" data-tip="${t}" style="background:${t}"></span>`).join("")}</div><button class="palcopy" data-palcopy="${e.join(" ")}" data-tip="Copy all">${Kn}</button>`;
    function Un(e) {
      const t = e.tagName.toLowerCase() === "svg" ? e : e.closest("svg") || e, n = /* @__PURE__ */ new Set(), i = [t, ...Array.from(t.querySelectorAll("*"))];
      for (const c of i) {
        const l = getComputedStyle(c);
        for (const m of [l.fill, l.stroke]) m && m !== "none" && !/rgba?\(0,\s*0,\s*0,\s*0\)|transparent/.test(m) && n.add(Se(m));
        if (n.size >= 8) break;
      }
      return Array.from(n).slice(0, 8);
    }
    function Yn() {
      if (!u) return "";
      if (u instanceof SVGElement) {
        const c = Un(u);
        return c.length ? `<div class="palette"><span class="plbl">Colours</span>${ot(c)}</div>` : "";
      }
      if (u.tagName.toLowerCase() !== "img") return "";
      const e = u, t = e.currentSrc || e.src, n = Jn(e);
      if (n && n.length) return `<div class="palette"><span class="plbl">Colours</span>${ot(n)}</div>`;
      const i = Ge.get(t);
      return i && i.length ? `<div class="palette"><span class="plbl">Colours</span>${ot(i)}</div>` : i === null ? `<div class="palette"><span class="plbl">Colours</span><span class="hint">can't read this image</span></div>` : '<div class="palette" data-imgpal="1"><span class="plbl">Colours</span><span class="hint">reading colours\u2026</span></div>';
    }
    const ht = /* @__PURE__ */ new Map();
    function Xn(e) {
      const t = e.currentSrc || e.src;
      if (Ge.has(t)) {
        Nt(e, t);
        return;
      }
      s() && chrome.runtime.sendMessage({ type: "imgInfo", url: t }, (n) => {
        if (chrome.runtime.lastError || !n) {
          Ge.set(t, null), ht.set(t, null);
          return;
        }
        Ge.set(t, n.palette && n.palette.length ? n.palette : null), ht.set(t, n.fmt), Nt(e, t);
      });
    }
    function Nt(e, t) {
      var m;
      if (!b || u !== e) return;
      const n = Ge.get(t), i = b.querySelector(".palette[data-imgpal]");
      i && (i.removeAttribute("data-imgpal"), i.innerHTML = n && n.length ? `<span class="plbl">Colours</span>${ot(n)}` : `<span class="plbl">Colours</span><span class="hint">can't read this image</span>`);
      const c = ht.get(t), l = b.querySelector('.row[data-row="Format"] .val');
      c && l && (l.textContent = c, (m = l.closest(".row")) == null || m.setAttribute("data-val", c));
      if(c==='SVG'){const copy=b.querySelector('[data-cp="png"]');if(copy)copy.outerHTML=Ae('svgcopy',he.code,'Copy SVG markup');}
    }
    const he = Object.fromEntries(Object.entries({code:'code',braces:'braces',tw:'wind',diff:'columns-2'}).map(([key,name])=>[key,lucideMarkup(name)]));
    const Ae = (e,t,n) => `<button type="button" class="cpy" data-cp="${e}" data-tip="${n}" aria-label="${n}">${t}</button>`;
    function Vn(e) {
      const source=u?.currentSrc||u?.src||'',svgImage=ht.get(source)==='SVG'||/\.svg(?:[?#]|$)|^data:image\/svg\+xml/i.test(source);
      return e === "img" ? Ae("dl", lucideMarkup("download"), "Save original \xB7 full res") + Ae("webp", lucideMarkup("file-image") + '<span class="format-label">WebP</span>', "Save as WebP \xB7 full size") + (svgImage?Ae("svgcopy",he.code,"Copy SVG markup"):Ae("png",lucideMarkup("copy"),"Copy image")) + Ae("shot", lucideMarkup("camera"), "Screenshot \xB7 full element") : e === "svg" ? Ae("svgdl", lucideMarkup("download"), "Save SVG file") + Ae("svgcopy", he.code, "Copy SVG markup") + Ae("shot", lucideMarkup("camera"), "Screenshot \xB7 full element") : Ae("shot", lucideMarkup("camera"), "Screenshot \xB7 full element") + Ae("css", he.code, "Copy CSS") + Ae("tok", he.braces, "Copy matching tokens (JSON)") + Ae("tw", he.tw, "Copy Tailwind") + (r ? Ae("cmp", he.diff, "Compare to\u2026") : "");
    }
    function Zn(e, t, n, i, c, l) {
      if (!b) return;
      const m = lucideMarkup('copy',16,'cpic'), M = (_) => {
        const V = String(_.value).split(" \u2192 "), I = V[0], Z = V.length > 1 ? `<span class="sug" title="Closest match on your design system \u2014 use this instead">\u2192 ${ie(V.slice(1).join(" \u2192 "))}</span>` : "", ue = I.match(/#[0-9a-fA-F]{6}\b/), $e = ue ? `<span class="cdot" style="background:${ue[0]}"></span>` : "";
        return `<div class="row" data-row="${ie(_.label)}" data-val="${ie(I)}"><span class="lbl">${_.label}</span><span class="val v-${_.status}">${$e}${ie(I)}${Z}</span>${m}</div>`;
      }, y = ["display", "flex-direction", "flex-wrap", "grid-auto-flow", "grid-template-columns", "gap", "justify-content", "align-items", "In layout", "Parent gap", "align-self"], w = [["Type", ["Font size", "Weight", "Line height", "Font family", "Letter sp.", "Transform"]], ["Colour", ["Text colour", "Background", "Contrast"]], ["Border", ["Border", "Border top", "Border right", "Border bottom", "Border left", "Shadow", "Outline", "::before line", "::after line"]], ["Shape", ["Radius"]], ["Image", ["Format", "Natural", "Displayed", "Scaling", "Source"]], ["Accessibility", ["Tap target", "A11y name", "Alt text"]], ["DOM", ["Component", "Selector", "XPath"]]], x = [...w.flatMap((_) => _[1]), ...y];
      let g = "";
      for (const [_, V] of w) {
        const I = e.checks.filter(($e) => V.includes($e.label));
        if (!I.length) continue;
        const Z = we.has(_);
        g += `<div class="sec" data-sec="${_}">${_}${lucideMarkup('chevron-down',16,`chev${Z ? ' c' : ''}`)}</div>` + (Z ? "" : I.map(M).join(""));
      }
      const v = e.checks.filter((_) => !x.includes(_.label));
      v.length && (g += v.map(M).join(""));
      const C = e.tokenTotal > 0 ? e.tokenOn === e.tokenTotal ? `<span class="tok good">${lucideMarkup('check',12)} on system</span>` : `<span class="tok bad">${e.tokenTotal - e.tokenOn} off-token</span>` : "", F = lucideMarkup('info',15), z = `<span class="bmbadge ${/flex|grid/.test(e.display) ? "fg" : ""}">${ie(/grid/.test(e.display) ? "grid" : /flex/.test(e.display) ? "flex" : e.display)}</span>`, q = { row: lucideMarkup("arrow-right",15), "row-reverse": lucideMarkup("arrow-left",15), column: lucideMarkup("arrow-down",15), "column-reverse": lucideMarkup("arrow-up",15), grid: lucideMarkup("grid-2x2",15) }, E = e.flow ? `<span class="flowg" data-tip="Flow direction of this container's children">${q[e.flow] || ""}</span>` : "", j = e.checks.filter((_) => y.includes(_.label)), ae = e.hasGap ? `<span class="gtog ${Le ? "on" : ""}" data-gaps data-tip="${Le ? "Hide" : "Show"} gap regions on the page">${lucideMarkup(Le?'eye':'eye-off',14)}Gaps</span>` : "", ke = j.length ? `<div class="zlbl lz">Layout${ae}</div><div class="lzone">${j.map(M).join("")}</div>` : "";
      b.innerHTML = `
        <div class="fhead">
          <div class="hd"><span class="kind">${ie(t.kind)}</span>${t.cls ? `<span class="cls">${ie(t.cls)}</span>` : ""}${C}${r ? '<span class="pin">PINNED</span>' : ""}<span class="hhelp${oe ? " on" : ""}" data-help data-tip="Help \xB7 shortcuts">${lucideMarkup("circle-help",14)}</span><button type="button" class="inspector-close" data-inspector-close aria-label="Close inspector" title="Stop inspecting (Escape)">${lucideMarkup("x",18)}</button></div>
          ${t.label ? `<div class="sub">\u201C${ie(t.label)}\u201D</div>` : ""}
          <div class="crumbs">${On()}</div>
        </div>
        <div class="scroll">
          ${/Firefox\//.test(navigator.userAgent) ? '<div class="states"><span class="hint">State previews are available in Chrome and Edge.</span></div>' : `<div class="states"><span class="hint" title="Preview CSS states only. Click handlers and other scripts are not triggered.">Preview</span><span class="stgroup">
            ${["hover", "focus", "active"].map((_) => `<button type="button" class="st ${de === _ ? "on" : ""}" data-st="${_}" aria-pressed="${de===_}" title="${_==='active'?'Preview pressed CSS (:hover and :active)':'Preview CSS :'+_}">${_[0].toUpperCase() + _.slice(1)}</button>`).join("")}
          </span></div>`}
          <div class="zlbl">Box model${z}</div>
          <div class="bm">${Pt(i, "mbox", "Margin", Pt(n, "pbox", "Padding", `<div class="cbox">${E}${c} \xD7 ${l}<span class="ihint" data-tip="Rendered size \u2014 the element's width \xD7 height in CSS pixels. Sides with spacing are highlighted; grey sides are zero.">${F}</span></div>`))}</div>
          ${ke}
          ${Yn()}
          ${g}
        </div>
        <div class="foot ffoot"><span class="hint">${r ? "Click page to unpin" : "Click to pin"}</span><span class="cprow">${Vn(e.tag)}</span></div>`;
    }
    const ie = (e) => e.replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]);
    function Qn(e) {
      const t = {};
      for (let l = 0; l < e.length; l += 4) {
        if (e[l + 3] < 128) continue;
        const m = e[l], M = e[l + 1], y = e[l + 2], w = m >> 4 << 8 | M >> 4 << 4 | y >> 4, g = 1 + 3 * ((Math.max(m, M, y) - Math.min(m, M, y)) / 255), v = t[w] || (t[w] = { r: 0, g: 0, b: 0, n: 0, w: 0 });
        v.r += m, v.g += M, v.b += y, v.n++, v.w += g;
      }
      const n = (l, m, M) => "#" + [l, m, M].map((y) => Math.round(y).toString(16).padStart(2, "0")).join(""), i = Object.values(t).sort((l, m) => m.w - l.w).map((l) => ({ r: l.r / l.n, g: l.g / l.n, b: l.b / l.n })), c = [];
      for (const l of i) if (!c.some((m) => Math.abs(m.r - l.r) + Math.abs(m.g - l.g) + Math.abs(m.b - l.b) < 40) && (c.push(l), c.length === 6)) break;
      return c.map((l) => n(l.r, l.g, l.b));
    }
    function Jn(e) {
      try {
        const n = document.createElement("canvas");
        n.width = 64, n.height = 64;
        const i = n.getContext("2d");
        if (!i) return null;
        i.imageSmoothingEnabled = false, i.drawImage(e, 0, 0, 64, 64);
        const c = i.getImageData(0, 0, 64, 64).data;
        return Qn(c);
      } catch {
        return null;
      }
    }
    function Be(e, t) {
      const n = document.createElement("a");
      n.href = e, n.download = t, n.click();
    }
    function no() {
      if (!A || !L || !s()) return;
      const e = A.getBoundingClientRect(), t = L.getBoundingClientRect(), n = 10, i = Math.max(0, Math.min(e.left, t.left) - n), c = Math.max(0, Math.min(e.top, t.top) - n), l = Math.min(innerWidth, Math.max(e.right, t.right) + n), m = Math.min(innerHeight, Math.max(e.bottom, t.bottom) + n), M = window.devicePixelRatio || 1;
      b && (b.style.visibility = "hidden"), requestAnimationFrame(() => requestAnimationFrame(() => {
        chrome.runtime.sendMessage({ type: "capture" }, (y) => {
          if (b && (b.style.visibility = ""), chrome.runtime.lastError || !y) return;
          const w = new Image();
          w.onload = () => {
            const x = w.width / window.innerWidth || M, g = Math.max(1, Math.round((l - i) * x)), v = Math.max(1, Math.round((m - c) * x)), C = document.createElement("canvas");
            C.width = g, C.height = v;
            const F = C.getContext("2d");
            F.imageSmoothingEnabled = true, F.imageSmoothingQuality = "high", F.drawImage(w, i * x, c * x, g, v, 0, 0, g, v), C.toBlob((h) => {
              if (!h) return;
              downloadImageBlob(h,'redline.png');C.width=C.height=0;
            }, "image/png");
          }, w.src = y;
        });
      }));
    }
    function Ht(e) {
      const t = getComputedStyle(e), n = e.getBoundingClientRect(), i = (l) => !l || /rgba?\(0,\s*0,\s*0,\s*0\)|transparent/.test(l) ? "\u2014" : Se(l), c = (l) => Math.round(parseFloat(l) || 0);
      return { size: `${Math.round(n.width)}\xD7${Math.round(n.height)}`, fs: c(t.fontSize), fw: parseInt(t.fontWeight) || 400, lh: t.lineHeight === "normal" ? "auto" : `${c(t.lineHeight)}`, color: i(t.color), bg: i(t.backgroundColor), rad: `${c(t.borderTopLeftRadius)}`, pad: [t.paddingTop, t.paddingRight, t.paddingBottom, t.paddingLeft].map(c).join("\xB7"), mar: [t.marginTop, t.marginRight, t.marginBottom, t.marginLeft].map(c).join("\xB7"), rect: n };
    }
    function oo() {
      if (!u) return;
      A = u, k = true, K = false;
      const e = b == null ? void 0 : b.querySelector(".foot .hint");
      e && (e.textContent = "\u25B6 Click any element to compare with A"), J && (J.style.outline = "");
      if(b)b.style.display='none';it('Select another element · Esc to cancel.');
    }
    function Ot() {
      K = false, k = false;
      const e = A;
      A = L = null, N && (N.style.display = "none"), e && document.contains(e) && (u = e, r = true, me(e));
    }
    function Wt(e, t) {
      if (!b) return;
      K = true, k = false, A = e, L = t;
      const n = Ht(e), i = Ht(t), c = nt(e), l = nt(t);
      J && (J.style.display = "none"), G && (G.style.display = "block", G.classList.add("cmp"), Object.assign(G.style, { left: n.rect.left + "px", top: n.rect.top + "px", width: n.rect.width + "px", height: n.rect.height + "px" })), N && (N.style.display = "block", N.classList.add("cmp"), N.style.outlineColor = "", Object.assign(N.style, { left: i.rect.left + "px", top: i.rect.top + "px", width: i.rect.width + "px", height: i.rect.height + "px" })), X && (X.style.display = "none");
      const m = i.rect.left >= n.rect.right ? Math.round(i.rect.left - n.rect.right) : n.rect.left >= i.rect.right ? Math.round(n.rect.left - i.rect.right) : 0, M = i.rect.top >= n.rect.bottom ? Math.round(i.rect.top - n.rect.bottom) : n.rect.top >= i.rect.bottom ? Math.round(n.rect.top - i.rect.bottom) : 0, y = (w, x, g) => `<div class="crow${String(x) !== String(g) ? " diff" : ""}"><span class="cl">${w}</span><span class="ca">${ie(String(x))}</span><span class="cb">${ie(String(g))}</span></div>`;
      b.innerHTML = `
        <div class="fhead">
          <div class="cmphd"><span class="cmptitle">Compare</span><button type="button" class="cmpsave" data-cmpsave aria-label="Save redline PNG" title="Save redline PNG">${lucideMarkup("download",18)}</button><button type="button" class="cmpback" data-cmpx aria-label="Close comparison" title="Close comparison">${lucideMarkup("x",18)}</button></div>
          <div class="cmpleg"><span><i style="background:var(--accent)"></i>A \xB7 ${ie(c.kind)}</span><span><i style="background:var(--warn)"></i>B \xB7 ${ie(l.kind)}</span></div>
        </div>
        <div class="scroll">
          <div class="crow"><span class="cl">Gap</span><span class="ca">\u2194 ${m}px</span><span class="cb">\u2195 ${M}px</span></div>
          ${y("Size", n.size, i.size)}
          ${y("Font", n.fs, i.fs)}
          ${y("Weight", n.fw, i.fw)}
          ${y("Line h", n.lh, i.lh)}
          ${y("Text", n.color, i.color)}
          ${y("Bg", n.bg, i.bg)}
          ${y("Radius", n.rad, i.rad)}
          ${y("Padding", n.pad, i.pad)}
          ${y("Margin", n.mar, i.mar)}
        </div>
        <div class="foot ffoot"><span class="hint">Highlighted rows differ \xB7 Esc to return</span></div>`, b.style.display = "flex", b.style.pointerEvents = "auto", b.classList.add("pinned");
    }
    function qt() {
      p || _e(), !R && (p != null && p.shadowRoot) && (R = document.createElement("div"), R.style.cssText = "position:fixed;inset:0;pointer-events:none", p.shadowRoot.appendChild(R));
    }
    const _t = (e) => {
      for (const t of Array.from(e.childNodes)) if (t.nodeType === 3 && t.textContent && t.textContent.trim()) return true;
      return false;
    };
    function bt() {
      qt();
      const cache=new Map(), norm=value=>{if(!cache.has(value))cache.set(value,opaqueColour(value));return cache.get(value);};
      const e = new Set(Object.values(f.colors).map(norm).filter(Boolean)), t = new Set(f.fontSizes), spacing=f.spacing||[], radii=f.radii||[];
      O = [];
      if (referenceStatus(f, location.href) !== "ready" || !(e.size || t.size || spacing.length || radii.length)) { if(R) R.innerHTML=""; return; }
      const n = document.querySelectorAll("body *"), i = Math.min(n.length, 2500);
      for (let c = 0; c < i && O.length < 400; c++) {
        const l = n[c];
        if (l === p) continue;
        const m = getComputedStyle(l);
        if (m.visibility === "hidden" || m.display === "none") continue;
        let M = false;
        const y = m.backgroundColor, w = y && !/rgba?\(0,\s*0,\s*0,\s*0\)|transparent/.test(y);
        if (e.size && (w && norm(y) && !e.has(norm(y)) && (M = true), !M && _t(l) && norm(m.color) && !e.has(norm(m.color)) && (M = true)), !M && t.size && _t(l) && !dt(parseFloat(m.fontSize)||0,[...t]) && (M = true), !M && spacing.length && ['paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginRight','marginBottom','marginLeft','rowGap','columnGap'].some(key=>/^\d*\.?\d+px$/.test(m[key]) && parseFloat(m[key])>0 && !dt(parseFloat(m[key]),spacing)) && (M=true), !M && radii.length && ['borderTopLeftRadius','borderTopRightRadius','borderBottomLeftRadius','borderBottomRightRadius'].some(key=>/^\d*\.?\d+px$/.test(m[key]) && parseFloat(m[key])>0 && !dt(parseFloat(m[key]),radii)) && (M=true), M) {
          const x = l.getBoundingClientRect();
          x.width > 0 && x.height > 0 && O.push(l);
        }
      }
      xt();
    }
    function xt() {
      if (!R) return;
      R.innerHTML = (O.length ? `<div class="heatchip">${O.length} element${O.length === 1 ? "" : "s"} ${O.length===1?"doesn’t":"don’t"} match your tokens</div>` : "") + O.map(() => '<div class="heat"></div>').join("");
      const e = R.querySelectorAll(".heat");
      O.forEach((t, n) => {
        const i = t.getBoundingClientRect(), c = e[n];
        c && Object.assign(c.style, { left: i.left + "px", top: i.top + "px", width: i.width + "px", height: i.height + "px" });
      });
    }
    const Gt = () => {
      D && cancelAnimationFrame(D), D = requestAnimationFrame(xt);
    }, Dt = () => {
      D && cancelAnimationFrame(D), D = requestAnimationFrame(bt);
    };
    function Kt(e) {
      e ? (qt(), bt(), window.addEventListener("scroll", Gt, true), window.addEventListener("resize", Dt, true)) : (window.removeEventListener("scroll", Gt, true), window.removeEventListener("resize", Dt, true), R && (R.innerHTML = ""), O = []);
    }
    const De=node=>{const style=getComputedStyle(node),rect=node.getBoundingClientRect();return style.visibility==='visible'&&style.display!=='none'&&rect.width>0&&rect.height>0;};
    const closeAccessibility=async()=>{ne=false;accessibilityOverlay.hide();try{const current=await hn();await chrome.storage.local.set({settings:{...current,a11y:false}});}catch{}};
    const accessibilityOverlay=createAccessibilityOverlay({getRoot:()=>{p||_e();ft();return p.shadowRoot;},onClose:closeAccessibility,onReview:async message=>{await closeAccessibility();findingOverlay.show(message);}});
    function Qt(enabled){if(window.top!==window.self)return;enabled?accessibilityOverlay.show():accessibilityOverlay.hide();}
    let vt = 0;
    const io = () => {
      if (s()) {
        if (K && A && L) {
          document.contains(A) && document.contains(L) && Wt(A, L);
          return;
        }
        u && document.contains(u) && me(u), U && xt(), ye && mt(), oe && jt();
      }
    }, rt = (e) => {
      e && e.type === "scroll" && p && e.target === p || (vt && cancelAnimationFrame(vt), vt = requestAnimationFrame(io));
    };
    function Jt(e,x,y) {return inspectTarget(e,x,y);}
    function en(e) {
      if (je || Ke) return;
      if (p && e.composedPath().includes(p)) return;
      if (!(!a || K || k || !s())) {
        if (r) {
          e.altKey && u ? so(e) : wt();
          return;
        }
        e.shiftKey && u || (be && cancelAnimationFrame(be), be = requestAnimationFrame(() => {
          const t = Jt(document.elementFromPoint(e.clientX, e.clientY),e.clientX,e.clientY);
          if (!t || t === p || t === u) {
            sn(e);
            return;
          }
          me(t), sn(e);
        }));
      }
    }
    const tn = (e) => {
      e.key === "Alt" && wt(), e.key === "Shift" && nn();
    };
    function so(e) {
      const t = Jt(document.elementFromPoint(e.clientX, e.clientY),e.clientX,e.clientY);
      if (!t || t === p || t === u || !u) {
        wt();
        return;
      }
      const n = u.getBoundingClientRect(), i = t.getBoundingClientRect();
      N && (N.style.display = "block", N.classList.remove("cmp"), N.style.outlineColor = "var(--sec)", Object.assign(N.style, { left: i.left + "px", top: i.top + "px", width: i.width + "px", height: i.height + "px" }));
      const c = i.left >= n.right ? Math.round(i.left - n.right) : n.left >= i.right ? Math.round(n.left - i.right) : 0, l = i.top >= n.bottom ? Math.round(i.top - n.bottom) : n.top >= i.bottom ? Math.round(n.top - i.bottom) : 0, m = nt(t);
      if (X) {
        X.style.display = "block", X.innerHTML = `<span class="x">\u2194 ${c}px</span>&nbsp;&nbsp;<span class="x">\u2195 ${l}px</span><div class="s2">to ${ie(m.kind)}${ie(m.cls)}</div>`;
        let M = e.clientX + 14, y = e.clientY + 14;
        M + 190 > innerWidth && (M = e.clientX - 190), y + 56 > innerHeight && (y = e.clientY - 56), X.style.left = M + "px", X.style.top = y + "px";
      }
    }
    const wt = () => {
      N && (N.style.display = "none"), X && (X.style.display = "none");
    };
    function ao() {
      if (!a || r || K || k || !u || !ee || !G) return;
      const e = u.getBoundingClientRect();
      G.classList.add("frozen"), ee.style.display = "block", ee.style.left = Math.max(2, e.left) + "px", ee.style.top = Math.max(16, e.top) + "px";
    }
    const nn = () => {
      ee && (ee.style.display = "none"), G && G.classList.remove("frozen");
    };
    function lo(e) {
      const t = getComputedStyle(e);
      return ["font-family", "font-size", "font-weight", "line-height", "letter-spacing", "text-transform", "color", "background-color", "padding", "margin", "border", "border-radius", "box-shadow"].map((i) => [i, t.getPropertyValue(i).trim()]).filter(([, i]) => i && i !== "none" && i !== "normal" && i !== "0px" && i !== "rgba(0, 0, 0, 0)").map(([i, c]) => `${i}: ${c};`).join(`
`);
    }
    function co(e) {return matchingTokens(e,f);}
    async function writeInspectorText(text){
      if(!navigator.clipboard?.writeText)throw new Error('Clipboard access is unavailable on this page.');
      await navigator.clipboard.writeText(text);
    }
    function po(e) {
      const t = getComputedStyle(e);
      const i = (h, z) => {
        if (!z || /rgba?\(0,\s*0,\s*0,\s*0\)|transparent/.test(z)) return "";
        const q = (opaqueColour(z)||z).replace(/\s+/g,'_');
        return `${h}-[${q}]`;
      }, c = (h) => Math.round(parseFloat(h) || 0), l = [], m = parseInt(t.fontWeight) || 400, M = { 100: "thin", 200: "extralight", 300: "light", 400: "normal", 500: "medium", 600: "semibold", 700: "bold", 800: "extrabold", 900: "black" };
      l.push(`text-[${c(t.fontSize)}px]`), M[m] ? l.push(`font-${M[m]}`) : l.push(`font-[${m}]`), t.lineHeight !== "normal" && l.push(`leading-[${c(t.lineHeight)}px]`);
      const y = i("text", t.color);
      y && l.push(y);
      const w = i("bg", t.backgroundColor);
      w && l.push(w);
      const x = c(t.paddingTop), g = c(t.paddingRight), v = c(t.paddingBottom), C = c(t.paddingLeft);
      (x || g || v || C) && (x === g && g === v && v === C ? l.push(`p-[${x}px]`) : (C === g && (x || v || C) && l.push(`px-[${C}px]`), x === v && (x || C || g) && l.push(`py-[${x}px]`)));
      const F = c(t.borderTopLeftRadius);
      if (F && l.push(`rounded-[${F}px]`), t.borderTopWidth && parseFloat(t.borderTopWidth) > 0) {
        l.push(`border-[${c(t.borderTopWidth)}px]`);
        const h = i("border", t.borderTopColor);
        h && l.push(h);
      }
      return t.boxShadow && t.boxShadow !== "none" && l.push(`shadow-[${t.boxShadow.replace(/\s+/g, "_")}]`), l.join(" ");
    }
    async function uo(e, t) {
      var x, g;
      if (!s()||je) return t({saved:false,error:'Another screenshot is already in progress.'});
      je=true;const controller=new AbortController();elementCaptureAbort=controller;let outputCanvas;const check=()=>{if(controller.signal.aborted)throw new Error('Capture cancelled.');};const escape=event=>{if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();controller.abort();}};document.addEventListener('keydown',escape,true);
      const n = () => new Promise((v) => {
        try {
          chrome.runtime.sendMessage({ type: "capture" }, (C) => v(chrome.runtime.lastError ? null : C));
        } catch {
          v(null);
        }
      }), i = (v) => new Promise((C, F) => {
        const h = new Image();
        h.onload = () => C(h), h.onerror = F, h.src = v;
      }), c = () => new Promise((v) => requestAnimationFrame(() => requestAnimationFrame(() => v()))), l = (v) => new Promise((C) => setTimeout(C, v)), m = window.scrollX, M = window.scrollY, y = document.documentElement, w = y.style.scrollBehavior;
      y.style.scrollBehavior = "auto", p && (p.style.visibility = "hidden");
      try {
        const v = e.getBoundingClientRect(), C = v.left + m, F = v.top + M, h = v.width, z = v.height;
        checkImageSize(h,z);
        for(let parent=e;parent;parent=parent.parentElement){const style=getComputedStyle(parent);if(style.transform!=='none'){const matrix=new DOMMatrixReadOnly(style.transform);if(!matrix.is2D||Math.abs(matrix.b)>.001||Math.abs(matrix.c)>.001)throw new Error('Rotated elements cannot be captured here. Save the original image instead.');}if(parent!==e&&/(hidden|clip|auto|scroll)/.test(style.overflowX+' '+style.overflowY)){const clip=parent.getBoundingClientRect();if(v.left<clip.left-1||v.right>clip.right+1||v.top<clip.top-1||v.bottom>clip.bottom+1)throw new Error('This element is clipped by its container. Save the original image instead.');}}
        const q = window.innerWidth, E = window.innerHeight;
        const alreadyVisible=v.left>=0&&v.top>=0&&v.right<=innerWidth&&v.bottom<=innerHeight;if(!alreadyVisible)window.scrollTo(Math.max(0, C), Math.max(0, F));await c();
        const j = await n();check();
        if (!j) throw 0;
        const P = (await i(j)).width / q || window.devicePixelRatio || 1, ae = document.createElement("canvas");
        checkImageSize(h*P,z*P);ae.width = Math.max(1, Math.round(h * P)), ae.height = Math.max(1, Math.round(z * P));outputCanvas=ae;
        const ke = ae.getContext("2d");
        ke.imageSmoothingEnabled = true, ke.imageSmoothingQuality = "high";
        let _ = j;
        for (let Z = 0; Z < z - 0.5; Z += E) for (let ue = 0; ue < h - 0.5; ue += q) {
          check();
          if(!alreadyVisible)window.scrollTo(Math.max(0, C + ue), Math.max(0, F + Z));await c();
          let $e = _;
          if ($e || (await l(360), $e = await n(), $e || (await l(650), $e = await n())), _ = null, !$e) throw new Error('A screenshot section failed. No partial image was saved.');
          check();const Ue = await i($e), at = e.getBoundingClientRect(), yt = at.left, At = at.top, lt = Math.max(0, yt), ct = Math.max(0, At), un = Math.min(q, yt + h), gn = Math.min(E, At + z);
          if(innerWidth!==q||innerHeight!==E||Math.abs(at.width-h)>1||Math.abs(at.height-z)>1||Math.abs(at.left+scrollX-C)>1||Math.abs(at.top+scrollY-F)>1)throw new Error('This element moved during capture. Try again after it settles.');
          if (un - lt < 0.5 || gn - ct < 0.5) throw new Error('The whole element cannot be brought into view. Save the original image instead.');
          const bo = lt - yt, xo = ct - At, fn = un - lt, mn = gn - ct;
          ke.drawImage(Ue, lt * P, ct * P, fn * P, mn * P, Math.round(bo * P), Math.round(xo * P), Math.round(fn * P), Math.round(mn * P));
        }
        const V = await new Promise((Z) => ae.toBlob((ue) => Z(ue), "image/png"));
        if (!V) throw 0;check();
        let copied=false;try{if(navigator.clipboard?.write&&typeof ClipboardItem!=='undefined'){await navigator.clipboard.write([new ClipboardItem({'image/png':V})]);copied=true;}}catch{}
        check();downloadImageBlob(V,'element.png');ae.width=ae.height=0;t({saved:true,copied});
      } catch(error) {
        t({saved:false,error:error.message||'Element capture failed.'});
      } finally {
        if(outputCanvas)outputCanvas.width=outputCanvas.height=0;document.removeEventListener('keydown',escape,true);elementCaptureAbort=null;je=false;
        p && (p.style.visibility = ""), window.scrollTo(m, M), y.style.scrollBehavior = w;
      }
    }
    async function on(done, mode = "auto") {
      if (!s() || je) { it("A screenshot is already in progress."); done?.(false); return; }
      cancelPicker();cancelSelection();accessibilityOverlay.hide();ne=false;await stopInspect({a11y:false});
      je = true;
      try { const result = await launchCapture({ mode, notify: it }); done?.(result); }
      finally { je = false; }
    }
    const frameCaptures = new Map();
    const findingOverlay=installFindingOverlay(() => { U=false;Kt(false);chrome.storage.local.set({settings:{...d,heatmap:false}}).catch(()=>{}); accessibilityOverlay.hide();ne=false;stopInspect({a11y:false});p || _e(); ft(); return p.shadowRoot; });
    const tokenViewer=installTokenViewer(()=>{accessibilityOverlay.hide();ne=false;stopInspect({a11y:false});},()=>d?.theme,message=>{const result=findingOverlay.show(message);if(result?.error)it(result.error);});
    registerSelectionCleanup(()=>{findingOverlay.clear();tokenViewer.clear();});
    try {
      chrome.runtime.onMessage.addListener((e, t, n) => {
        if(e?.type==='showTokenVariables'){n(tokenViewer.show(e));return;}
        if(e?.type === 'cancelScreenshot'){elementCaptureAbort?.abort();cancelCapture();n({cancelled:true});return;}
        if(e?.type === "popupOpened"){cancelPicker();n({cancelled:true});return;}
        if (e?.type === "cancelCaptureFrame") { frameCaptures.get(e.requestId)?.abort(); n({ cancelled: true }); return; }
        if (e?.type === "captureFrame") {
          if (frameCaptures.size) { n({ error: "A screenshot is already in progress in this frame." }); return; }
          const controller = new AbortController(); frameCaptures.set(e.requestId, controller); je = true;
          const escape = (event) => { if (event.key === "Escape") { event.preventDefault(); event.stopImmediatePropagation(); controller.abort(); } };
          document.addEventListener("keydown", escape, true);
          captureEmbedded({ frameCrop:e.crop,signal:controller.signal,onProgress:(text,state)=>{if(e.progressId)chrome.runtime.sendMessage({type:'updateCaptureProgress',id:e.progressId,text,...state}).catch(()=>{});} }).then((dataUrl) => n({ dataUrl })).catch((error) => n({ error: error.message })).finally(() => {
            frameCaptures.delete(e.requestId); je = false; document.removeEventListener("keydown", escape, true);
          });
          return true;
        }
        if (window.top === window.self) {
          if (e?.type === "fullPageShot") {
            n({ accepted: !je });
            on(undefined, e.mode || "auto");
            return;
          }
          (e == null ? void 0 : e.type) === "pickColor" && rn();
        }
      });
    } catch {
    }
    let Ke = false,pickerGeneration=0,disposePicker=()=>{};
    registerPickerCleanup(()=>{pickerGeneration++;disposePicker();disposePicker=()=>{};Ke=false;});
    async function rn() {
      if (!s() || Ke || window.top !== window.self) return;
      Ke = true;const generation=++pickerGeneration;
      cancelSelection();accessibilityOverlay.hide();ne=false;await stopInspect({a11y:false});
      if(generation!==pickerGeneration)return;
      const e = () => new Promise((l) => {
        try {
          chrome.runtime.sendMessage({ type: "capture" }, (m) => l(chrome.runtime.lastError ? null : m));
        } catch {
          l(null);
        }
      }), t = () => new Promise((l) => requestAnimationFrame(() => requestAnimationFrame(() => l()))), n = p == null ? void 0 : p.style.visibility;
      disposePicker=()=>{p&&(p.style.visibility=n||"");};
      p && (p.style.visibility = "hidden"), await t();
      if(generation!==pickerGeneration)return;
      const i = await e();
      if(generation!==pickerGeneration)return;
      if (!i) {
        cancelPicker();it("Couldn't read this page");
        return;
      }
      const c = new Image();
      disposePicker=()=>{c.onload=null;c.onerror=null;c.src='';p&&(p.style.visibility=n||'');};
      c.onload = () => {
        if(generation!==pickerGeneration)return;
        let pickerFrame=0,point=null,previousPalette='',paused=false,lastSample=null,samples=[],mainHex='#000000',activeSwatch=null,copiedSelection=null,copySequence=0,copyTimer=0;
        const l = c.width / window.innerWidth || window.devicePixelRatio || 1, m = document.createElement("canvas");
        m.width = c.width, m.height = c.height;
        const M = m.getContext("2d", { willReadFrequently: true });
        M.drawImage(c, 0, 0);
        const y = document.createElement("div");y.dataset.specterPicker='';y.dataset.specterUi='';
        y.style.cssText = "position:fixed;inset:0;z-index:2147483646;cursor:none;background:transparent";y.style.backgroundImage="url("+i+")";y.style.backgroundSize="100% 100%";
        const w = 132, x = 9, g = document.createElement("button");g.type="button";g.tabIndex=-1;g.setAttribute("aria-label","Copy main colour");
        g.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${w}px;border-radius:50%;overflow:hidden;pointer-events:none;z-index:2147483647;padding:0;margin:0;cursor:copy;border:3px solid #fff;box-shadow:0 6px 26px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.25);transform:translate(-50%,-50%)`;
        const v = document.createElement("canvas");
        v.width = w, v.height = w, v.style.cssText = "display:block;image-rendering:pixelated";
        const C = v.getContext("2d");
        C.imageSmoothingEnabled = false;
        const F = document.createElement("div");
        F.style.cssText = `position:absolute;left:50%;top:50%;width:${x}px;height:${x}px;transform:translate(-50%,-50%);border:1.5px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.55);pointer-events:none`, g.append(v, F);
        const h = document.createElement("div");h.setAttribute("role","status");h.setAttribute("aria-live","off");h.dataset.pickerReadout="";
        h.style.cssText = "position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;display:flex;align-items:center;gap:7px;transform:translate(-50%,0);"+tooltipStyle;
        const z = document.createElement("span");
        z.style.cssText = "width:12px;height:12px;border-radius:3px;border:1px solid rgba(255,255,255,.35)";
        const q = document.createElement("span");
        q.textContent = "#------", h.append(z, q), g.style.opacity = "0", h.style.opacity = "0", document.documentElement.append(y, g, h);
        const nearby = document.createElement("div");
        nearby.setAttribute("role", "group"); nearby.setAttribute("aria-label", "Nearby colours");const nearbyRoot=nearby.attachShadow({mode:"open"});
        nearby.style.cssText = "position:fixed;top:0;left:0;display:none;gap:8px;flex-direction:column;padding:8px;border-radius:12px;background:#17171d;border:1px solid #625b75;z-index:2147483647";
        const nearbyLabel=document.createElement("div"); nearbyLabel.textContent="Nearby";
        nearbyLabel.style.cssText="position:fixed;top:0;left:0;pointer-events:none;z-index:2147483647;white-space:nowrap;display:none;"+tooltipStyle;nearbyLabel.style.fontSize="12px";nearbyLabel.style.padding="4px 7px";
        for(const own of [y,g,h,nearby,nearbyLabel])own.dataset.specterUi="";
        document.documentElement.append(nearby,nearbyLabel);
        const toolbar=document.createElement('div');toolbar.dataset.specterUi='';toolbar.dataset.specterPickerToolbar='';
        toolbar.style.cssText='position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);padding:7px 10px;background:#17171d;color:#fff;border:1px solid #625b75;--surface2:#302d39;--accent:#a395ff;border-radius:12px;box-shadow:0 4px 24px #0003;font:14px system-ui';
        const pause=iconButton(document.createElement('button'));pause.setAttribute('aria-label','Pause colour picker');pause.style.width='auto';pause.style.padding='0 8px';pause.style.gap='7px';
        const pauseLabel=document.createElement('span');pauseLabel.textContent='Pause';pauseLabel.style.font='14px system-ui';
        const shortcut=document.createElement('kbd');shortcut.textContent='Space';shortcut.style.cssText='border:1px solid #625b75;border-radius:4px;padding:2px 5px;font:12px system-ui;color:#ddd9e8';
        pause.append(controlIcon('pause'),pauseLabel,shortcut);
        const escapeHint=document.createElement('kbd');escapeHint.textContent='Esc';escapeHint.style.cssText=shortcut.style.cssText;
        const closePicker=ghostClose(document.createElement('button'));closePicker.setAttribute('aria-label','Close colour picker');toolbar.attachShadow({mode:'open'}).append(pause,escapeHint,closePicker);
        const sampleMarker=document.createElement('div');sampleMarker.dataset.specterUi='';sampleMarker.dataset.specterSampleMarker='';sampleMarker.style.cssText='position:fixed;display:none;pointer-events:none;z-index:2147483647;width:30px;height:30px;box-sizing:border-box;transform:translate(-50%,-50%);border:2px solid #a395ff;box-shadow:0 0 0 1px #fff,0 2px 8px #0005;border-radius:50%;background-repeat:no-repeat;image-rendering:pixelated';
        const pixel=document.createElement('i');pixel.style.cssText='position:absolute;left:50%;top:50%;width:4px;height:4px;transform:translate(-50%,-50%);border:1px solid white;box-shadow:0 0 0 1px #000';sampleMarker.append(pixel);
        document.documentElement.append(toolbar,sampleMarker);
        const showSample=(colour,index)=>{if(!colour)return;sampleMarker.style.display='block';sampleMarker.style.left=(colour.x/l)+'px';sampleMarker.style.top=(colour.y/l)+'px';sampleMarker.style.backgroundImage='url('+i+')';sampleMarker.style.backgroundSize=(m.width/l*4)+'px '+(m.height/l*4)+'px';sampleMarker.style.backgroundPosition=(13-colour.x/l*4)+'px '+(13-colour.y/l*4)+'px';g.style.opacity='0';};
        const showMainSample=()=>{sampleMarker.style.display='none';g.style.opacity=lastSample?'1':'0';renderReadout();};
        function paintSwatches(){for(const button of nearbyRoot.querySelectorAll('button')){const index=Number(button.dataset.sampleIndex),copied=copiedSelection?.index===index&&copiedSelection.hex===samples[index]?.hex&&!copiedSelection.error,active=activeSwatch===index,pressed=button.dataset.pressed==='true';button.dataset.state=pressed?'pressed':copied?'copied':active?'hover':'idle';button.style.transform=pressed?'scale(.92)':active?'scale(1.1)':'scale(1)';button.style.boxShadow=active||copied?'0 0 0 1px #17171d,0 0 0 3px #b7acf8':'none';button.style.borderColor=active||copied?'#b7acf8':'#fff';if(copied){if(!button.querySelector('svg'))button.replaceChildren(controlIcon('check'));}else if(button.textContent!==String(index+1))button.textContent=String(index+1);}}
        function renderReadout(){const colour=activeSwatch===null?mainHex:samples[activeSwatch]?.hex;if(!colour)return;const copied=copiedSelection?.index===activeSwatch&&copiedSelection.hex===colour;h.setAttribute('aria-live',copied?'polite':'off');if(copied)h.dataset.pickerFeedback='';else delete h.dataset.pickerFeedback;const value=copied?(copiedSelection.error?'Could not copy':('Copied '+colour.toUpperCase())):colour.toUpperCase();if(q.textContent!==value)q.textContent=value;z.style.background=colour;h.style.opacity=lastSample?'1':'0';
          if(activeSwatch===null){h.style.transform='translate(-50%,0)';layout();}else{const button=nearbyRoot.querySelector('[data-sample-index="'+activeSwatch+'"]');if(button){h.style.transform='none';const buttonRect=button.getBoundingClientRect(),trayRect=nearby.getBoundingClientRect(),anchor={left:trayRect.left,right:trayRect.right,width:trayRect.width,top:buttonRect.top,bottom:buttonRect.bottom,height:buttonRect.height};const position=floatingHelperPosition(anchor,{width:h.offsetWidth,height:h.offsetHeight},{width:innerWidth,height:innerHeight},[nearby.getBoundingClientRect(),nearbyLabel.getBoundingClientRect(),toolbar.getBoundingClientRect(),sampleMarker.getBoundingClientRect()]);h.style.left=position.left+'px';h.style.top=position.top+'px';}}
          paintSwatches();
        }
        const layout=()=>{if(!lastSample)return;const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));const cx=clamp(lastSample.x,74,innerWidth-74),cy=clamp(lastSample.y,85,innerHeight-110);g.style.left=cx+'px';g.style.top=cy+'px';if(activeSwatch===null){h.style.left=clamp(cx,h.offsetWidth/2+8,innerWidth-h.offsetWidth/2-8)+'px';h.style.top=clamp(cy+w/2+8,8,innerHeight-h.offsetHeight-8)+'px';}const left=cx+78+46<=innerWidth-8?cx+78:cx-78-46;const top=clamp(cy-nearby.offsetHeight/2,36,innerHeight-nearby.offsetHeight-8);nearby.style.left=left+'px';nearby.style.top=top+'px';const helper=floatingHelperPosition(nearby.getBoundingClientRect(),{width:nearbyLabel.offsetWidth,height:nearbyLabel.offsetHeight},{width:innerWidth,height:innerHeight},[g.getBoundingClientRect(),h.getBoundingClientRect(),toolbar.getBoundingClientRect()]);nearbyLabel.style.left=helper.left+'px';nearbyLabel.style.top=helper.top+'px';};
        const togglePause=()=>{cancelAnimationFrame(pickerFrame);pickerFrame=0;if(!paused){if(point)B(point.x,point.y);else if(!lastSample)B(S?qe:innerWidth/2,S?$:innerHeight/2);}paused=!paused;pauseLabel.textContent=paused?'Resume':'Pause';pause.replaceChild(controlIcon(paused?'play':'pause'),pause.firstChild);pause.setAttribute('aria-label',paused?'Resume colour picker':'Pause colour picker');pause.setAttribute('aria-pressed',String(paused));activeSwatch=null;g.style.pointerEvents=paused?'auto':'none';g.tabIndex=paused?0:-1;y.style.cursor=paused?'default':'none';showMainSample();};
        let E = "#000000";
        const j = w / x * l, B = (I, Z) => {
          C.clearRect(0, 0, w, w), C.drawImage(m, I * l - j / 2, Z * l - j / 2, j, j, 0, 0, w, w);
          const ue = Math.min(Math.max(Math.round(I * l), 0), m.width - 1), $e = Math.min(Math.max(Math.round(Z * l), 0), m.height - 1), Ue = M.getImageData(ue, $e, 1, 1).data;
          E = "#" + [Ue[0], Ue[1], Ue[2]].map((at) => at.toString(16).padStart(2, "0")).join("");g.style.opacity='1';
          mainHex=E;lastSample={x:I,y:Z};
          const colours = nearbyColors(M,m.width,m.height,ue,$e,[Ue[0],Ue[1],Ue[2]]);
          samples=colours;
          const palette=colours.map(colour=>colour.hex).join(',');
          if(palette!==previousPalette){previousPalette=palette;nearbyRoot.replaceChildren();
          for (const [index,colour] of colours.entries()) {
            const swatch = document.createElement("button"); swatch.type="button";
            swatch.textContent=String(index+1);swatch.dataset.sampleIndex=index;swatch.setAttribute("aria-label","Copy nearby colour "+colour.hex.toUpperCase());
            swatch.style.cssText="all:initial;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;min-width:28px;max-width:28px;min-height:28px;max-height:28px;flex:none;padding:0;margin:0;text-align:center;text-indent:0;letter-spacing:normal;line-height:1;direction:ltr;writing-mode:horizontal-tb;appearance:none;user-select:none;transition:transform 100ms ease-out,box-shadow 100ms ease-out,border-color 100ms ease-out;border:2px solid #fff;border-radius:50%;cursor:pointer;font:600 12px/1 system-ui;color:"+((colour.rgb[0]*.299+colour.rgb[1]*.587+colour.rgb[2]*.114)>145?"#101015":"white")+";background:"+colour.hex;
            const enter=()=>{cancelAnimationFrame(pickerFrame);pickerFrame=0;point=null;activeSwatch=index;showSample(samples[index],index);renderReadout();};
            const leave=()=>{swatch.dataset.pressed='false';if(nearbyRoot.activeElement===swatch&&swatch.matches(':focus-visible'))return;if(activeSwatch===index){activeSwatch=null;showMainSample();}paintSwatches();};
            swatch.onclick=event=>{event.preventDefault();event.stopPropagation();activeSwatch=index;ae(true,index);};swatch.onmouseenter=swatch.onfocus=enter;swatch.onmouseleave=leave;swatch.onblur=()=>{if(!swatch.matches(':hover'))leave();};swatch.onpointerdown=()=>{swatch.dataset.pressed='true';paintSwatches();};swatch.onpointerup=swatch.onpointercancel=()=>{swatch.dataset.pressed='false';paintSwatches();};nearbyRoot.append(swatch);
          }}
          nearby.style.display=colours.length?"flex":"none";
          nearbyLabel.style.display=colours.length?"block":"none";
          renderReadout();
        }, P = (I) => {if(paused)return;if(activeSwatch!==null){activeSwatch=null;showMainSample();}point={x:I.clientX,y:I.clientY};if(!pickerFrame)pickerFrame=requestAnimationFrame(()=>{pickerFrame=0;if(generation===pickerGeneration)B(point.x,point.y);});};
        S && B(qe, $);
        const ae = async (I, index = activeSwatch) => {
          if(!I){cancelPicker();return;}
          const colour=index===null?mainHex:samples[index]?.hex;if(!colour)return;
          const request=++copySequence;let error=false;
          try{if(!navigator.clipboard?.writeText)throw new Error();await navigator.clipboard.writeText(colour);}catch{error=true;}
          if(generation!==pickerGeneration||request!==copySequence)return;
          clearTimeout(copyTimer);copiedSelection={index,hex:colour,error};renderReadout();
          copyTimer=setTimeout(()=>{copiedSelection=null;renderReadout();},1600);
        }, ke = (I) => {
          I.preventDefault();I.stopPropagation();if(paused)return;cancelAnimationFrame(pickerFrame);pickerFrame=0;activeSwatch=null;B(I.clientX,I.clientY);ae(true,null);
        }, _ = (I) => {
          I.preventDefault(), ae(false);
        }, V = (I) => {
          if(I.key==='Escape'){I.preventDefault();I.stopPropagation();ae(false);return;}
          if(I.code==='Space'){I.preventDefault();I.stopPropagation();if(!I.repeat)togglePause();return;}
          if(paused&&/^[0-4]$/.test(I.key)){const index=Number(I.key);if(index===0||samples[index-1]){I.preventDefault();I.stopPropagation();activeSwatch=index?index-1:null;if(index)showSample(samples[index-1],index-1);else showMainSample();renderReadout();ae(true,activeSwatch);}}
        };
        disposePicker=()=>{
          cancelAnimationFrame(pickerFrame);pickerFrame=0;clearTimeout(copyTimer);copySequence++;
          y.removeEventListener('mousemove',P);y.removeEventListener('click',ke,true);y.removeEventListener('contextmenu',_,true);document.removeEventListener('keydown',V,true);window.removeEventListener('resize',cancelPicker);
          y.remove();g.remove();h.remove();nearby.remove();nearbyLabel.remove();toolbar.remove();sampleMarker.remove();

          m.width=m.height=v.width=v.height=0;c.onload=c.onerror=null;c.src='';p&&(p.style.visibility=n||'');
        };
        window.addEventListener('resize',cancelPicker,{once:true});pause.onclick=togglePause;g.onfocus=()=>{activeSwatch=null;showMainSample();};g.onclick=event=>{event.preventDefault();event.stopPropagation();if(paused){activeSwatch=null;ae(true,null);}};
        closePicker.onclick=event=>{event.preventDefault();event.stopPropagation();ae(false);};
        y.addEventListener("mousemove", P), y.addEventListener("click", ke, true), y.addEventListener("contextmenu", _, true), y.addEventListener("wheel", (I) => I.preventDefault(), { passive: false }), y.addEventListener("touchmove", (I) => I.preventDefault(), { passive: false }), document.addEventListener("keydown", V, true);
      }, c.onerror = () => {
        if(generation===pickerGeneration){cancelPicker();it("Could not open the colour picker. Try again.");}
      }, c.src = i;
    }
    function it(e, t) {
      const n = document.createElement("div");
      if (n.style.cssText = "position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:2147483647;display:flex;align-items:center;gap:8px;background:#0a0a0c;color:#fff;font:600 13px ui-sans-serif,system-ui,sans-serif;padding:9px 14px;border-radius:10px;box-shadow:0 10px 34px rgba(0,0,0,.45);pointer-events:none", t) {
        const c = document.createElement("span");
        c.style.cssText = `width:14px;height:14px;border-radius:4px;border:1px solid rgba(255,255,255,.35);background:${t}`, n.append(c);
      }
      const i = document.createElement("span");
      i.textContent = e, n.append(i), document.documentElement.append(n), setTimeout(() => n.remove(), 1600);
    }
    function sn(e) {
      if (!b) return;
      const t = 420, n = b.offsetHeight || 340;
      if (r) return;
      const i = 56;
      let l = e.clientX > innerWidth / 2 ? e.clientX - t - i : e.clientX + i;
      l = Math.max(8, Math.min(l, innerWidth - t - 8));
      let m = e.clientY + 28;
      m + n > innerHeight && (m = Math.max(8, innerHeight - n - 8)), b.style.left = l + "px", b.style.top = m + "px";
    }
    function st(e) {
      u && u !== e && document.contains(u) && re.push(u), r = true, me(e);
    }
    function an() {
      const e = re.pop();
      e && document.contains(e) && (r = true, me(e));
    }
    function ln(e) {
      if (je || Ke) return;
      if (!a || !s()) return;
      if (e.key === "Shift") {
        ao();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        if(K||k)Ot();else stopInspect();
        return;
      }
      const t = document.activeElement;
      if (!(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable))) {
        if ((e.key === "g" || e.key === "G") && !e.metaKey && !e.ctrlKey && !e.altKey) {
          e.preventDefault(), _n();
          return;
        }
        if ((e.key === "s" || e.key === "S") && !e.metaKey && !e.ctrlKey && !e.altKey) {
          e.preventDefault(), Gn();
          return;
        }
        if ((e.key === "c" || e.key === "C") && (d == null ? void 0 : d.quickKeys) !== false && !e.metaKey && !e.ctrlKey && !e.altKey) {
          e.preventDefault(), rn();
          return;
        }
        if ((e.key === "p" || e.key === "P") && (d == null ? void 0 : d.quickKeys) !== false && !e.metaKey && !e.ctrlKey && !e.altKey) {
          e.preventDefault(), je || on();
          return;
        }
        if (!(K || k)) {
          if (e.key === "Backspace" && re.length) {
            e.preventDefault(), an();
            return;
          }
          e.key === "ArrowUp" && (u != null && u.parentElement) && u.parentElement !== document.documentElement && (e.preventDefault(), st(u.parentElement)), e.key === "ArrowDown" && (u != null && u.firstElementChild) && (e.preventDefault(), st(u.firstElementChild));
        }
      }
    }
    function cn(e) {
      if (je || Ke) return;
      if (!(!a || !s() || e.button !== 0) && !(p && e.composedPath().includes(p))) {
        if (k) {
          e.preventDefault(), e.stopPropagation();
          const t = Jt(document.elementFromPoint(e.clientX, e.clientY),e.clientX,e.clientY);
          t && t !== p && t !== A && A && Wt(A, t);
          return;
        }
        if (K) {
          e.preventDefault(), e.stopPropagation();
          return;
        }
        if (e.preventDefault(), e.stopPropagation(), nn(), !r) {
          const t = Jt(document.elementFromPoint(e.clientX, e.clientY),e.clientX,e.clientY);
          t && t !== p && (u = t);
        }
        r = !r, !r && oe && Y && (oe = false, Y.style.display = "none"), u && me(u);
      }
    }
    const dn = (e) => {
      if (je || Ke) return;
      !a || !s() || p && e.composedPath().includes(p) || (e.preventDefault(), e.stopPropagation());
    };
    async function go(e) {
      var m, M, y, w, x, g, v, C, F;
      if (!s()) return;
      const t = e.target;
      if (t.closest("[data-inspector-close]")) { stopInspect(); return; }
      if (t.closest("[data-cmpsave]")) {
        no();
        return;
      }
      if (t.closest("[data-cmpx]")) {
        Ot();
        return;
      }
      if (K) return;
      if (t.closest("[data-gaps]")) {
        Le = !Le, It(), u && me(u);
        return;
      }
      if (t.closest("[data-help]")) {
        qn();
        return;
      }
      if (t.closest("[data-back]")) {
        an();
        return;
      }
      if (t.classList.contains("crumb") && t.dataset.ci != null) {
        const h = xe[+t.dataset.ci];
        h && st(h);
        return;
      }
      if (t.classList.contains("kids") && (u != null && u.firstElementChild)) {
        st(u.firstElementChild);
        return;
      }
      if (t.classList.contains("st") && u) {
        const h = t.dataset.st;
        de === h ? tt() : Nn(u, h), r = true, me(u);
        return;
      }
      const n = t.closest(".sec");
      if (n && n.dataset.sec) {
        const h = n.dataset.sec;
        we.has(h) ? we.delete(h) : we.add(h), u && me(u);
        return;
      }
      const i = t.closest("[data-palcopy]");
      if (i) {
        const h = (i.getAttribute("data-palcopy") || "").split(" ").filter(Boolean).join(", ");
        (m = navigator.clipboard) == null || m.writeText(h).catch(() => {
        });
        const z = i.getAttribute("data-tip");
        i.classList.add("done"), z != null && i.setAttribute("data-tip", "Copied \u2713"), setTimeout(() => {
          i.classList.remove("done"), z != null && i.setAttribute("data-tip", z);
        }, 1100);
        return;
      }
      if (t.classList.contains("sw2")) {
        const h = t.getAttribute("data-val") || "";
        (M = navigator.clipboard) == null || M.writeText(h).catch(() => {
        }), t.style.outline = "2px solid var(--accent)", t.style.outlineOffset = "1px";
        const z = t.getAttribute("data-tip");
        z != null && t.setAttribute("data-tip", "Copied \u2713"), setTimeout(() => {
          t.style.outline = "", z != null && t.setAttribute("data-tip", z);
        }, 900);
        return;
      }
      const c = t.closest(".cpy");
      if (c && u) {
        const h = c.dataset.cp, z = c.getAttribute("data-tip"), q = (E, j = 1100) => {
          c.classList.add("done"), z != null && c.setAttribute("data-tip", E), setTimeout(() => {
            c.classList.remove("done"), z != null && c.setAttribute("data-tip", z);
          }, j);
        };
        if(['png','dl','webp','svgcopy','svgdl'].includes(h)){
          if(c.disabled)return;const target=u;c.disabled=true;c.setAttribute('aria-busy','true');c.removeAttribute('data-export-error');c.classList.remove('done');c.setAttribute('data-tip',h==='png'||h==='svgcopy'?'Copying…':'Preparing image…');
          try{
            if(h==='png')await copyImage(target);
            else if(h==='dl')await saveOriginalImage(target);
            else if(h==='webp')await saveWebPImage(target);
            else{const markup=await svgMarkup(target);if(h==='svgcopy'){if(!navigator.clipboard?.writeText)throw new Error('Clipboard access is unavailable on this page.');await navigator.clipboard.writeText(markup);}else downloadImageBlob(new Blob([markup],{type:'image/svg+xml'}),'image.svg');}
            const message=h==='png'?'Image copied':h==='svgcopy'?'SVG copied':'Download started';q(message,1800);if(!c.isConnected)it(message);
          }catch(error){const message=error.name==='NotAllowedError'?'Clipboard access was denied. Try again.':error.message||'Image export failed. Try again.';c.setAttribute('data-tip',message);c.setAttribute('data-export-error',message);it(message);}
          finally{c.disabled=false;c.removeAttribute('aria-busy');}
          return;
        }
        if (h === "eye") {
          const E = window.EyeDropper;
          if (typeof E != "function") {
            q("Unsupported", 1300);
            return;
          }
          new E().open().then((j) => {
            var P;
            const B = j.sRGBHex;
            (P = navigator.clipboard) == null || P.writeText(B).catch(() => {
            }), q("Copied " + B, 1600);
          }).catch(() => {
          });
          return;
        }
        if (h === "shot") {
          if(c.disabled)return;c.disabled=true;c.setAttribute('aria-busy','true');c.removeAttribute('data-export-error');c.setAttribute('data-tip','Capturing…');
          uo(u,result=>{c.disabled=false;c.removeAttribute('aria-busy');if(result.saved)q(result.copied?'Copied + saved':'Saved PNG',1800);else{c.setAttribute('data-export-error',result.error);c.setAttribute('data-tip',result.error||'Capture failed');it(result.error||'Capture failed');}});
          return;
        }
        if (h === "cmp") {
          oo(), q("Now click element B \xB7 Esc to cancel");
          return;
        }
        if(['css','tok','tw'].includes(h)){
          if(c.disabled)return;c.disabled=true;c.setAttribute('aria-busy','true');c.removeAttribute('data-export-error');c.classList.remove('done');
          try{const text=h==='css'?lo(u):h==='tok'?co(u):po(u);await writeInspectorText(text);q(h==='tok'?'Matching tokens copied':'Copied',1600);}
          catch(error){const message=error.name==='NotAllowedError'?'Clipboard access was denied. Try again.':error.message||'Could not copy. Try again.';c.setAttribute('data-tip',message);c.setAttribute('data-export-error',message);it(message);}
          finally{c.disabled=false;c.removeAttribute('aria-busy');}
        }
        return;
      }
      const l = (C = t.closest) == null ? void 0 : C.call(t, ".row");
      if (l) {
        (F = navigator.clipboard) == null || F.writeText(l.getAttribute("data-val") || "").catch(() => {
        });
        const h = l.querySelector(".val"), z = h == null ? void 0 : h.textContent;
        h && (h.textContent = "Copied \u2713", setTimeout(() => h.textContent = z || "", 900));
      }
    }
    const fo = () => {
      [J, G, N, X, ee, Y].forEach((e) => e && (e.style.display = "none")), oe = false, b && (b.style.display = "none", b.classList.remove("in"));
    };
    async function stopInspect(extra = {}) {
      // Close immediately, then notify every frame through shared settings.
      ho();
      // Reloading/updating the extension detaches scripts in already-open pages.
      // Local cleanup must still run, but their old runtime can no longer persist.
      if (!s()) return;
      try {
        const current = await hn();
        if (!s()) return;
        d = { ...current, inspectEnabled: false, ...extra };
        await chrome.storage.local.set({ settings: d });
      } catch (error) {
        if (!s() || /extension context invalidated/i.test(String(error?.message || error))) return;
        console.warn("Specter: could not persist stop", error);
      }
    }
    function mo() {
      cancelPicker();cancelSelection();
      if(a)return;
      p ? ft() : _e(), a = true, et(), b == null || b.addEventListener("click", go), document.addEventListener("mousemove", en, true), document.addEventListener("keydown", ln, true), document.addEventListener("keyup", tn, true), document.addEventListener("mousedown", cn, true), document.addEventListener("click", dn, true), window.addEventListener("scroll", rt, true), window.addEventListener("resize", rt, true);
    }
    function ho() {
      if (tt(), pe) {
        try {
          pe.disconnect();
        } catch {
        }
        pe = null;
      }
      a = false, r = false, u = null, fe = false, K = false, k = false, A = L = null, oe = false, re.length = 0, Te && Me && (Me.style.display = "none", Te = false), ye && (ye = false, le && (le.innerHTML = "")), ce && (ce.innerHTML = ""), document.removeEventListener("mousemove", en, true), document.removeEventListener("keydown", ln, true), document.removeEventListener("keyup", tn, true), document.removeEventListener("mousedown", cn, true), document.removeEventListener("click", dn, true), window.removeEventListener("scroll", rt, true), window.removeEventListener("resize", rt, true), fo();
    }
    function suspendTools(){elementCaptureAbort?.abort();cancelPicker();cancelCapture();U&&Kt(false);U=false;ne&&Qt(false);ne=false;ho();}
    document.addEventListener('keydown',event=>{
      if(event.key!=='Escape')return;
      U=false;Kt(false);cancelPicker();cancelSelection();accessibilityOverlay.hide();ne=false;
      stopInspect({heatmap:false,a11y:false});
    },true);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendTools();else pn(false);});
    let settingsRevision=0;
    async function pn(refresh = true) {
      const revision=++settingsRevision;
      if(document.hidden){suspendTools();return;}
      if(!s())return;
      const settings=await hn(),tokens=await bn();
      if(revision!==settingsRevision||document.hidden)return;
      d={...settings,heatmap:settings.heatmap&&(!settings.heatmapOrigin||settings.heatmapOrigin===location.origin)};
      f=referenceStatus(tokens,location.href)==='ready'?tokens:{...tokens,colors:{},spacing:[],fontSizes:[],radii:[]};
      if(p)ft();
      if(!!d.heatmap!==U){U=!!d.heatmap;Kt(U);}else if(U&&refresh)bt();
      if(!!d.a11y!==ne){ne=!!d.a11y;Qt(ne);}
      if(d.inspectEnabled)mo();else ho();
    }
    watchTheme(() => d?.theme, () => ft());
    chrome.storage.onChanged.addListener((e, t) => {
      t === "local" && (e.settings || e.tokens || e["specter-site-references"]) && pn(!!(e.tokens || e["specter-site-references"]));
    }), window.addEventListener("pagehide", () => {
      cancelPicker();cancelCapture(); for (const controller of frameCaptures.values()) controller.abort();
      U && Kt(false), ne && Qt(false);
    }), document.addEventListener("mousemove", (e) => {
      qe = e.clientX, $ = e.clientY, S = true;
    }, { passive: true, capture: true }), pn();
  } };
  function En(a) {
    return a && a.__esModule && Object.prototype.hasOwnProperty.call(a, "default") ? a.default : a;
  }
  var Xe = { exports: {} }, Sn = Xe.exports, Bt;
  function Tn() {
    return Bt || (Bt = 1, (function(a, r) {
      (function(s, o) {
        o(a);
      })(typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : Sn, function(s) {
        if (!(globalThis.chrome && globalThis.chrome.runtime && globalThis.chrome.runtime.id)) throw new Error("This script should only be loaded in a browser extension.");
        if (globalThis.browser && globalThis.browser.runtime && globalThis.browser.runtime.id) s.exports = globalThis.browser;
        else {
          const o = "The message port closed before a response was received.", f = (d) => {
            const p = { alarms: { clear: { minArgs: 0, maxArgs: 1 }, clearAll: { minArgs: 0, maxArgs: 0 }, get: { minArgs: 0, maxArgs: 1 }, getAll: { minArgs: 0, maxArgs: 0 } }, bookmarks: { create: { minArgs: 1, maxArgs: 1 }, get: { minArgs: 1, maxArgs: 1 }, getChildren: { minArgs: 1, maxArgs: 1 }, getRecent: { minArgs: 1, maxArgs: 1 }, getSubTree: { minArgs: 1, maxArgs: 1 }, getTree: { minArgs: 0, maxArgs: 0 }, move: { minArgs: 2, maxArgs: 2 }, remove: { minArgs: 1, maxArgs: 1 }, removeTree: { minArgs: 1, maxArgs: 1 }, search: { minArgs: 1, maxArgs: 1 }, update: { minArgs: 2, maxArgs: 2 } }, browserAction: { disable: { minArgs: 0, maxArgs: 1, fallbackToNoCallback: true }, enable: { minArgs: 0, maxArgs: 1, fallbackToNoCallback: true }, getBadgeBackgroundColor: { minArgs: 1, maxArgs: 1 }, getBadgeText: { minArgs: 1, maxArgs: 1 }, getPopup: { minArgs: 1, maxArgs: 1 }, getTitle: { minArgs: 1, maxArgs: 1 }, openPopup: { minArgs: 0, maxArgs: 0 }, setBadgeBackgroundColor: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, setBadgeText: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, setIcon: { minArgs: 1, maxArgs: 1 }, setPopup: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, setTitle: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true } }, browsingData: { remove: { minArgs: 2, maxArgs: 2 }, removeCache: { minArgs: 1, maxArgs: 1 }, removeCookies: { minArgs: 1, maxArgs: 1 }, removeDownloads: { minArgs: 1, maxArgs: 1 }, removeFormData: { minArgs: 1, maxArgs: 1 }, removeHistory: { minArgs: 1, maxArgs: 1 }, removeLocalStorage: { minArgs: 1, maxArgs: 1 }, removePasswords: { minArgs: 1, maxArgs: 1 }, removePluginData: { minArgs: 1, maxArgs: 1 }, settings: { minArgs: 0, maxArgs: 0 } }, commands: { getAll: { minArgs: 0, maxArgs: 0 } }, contextMenus: { remove: { minArgs: 1, maxArgs: 1 }, removeAll: { minArgs: 0, maxArgs: 0 }, update: { minArgs: 2, maxArgs: 2 } }, cookies: { get: { minArgs: 1, maxArgs: 1 }, getAll: { minArgs: 1, maxArgs: 1 }, getAllCookieStores: { minArgs: 0, maxArgs: 0 }, remove: { minArgs: 1, maxArgs: 1 }, set: { minArgs: 1, maxArgs: 1 } }, devtools: { inspectedWindow: { eval: { minArgs: 1, maxArgs: 2, singleCallbackArg: false } }, panels: { create: { minArgs: 3, maxArgs: 3, singleCallbackArg: true }, elements: { createSidebarPane: { minArgs: 1, maxArgs: 1 } } } }, downloads: { cancel: { minArgs: 1, maxArgs: 1 }, download: { minArgs: 1, maxArgs: 1 }, erase: { minArgs: 1, maxArgs: 1 }, getFileIcon: { minArgs: 1, maxArgs: 2 }, open: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, pause: { minArgs: 1, maxArgs: 1 }, removeFile: { minArgs: 1, maxArgs: 1 }, resume: { minArgs: 1, maxArgs: 1 }, search: { minArgs: 1, maxArgs: 1 }, show: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true } }, extension: { isAllowedFileSchemeAccess: { minArgs: 0, maxArgs: 0 }, isAllowedIncognitoAccess: { minArgs: 0, maxArgs: 0 } }, history: { addUrl: { minArgs: 1, maxArgs: 1 }, deleteAll: { minArgs: 0, maxArgs: 0 }, deleteRange: { minArgs: 1, maxArgs: 1 }, deleteUrl: { minArgs: 1, maxArgs: 1 }, getVisits: { minArgs: 1, maxArgs: 1 }, search: { minArgs: 1, maxArgs: 1 } }, i18n: { detectLanguage: { minArgs: 1, maxArgs: 1 }, getAcceptLanguages: { minArgs: 0, maxArgs: 0 } }, identity: { launchWebAuthFlow: { minArgs: 1, maxArgs: 1 } }, idle: { queryState: { minArgs: 1, maxArgs: 1 } }, management: { get: { minArgs: 1, maxArgs: 1 }, getAll: { minArgs: 0, maxArgs: 0 }, getSelf: { minArgs: 0, maxArgs: 0 }, setEnabled: { minArgs: 2, maxArgs: 2 }, uninstallSelf: { minArgs: 0, maxArgs: 1 } }, notifications: { clear: { minArgs: 1, maxArgs: 1 }, create: { minArgs: 1, maxArgs: 2 }, getAll: { minArgs: 0, maxArgs: 0 }, getPermissionLevel: { minArgs: 0, maxArgs: 0 }, update: { minArgs: 2, maxArgs: 2 } }, pageAction: { getPopup: { minArgs: 1, maxArgs: 1 }, getTitle: { minArgs: 1, maxArgs: 1 }, hide: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, setIcon: { minArgs: 1, maxArgs: 1 }, setPopup: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, setTitle: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true }, show: { minArgs: 1, maxArgs: 1, fallbackToNoCallback: true } }, permissions: { contains: { minArgs: 1, maxArgs: 1 }, getAll: { minArgs: 0, maxArgs: 0 }, remove: { minArgs: 1, maxArgs: 1 }, request: { minArgs: 1, maxArgs: 1 } }, runtime: { getBackgroundPage: { minArgs: 0, maxArgs: 0 }, getPlatformInfo: { minArgs: 0, maxArgs: 0 }, openOptionsPage: { minArgs: 0, maxArgs: 0 }, requestUpdateCheck: { minArgs: 0, maxArgs: 0 }, sendMessage: { minArgs: 1, maxArgs: 3 }, sendNativeMessage: { minArgs: 2, maxArgs: 2 }, setUninstallURL: { minArgs: 1, maxArgs: 1 } }, sessions: { getDevices: { minArgs: 0, maxArgs: 1 }, getRecentlyClosed: { minArgs: 0, maxArgs: 1 }, restore: { minArgs: 0, maxArgs: 1 } }, storage: { local: { clear: { minArgs: 0, maxArgs: 0 }, get: { minArgs: 0, maxArgs: 1 }, getBytesInUse: { minArgs: 0, maxArgs: 1 }, remove: { minArgs: 1, maxArgs: 1 }, set: { minArgs: 1, maxArgs: 1 } }, managed: { get: { minArgs: 0, maxArgs: 1 }, getBytesInUse: { minArgs: 0, maxArgs: 1 } }, sync: { clear: { minArgs: 0, maxArgs: 0 }, get: { minArgs: 0, maxArgs: 1 }, getBytesInUse: { minArgs: 0, maxArgs: 1 }, remove: { minArgs: 1, maxArgs: 1 }, set: { minArgs: 1, maxArgs: 1 } } }, tabs: { captureVisibleTab: { minArgs: 0, maxArgs: 2 }, create: { minArgs: 1, maxArgs: 1 }, detectLanguage: { minArgs: 0, maxArgs: 1 }, discard: { minArgs: 0, maxArgs: 1 }, duplicate: { minArgs: 1, maxArgs: 1 }, executeScript: { minArgs: 1, maxArgs: 2 }, get: { minArgs: 1, maxArgs: 1 }, getCurrent: { minArgs: 0, maxArgs: 0 }, getZoom: { minArgs: 0, maxArgs: 1 }, getZoomSettings: { minArgs: 0, maxArgs: 1 }, goBack: { minArgs: 0, maxArgs: 1 }, goForward: { minArgs: 0, maxArgs: 1 }, highlight: { minArgs: 1, maxArgs: 1 }, insertCSS: { minArgs: 1, maxArgs: 2 }, move: { minArgs: 2, maxArgs: 2 }, query: { minArgs: 1, maxArgs: 1 }, reload: { minArgs: 0, maxArgs: 2 }, remove: { minArgs: 1, maxArgs: 1 }, removeCSS: { minArgs: 1, maxArgs: 2 }, sendMessage: { minArgs: 2, maxArgs: 3 }, setZoom: { minArgs: 1, maxArgs: 2 }, setZoomSettings: { minArgs: 1, maxArgs: 2 }, update: { minArgs: 1, maxArgs: 2 } }, topSites: { get: { minArgs: 0, maxArgs: 0 } }, webNavigation: { getAllFrames: { minArgs: 1, maxArgs: 1 }, getFrame: { minArgs: 1, maxArgs: 1 } }, webRequest: { handlerBehaviorChanged: { minArgs: 0, maxArgs: 0 } }, windows: { create: { minArgs: 0, maxArgs: 1 }, get: { minArgs: 1, maxArgs: 2 }, getAll: { minArgs: 0, maxArgs: 1 }, getCurrent: { minArgs: 0, maxArgs: 1 }, getLastFocused: { minArgs: 0, maxArgs: 1 }, remove: { minArgs: 1, maxArgs: 1 }, update: { minArgs: 2, maxArgs: 2 } } };
            if (Object.keys(p).length === 0) throw new Error("api-metadata.json has not been included in browser-polyfill");
            class b extends WeakMap {
              constructor(A, L = void 0) {
                super(L), this.createItem = A;
              }
              get(A) {
                return this.has(A) || this.set(A, this.createItem(A)), super.get(A);
              }
            }
            const G = (k) => k && typeof k == "object" && typeof k.then == "function", J = (k, A) => (...L) => {
              d.runtime.lastError ? k.reject(new Error(d.runtime.lastError.message)) : A.singleCallbackArg || L.length <= 1 && A.singleCallbackArg !== false ? k.resolve(L[0]) : k.resolve(L);
            }, N = (k) => k == 1 ? "argument" : "arguments", X = (k, A) => function(R, ...O) {
              if (O.length < A.minArgs) throw new Error(`Expected at least ${A.minArgs} ${N(A.minArgs)} for ${k}(), got ${O.length}`);
              if (O.length > A.maxArgs) throw new Error(`Expected at most ${A.maxArgs} ${N(A.maxArgs)} for ${k}(), got ${O.length}`);
              return new Promise((D, U) => {
                if (A.fallbackToNoCallback) try {
                  R[k](...O, J({ resolve: D, reject: U }, A));
                } catch (T) {
                  console.warn(`${k} API method doesn't seem to support the callback parameter, falling back to call it without a callback: `, T), R[k](...O), A.fallbackToNoCallback = false, A.noCallback = true, D();
                }
                else A.noCallback ? (R[k](...O), D()) : R[k](...O, J({ resolve: D, reject: U }, A));
              });
            }, ee = (k, A, L) => new Proxy(A, { apply(R, O, D) {
              return L.call(O, k, ...D);
            } });
            let Y = Function.call.bind(Object.prototype.hasOwnProperty);
            const u = (k, A = {}, L = {}) => {
              let R = /* @__PURE__ */ Object.create(null), O = { has(U, T) {
                return T in k || T in R;
              }, get(U, T, H) {
                if (T in R) return R[T];
                if (!(T in k)) return;
                let W = k[T];
                if (typeof W == "function") if (typeof A[T] == "function") W = ee(k, k[T], A[T]);
                else if (Y(L, T)) {
                  let ne = X(T, L[T]);
                  W = ee(k, k[T], ne);
                } else W = W.bind(k);
                else if (typeof W == "object" && W !== null && (Y(A, T) || Y(L, T))) W = u(W, A[T], L[T]);
                else if (Y(L, "*")) W = u(W, A[T], L["*"]);
                else return Object.defineProperty(R, T, { configurable: true, enumerable: true, get() {
                  return k[T];
                }, set(ne) {
                  k[T] = ne;
                } }), W;
                return R[T] = W, W;
              }, set(U, T, H, W) {
                return T in R ? R[T] = H : k[T] = H, true;
              }, defineProperty(U, T, H) {
                return Reflect.defineProperty(R, T, H);
              }, deleteProperty(U, T) {
                return Reflect.deleteProperty(R, T);
              } }, D = Object.create(k);
              return new Proxy(D, O);
            }, be = (k) => ({ addListener(A, L, ...R) {
              A.addListener(k.get(L), ...R);
            }, hasListener(A, L) {
              return A.hasListener(k.get(L));
            }, removeListener(A, L) {
              A.removeListener(k.get(L));
            } }), xe = new b((k) => typeof k != "function" ? k : function(L) {
              const R = u(L, {}, { getContent: { minArgs: 0, maxArgs: 0 } });
              k(R);
            }), fe = new b((k) => typeof k != "function" ? k : function(L, R, O) {
              let D = false, U, T = new Promise((oe) => {
                U = function(te) {
                  D = true, oe(te);
                };
              }), H;
              try {
                H = k(L, R, U);
              } catch (oe) {
                H = Promise.reject(oe);
              }
              const W = H !== true && G(H);
              if (H !== true && !W && !D) return false;
              const ne = (oe) => {
                oe.then((te) => {
                  O(te);
                }, (te) => {
                  let re;
                  te && (te instanceof Error || typeof te.message == "string") ? re = te.message : re = "An unexpected error occurred", O({ __mozWebExtensionPolyfillReject__: true, message: re });
                }).catch((te) => {
                  console.error("Failed to send onMessage rejected reply", te);
                });
              };
              return ne(W ? H : T), true;
            }), ve = ({ reject: k, resolve: A }, L) => {
              d.runtime.lastError ? d.runtime.lastError.message === o ? A() : k(new Error(d.runtime.lastError.message)) : L && L.__mozWebExtensionPolyfillReject__ ? k(new Error(L.message)) : A(L);
            }, Ee = (k, A, L, ...R) => {
              if (R.length < A.minArgs) throw new Error(`Expected at least ${A.minArgs} ${N(A.minArgs)} for ${k}(), got ${R.length}`);
              if (R.length > A.maxArgs) throw new Error(`Expected at most ${A.maxArgs} ${N(A.maxArgs)} for ${k}(), got ${R.length}`);
              return new Promise((O, D) => {
                const U = ve.bind(null, { resolve: O, reject: D });
                R.push(U), L.sendMessage(...R);
              });
            }, we = { devtools: { network: { onRequestFinished: be(xe) } }, runtime: { onMessage: be(fe), onMessageExternal: be(fe), sendMessage: Ee.bind(null, "sendMessage", { minArgs: 1, maxArgs: 3 }) }, tabs: { sendMessage: Ee.bind(null, "sendMessage", { minArgs: 2, maxArgs: 3 }) } }, K = { clear: { minArgs: 1, maxArgs: 1 }, get: { minArgs: 1, maxArgs: 1 }, set: { minArgs: 1, maxArgs: 1 } };
            return p.privacy = { network: { "*": K }, services: { "*": K }, websites: { "*": K } }, u(d, we, p);
          };
          s.exports = f(chrome);
        }
      });
    })(Xe)), Xe.exports;
  }
  var Ln = Tn();
  const Ve = En(Ln);
  function Ze(a, ...r) {
  }
  const zn = { debug: (...a) => Ze(console.debug, ...a), log: (...a) => Ze(console.log, ...a), warn: (...a) => Ze(console.warn, ...a), error: (...a) => Ze(console.error, ...a) }, Je = class Je2 extends Event {
    constructor(r, s) {
      super(Je2.EVENT_NAME, {}), this.newUrl = r, this.oldUrl = s;
    }
  };
  Re(Je, "EVENT_NAME", ut("wxt:locationchange"));
  let pt = Je;
  function ut(a) {
    var r;
    return `${(r = Ve == null ? void 0 : Ve.runtime) == null ? void 0 : r.id}:content:${a}`;
  }
  function Bn(a) {
    let r, s;
    return { run() {
      r == null && (s = new URL(location.href), r = a.setInterval(() => {
        let o = new URL(location.href);
        o.href !== s.href && (window.dispatchEvent(new pt(o, s)), s = o);
      }, 1e3));
    } };
  }
  const We = class We2 {
    constructor(r, s) {
      Re(this, "isTopFrame", window.self === window.top);
      Re(this, "abortController");
      Re(this, "locationWatcher", Bn(this));
      Re(this, "receivedMessageIds", /* @__PURE__ */ new Set());
      this.contentScriptName = r, this.options = s, this.abortController = new AbortController(), this.isTopFrame ? (this.listenForNewerScripts({ ignoreFirstEvent: true }), this.stopOldScripts()) : this.listenForNewerScripts();
    }
    get signal() {
      return this.abortController.signal;
    }
    abort(r) {
      return this.abortController.abort(r);
    }
    get isInvalid() {
      return Ve.runtime.id == null && this.notifyInvalidated(), this.signal.aborted;
    }
    get isValid() {
      return !this.isInvalid;
    }
    onInvalidated(r) {
      return this.signal.addEventListener("abort", r), () => this.signal.removeEventListener("abort", r);
    }
    block() {
      return new Promise(() => {
      });
    }
    setInterval(r, s) {
      const o = setInterval(() => {
        this.isValid && r();
      }, s);
      return this.onInvalidated(() => clearInterval(o)), o;
    }
    setTimeout(r, s) {
      const o = setTimeout(() => {
        this.isValid && r();
      }, s);
      return this.onInvalidated(() => clearTimeout(o)), o;
    }
    requestAnimationFrame(r) {
      const s = requestAnimationFrame((...o) => {
        this.isValid && r(...o);
      });
      return this.onInvalidated(() => cancelAnimationFrame(s)), s;
    }
    requestIdleCallback(r, s) {
      const o = requestIdleCallback((...f) => {
        this.signal.aborted || r(...f);
      }, s);
      return this.onInvalidated(() => cancelIdleCallback(o)), o;
    }
    addEventListener(r, s, o, f) {
      var d;
      s === "wxt:locationchange" && this.isValid && this.locationWatcher.run(), (d = r.addEventListener) == null || d.call(r, s.startsWith("wxt:") ? ut(s) : s, o, { ...f, signal: this.signal });
    }
    notifyInvalidated() {
      this.abort("Content script context invalidated"), zn.debug(`Content script "${this.contentScriptName}" context invalidated`);
    }
    stopOldScripts() {
      window.postMessage({ type: We2.SCRIPT_STARTED_MESSAGE_TYPE, contentScriptName: this.contentScriptName, messageId: Math.random().toString(36).slice(2) }, "*");
    }
    verifyScriptStartedEvent(r) {
      var d, p, b;
      const s = ((d = r.data) == null ? void 0 : d.type) === We2.SCRIPT_STARTED_MESSAGE_TYPE, o = ((p = r.data) == null ? void 0 : p.contentScriptName) === this.contentScriptName, f = !this.receivedMessageIds.has((b = r.data) == null ? void 0 : b.messageId);
      return s && o && f;
    }
    listenForNewerScripts(r) {
      let s = true;
      const o = (f) => {
        if (this.verifyScriptStartedEvent(f)) {
          this.receivedMessageIds.add(f.data.messageId);
          const d = s;
          if (s = false, d && (r != null && r.ignoreFirstEvent)) return;
          this.notifyInvalidated();
        }
      };
      addEventListener("message", o), this.onInvalidated(() => removeEventListener("message", o));
    }
  };
  Re(We, "SCRIPT_STARTED_MESSAGE_TYPE", ut("wxt:content-script-started"));
  let gt = We;
  const Rn = /* @__PURE__ */ Symbol("null");
  let Fn = 0;
  class Pn extends Map {
    constructor(...r) {
      super(), this._objectHashes = /* @__PURE__ */ new WeakMap(), this._symbolHashes = /* @__PURE__ */ new Map(), this._publicKeys = /* @__PURE__ */ new Map();
      const [s] = r;
      if (s != null) {
        if (typeof s[Symbol.iterator] != "function") throw new TypeError(typeof s + " is not iterable (cannot read property Symbol(Symbol.iterator))");
        for (const [o, f] of s) this.set(o, f);
      }
    }
    _getPublicKeys(r, s = false) {
      if (!Array.isArray(r)) throw new TypeError("The keys parameter must be an array");
      const o = this._getPrivateKey(r, s);
      let f;
      return o && this._publicKeys.has(o) ? f = this._publicKeys.get(o) : s && (f = [...r], this._publicKeys.set(o, f)), { privateKey: o, publicKey: f };
    }
    _getPrivateKey(r, s = false) {
      const o = [];
      for (const f of r) {
        const d = f === null ? Rn : f;
        let p;
        if (typeof d == "object" || typeof d == "function" ? p = "_objectHashes" : typeof d == "symbol" ? p = "_symbolHashes" : p = false, !p) o.push(d);
        else if (this[p].has(d)) o.push(this[p].get(d));
        else if (s) {
          const b = `@@mkm-ref-${Fn++}@@`;
          this[p].set(d, b), o.push(b);
        } else return false;
      }
      return JSON.stringify(o);
    }
    set(r, s) {
      const { publicKey: o } = this._getPublicKeys(r, true);
      return super.set(o, s);
    }
    get(r) {
      const { publicKey: s } = this._getPublicKeys(r);
      return super.get(s);
    }
    has(r) {
      const { publicKey: s } = this._getPublicKeys(r);
      return super.has(s);
    }
    delete(r) {
      const { publicKey: s, privateKey: o } = this._getPublicKeys(r);
      return !!(s && super.delete(s) && this._publicKeys.delete(o));
    }
    clear() {
      super.clear(), this._symbolHashes.clear(), this._publicKeys.clear();
    }
    get [Symbol.toStringTag]() {
      return "ManyKeysMap";
    }
    get size() {
      return super.size;
    }
  }
  new Pn();
  function Ao() {
  }
  function Qe(a, ...r) {
  }
  const jn = { debug: (...a) => Qe(console.debug, ...a), log: (...a) => Qe(console.log, ...a), warn: (...a) => Qe(console.warn, ...a), error: (...a) => Qe(console.error, ...a) };
  return (async () => {
    try {
      const { main: a, ...r } = Cn, s = new gt("content", r);
      return await a(s);
    } catch (a) {
      throw jn.error('The content script "content" crashed on startup!', a), a;
    }
  })();
})();
content;
