// The inspection engine: element + tokens + settings -> Report of checks.
// Runs in the content script (has full DOM access via getComputedStyle).

import { normalizeHex } from "./store";
import type { Tokens, Report, Check } from "./types";

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}
function lum([r, g, b]: [number, number, number]): number {
  const f = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
export function contrast(fg: string, bg: string): number {
  const a = lum(rgb(fg)), b = lum(rgb(bg));
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}
function colorDist(a: string, b: string): number {
  const [r1, g1, b1] = rgb(a), [r2, g2, b2] = rgb(b);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

// nearest token color name + its hex
function nearestColor(hex: string, colors: Record<string, string>) {
  let best: { name: string; d: number; hex: string } | null = null;
  for (const name in colors) {
    const d = colorDist(hex, colors[name]);
    if (!best || d < best.d) best = { name, d, hex: colors[name] };
  }
  return best;
}
function px(v: string): number { return parseFloat(v) || 0; }
function inScale(n: number, scale: number[]): boolean { return scale.length === 0 || scale.includes(Math.round(n)); }
function nearestNum(n: number, scale: number[]): number | null {
  if (!scale.length) return null;
  return scale.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
}
function clean(name: string): string { return name.replace(/^--/, ""); }

// Short, copy-paste-able CSS selector path (id wins; else tag + nth-of-type).
function cssPath(el: Element): string {
  const parts: string[] = [];
  let node: Element | null = el;
  let depth = 0;
  while (node && node.nodeType === 1 && depth < 5) {
    if ((node as HTMLElement).id) { parts.unshift("#" + (node as HTMLElement).id); break; }
    const tag = node.tagName.toLowerCase();
    const p: Element | null = node.parentElement;
    let seg = tag;
    if (p) { const sib = Array.from(p.children).filter((c) => c.tagName === node!.tagName); if (sib.length > 1) seg += `:nth-of-type(${sib.indexOf(node) + 1})`; }
    parts.unshift(seg);
    node = p; depth++;
  }
  return parts.join(" > ");
}
function xPath(el: Element): string {
  if ((el as HTMLElement).id) return `//*[@id="${(el as HTMLElement).id}"]`;
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node.nodeType === 1 && node !== document.body) {
    const p: Element | null = node.parentElement;
    const idx = p ? Array.from(p.children).filter((c) => c.tagName === node!.tagName).indexOf(node) + 1 : 1;
    parts.unshift(`${node.tagName.toLowerCase()}[${idx}]`);
    node = p;
  }
  return "/html/body/" + parts.join("/");
}
// Detect the nearest React component name by walking the fiber tree.
function reactName(el: Element): string | null {
  const key = Object.keys(el).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
  if (!key) return null;
  let fiber: any = (el as any)[key];
  let hops = 0;
  while (fiber && hops < 30) {
    const t = fiber.type;
    if (t && typeof t !== "string") { const n = t.displayName || t.name; if (n && /^[A-Z]/.test(n) && n !== "Object") return n; }
    fiber = fiber.return; hops++;
  }
  return null;
}

// Parse any computed colour to {r,g,b,a}. Returns null for fully transparent.
function parseRGBA(s: string): { r: number; g: number; b: number; a: number } | null {
  if (!s || /^transparent$/i.test(s)) return null;
  const m = s.match(/rgba?\(([^)]+)\)/i);
  if (!m) return null;
  const p = m[1].split(",").map((x) => parseFloat(x.trim()));
  const a = p[3] == null ? 1 : p[3];
  if (a === 0) return null;
  return { r: p[0], g: p[1], b: p[2], a };
}
function over(fg: { r: number; g: number; b: number; a: number }, bg: { r: number; g: number; b: number }) {
  return { r: fg.a * fg.r + (1 - fg.a) * bg.r, g: fg.a * fg.g + (1 - fg.a) * bg.g, b: fg.a * fg.b + (1 - fg.a) * bg.b };
}
function toHex({ r, g, b }: { r: number; g: number; b: number }): string {
  return "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
}
// Computed colour string -> "#rrggbb" (+ " · NN%" when it carries alpha). null = transparent.
function colorToken(s: string): string | null {
  const c = parseRGBA(s);
  if (!c) return null;
  const hex = toHex(c);
  return c.a < 1 ? `${hex} · ${Math.round(c.a * 100)}%` : hex;
}

// The colour actually PAINTED where this element sits: composite the element's
// own background over each ancestor's, recursively, down to white. This is what
// a designer sees — so a transparent text node inside a blue card reports blue,
// not the page's base colour. Returns the hex + the ancestor that owns the
// nearest opaque/visible layer (null = the element itself).
function paintedBg(el: Element): { hex: string; source: Element | null } {
  const layers: { c: { r: number; g: number; b: number; a: number }; node: Element }[] = [];
  let node: Element | null = el;
  while (node) {
    const c = parseRGBA(getComputedStyle(node).backgroundColor);
    if (c) layers.push({ c, node });
    if (c && c.a >= 1) break; // first fully opaque layer blocks everything beneath
    node = node.parentElement;
  }
  let base = { r: 255, g: 255, b: 255 }; // page falls back to white
  for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i].c, base);
  return { hex: toHex(base), source: layers.length ? layers[0].node : null };
}

// Is this a flex/grid container that actually has a gap?
function isGapBox(c: CSSStyleDeclaration): boolean {
  return (c.display.includes("flex") || c.display.includes("grid")) && (parseFloat(c.rowGap) > 0 || parseFloat(c.columnGap) > 0);
}
// The element whose gaps should be painted for `el`: itself if it's a gap container,
// else the nearest flex/grid-with-gap ancestor (so hovering an ITEM still shows the
// surrounding gutters — like Chrome's flex/grid overlay). Up to 4 hops.
export function gapHost(el: Element): Element | null {
  if (isGapBox(getComputedStyle(el))) return el;
  let n = el.parentElement, hops = 0;
  while (n && hops < 4) { if (isGapBox(getComputedStyle(n))) return n; n = n.parentElement; hops++; }
  return null;
}
// Nearest flex/grid ancestor (gap or not) — for the "In layout" item context.
function layoutAncestor(el: Element): { el: Element; cs: CSSStyleDeclaration } | null {
  let n = el.parentElement, hops = 0;
  while (n && hops < 4) { const c = getComputedStyle(n); if (c.display.includes("flex") || c.display.includes("grid")) return { el: n, cs: c }; n = n.parentElement; hops++; }
  return null;
}

export function inspect(el: Element, tokens: Tokens, opts?: { aaa?: boolean }): Report {
  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  const checks: Check[] = [];
  const hasColorTokens = Object.keys(tokens.colors).length > 0;
  const tag0 = el.tagName.toLowerCase();
  // DOM identity (shown in a "DOM" section) — selector, xpath, React component.
  const domChecks: Check[] = [];
  const comp = reactName(el);
  if (comp) domChecks.push({ label: "Component", value: `<${comp}>`, status: "info" });
  domChecks.push({ label: "Selector", value: cssPath(el), status: "info" });
  domChecks.push({ label: "XPath", value: xPath(el), status: "info" });

  // --- Images: show image info, not type/contrast ---
  if (tag0 === "img") {
    const img = el as HTMLImageElement;
    const src = img.currentSrc || img.src || "";
    const ext = (src.split(/[?#]/)[0].split(".").pop() || "").toLowerCase();
    const known = ["png", "jpg", "jpeg", "webp", "gif", "svg", "avif", "bmp", "ico", "heic"];
    // Provisional from URL; the background patches this with the true MIME format.
    const fmt = known.includes(ext) ? (ext === "jpeg" ? "JPG" : ext.toUpperCase()) : "…";
    checks.push({ label: "Format", value: fmt, status: "info" });
    if (img.naturalWidth) checks.push({ label: "Natural", value: `${img.naturalWidth}×${img.naturalHeight}px`, status: "info" });
    checks.push({ label: "Displayed", value: `${Math.round(r.width)}×${Math.round(r.height)}px`, status: "info" });
    if (img.naturalWidth && r.width > img.naturalWidth * 1.1) checks.push({ label: "Scaling", value: `✗ upscaled ${Math.round((r.width / img.naturalWidth) * 100)}%`, status: "warn" });
    const radI = px(cs.borderTopLeftRadius);
    if (radI > 0) checks.push({ label: "Radius", value: `${radI}px`, status: inScale(radI, tokens.radii) ? "ok" : tokens.radii.length ? "warn" : "info" });
    checks.push({ label: "Alt text", value: img.getAttribute("alt") != null ? (img.alt ? `“${img.alt.slice(0, 28)}”` : "(empty — decorative)") : "✗ missing", status: img.getAttribute("alt") != null ? "info" : "warn" });
    checks.push({ label: "Source", value: src.split("/").pop()?.split("?")[0] || src, status: "info" });
    checks.push(...domChecks);
    return { tag: tag0, width: Math.round(r.width), height: Math.round(r.height), checks, tokenOn: 0, tokenTotal: 0, display: cs.display, flow: null, hasGap: false };
  }

  // --- Type (plain-English rows) ---
  const fs = px(cs.fontSize);
  const fsOk = inScale(fs, tokens.fontSizes);
  const fsNear = !fsOk ? nearestNum(fs, tokens.fontSizes) : null;
  checks.push({ label: "Font size", value: `${fs}px` + (fsOk && tokens.fontSizes.length ? " · on scale" : fsNear != null ? ` · off scale → ${fsNear}px` : ""), status: !tokens.fontSizes.length ? "info" : fsOk ? "ok" : "warn" });
  const WNAMES: Record<number, string> = { 100: "Thin", 200: "Extra-light", 300: "Light", 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold", 800: "Extra-bold", 900: "Black" };
  const w = parseInt(cs.fontWeight) || 400;
  checks.push({ label: "Weight", value: `${w} · ${WNAMES[w] || ""}`.trim(), status: "info" });
  checks.push({ label: "Line height", value: cs.lineHeight === "normal" ? "normal (auto)" : `${px(cs.lineHeight)}px`, status: "info" });
  checks.push({ label: "Font family", value: cs.fontFamily.split(",")[0].replace(/["']/g, ""), status: "info" });

  // --- Layout (flex / grid) — real CSS property names + values, like DevTools ---
  const disp = cs.display;
  const isFlex = disp.includes("flex"), isGrid = disp.includes("grid");
  if (isFlex || isGrid) {
    checks.push({ label: "display", value: isGrid ? (disp.includes("inline") ? "inline-grid" : "grid") : (disp.includes("inline") ? "inline-flex" : "flex"), status: "ok" });
    if (isFlex) {
      checks.push({ label: "flex-direction", value: cs.flexDirection, status: "info" });
      if (cs.flexWrap !== "nowrap") checks.push({ label: "flex-wrap", value: cs.flexWrap, status: "info" });
    }
    if (isGrid) {
      checks.push({ label: "grid-auto-flow", value: cs.gridAutoFlow, status: "info" });
      if (cs.gridTemplateColumns && cs.gridTemplateColumns !== "none") checks.push({ label: "grid-template-columns", value: `${cs.gridTemplateColumns.split(/\s+/).length} cols`, status: "info" });
    }
    const rg = px(cs.rowGap), cg = px(cs.columnGap);
    if (rg || cg) checks.push({ label: "gap", value: rg === cg ? `${rg}px` : `row ${rg}px · column ${cg}px`, status: "info" });
    checks.push({ label: "justify-content", value: cs.justifyContent, status: "info" });
    checks.push({ label: "align-items", value: cs.alignItems, status: "info" });
  }
  // Flex/grid ITEM — surface the parent's layout context (what Chrome shows when you hover an item)
  if (!(isFlex || isGrid)) {
    const anc = layoutAncestor(el);
    if (anc) {
      const a = anc.cs, ag = a.display.includes("grid");
      checks.push({ label: "In layout", value: `${ag ? "grid" : "flex"} item`, status: "ok" });
      const prg = px(a.rowGap), pcg = px(a.columnGap);
      if (prg || pcg) checks.push({ label: "Parent gap", value: prg === pcg ? `${prg}px` : `row ${prg}px · column ${pcg}px`, status: "info" });
      if (!ag && cs.alignSelf && cs.alignSelf !== "auto" && cs.alignSelf !== "normal") checks.push({ label: "align-self", value: cs.alignSelf, status: "info" });
    }
  }

  // --- Colour + contrast ---
  const fg = normalizeHex(cs.color);
  // Background = the colour actually painted here (composited through any
  // transparent ancestors), so an unstyled element reports its card's real bg.
  const own = parseRGBA(cs.backgroundColor);
  const painted = paintedBg(el);
  const bg = painted.hex;
  if (hasColorTokens) {
    const near = nearestColor(fg, tokens.colors);
    if (near && near.d === 0) checks.push({ label: "Text colour", value: `${fg} · ${clean(near.name)}`, status: "ok" });
    else checks.push({ label: "Text colour", value: near ? `${fg} · off-token → ${clean(near.name)}` : `${fg} · no tokens`, status: "warn" });
  } else {
    checks.push({ label: "Text colour", value: fg, status: "info" });
  }
  // Background: show the painted colour. If the element has no own background,
  // note that it's inherited from an ancestor so the value isn't surprising.
  const ownOpaque = own && own.a >= 1;
  const fromTag = !ownOpaque && painted.source && painted.source !== el ? ` · from <${painted.source.tagName.toLowerCase()}>` : "";
  if (own || painted.source) {
    if (hasColorTokens) {
      const nb = nearestColor(bg, tokens.colors);
      if (nb && nb.d === 0) checks.push({ label: "Background", value: `${bg} · ${clean(nb.name)}${fromTag}`, status: "ok" });
      else checks.push({ label: "Background", value: nb ? `${bg} · off-token → ${clean(nb.name)}${fromTag}` : `${bg}${fromTag}`, status: "warn" });
    } else checks.push({ label: "Background", value: `${bg}${fromTag}`, status: "info" });
  } else checks.push({ label: "Background", value: "transparent", status: "info" });

  const ratio = contrast(fg, bg);
  const large = fs >= 24 || (fs >= 18.66 && (parseInt(cs.fontWeight) || 400) >= 700);
  const aa = opts?.aaa ? (large ? 4.5 : 7) : (large ? 3 : 4.5);
  const lvl = opts?.aaa ? "AAA" : "AA";
  let fix = "";
  if (ratio < aa && hasColorTokens) {
    // suggest the token colour CLOSEST to the current text colour that still passes AA on this bg
    let best: { name: string; d: number } | null = null;
    for (const name in tokens.colors) {
      if (contrast(tokens.colors[name], bg) >= aa) {
        const d = colorDist(fg, tokens.colors[name]);
        if (!best || d < best.d) best = { name, d };
      }
    }
    if (best) fix = ` → ${clean(best.name)}`;
  }
  checks.push({
    label: "Contrast",
    value: `${ratio.toFixed(2)} : 1 ${ratio >= aa ? `· ${lvl} pass` : fix ? `fails ${lvl}${fix}` : `· fails ${lvl}`}`,
    status: ratio >= aa ? "ok" : "warn",
  });

  // --- Radius ---
  const rad = px(cs.borderTopLeftRadius);
  if (rad > 0) {
    const radOk = inScale(rad, tokens.radii);
    const radNear = !radOk ? nearestNum(rad, tokens.radii) : null;
    checks.push({ label: "Radius", value: `${rad}px` + (radOk && tokens.radii.length ? " · on scale" : radNear != null ? ` · off scale → ${radNear}px` : ""), status: !tokens.radii.length ? "info" : radOk ? "ok" : "warn" });
  }

  // --- Border / stroke / shadow (the hairlines DevTools makes you hunt for) ---
  const bw = [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].map(px);
  const bcol = [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor];
  const bsty = [cs.borderTopStyle, cs.borderRightStyle, cs.borderBottomStyle, cs.borderLeftStyle];
  const sideN = ["top", "right", "bottom", "left"];
  const bOn = bw.map((wd, i) => wd > 0 && bsty[i] !== "none" && !!parseRGBA(bcol[i]));
  if (bOn.some(Boolean)) {
    const uniform = bOn.every(Boolean) && bw.every((v) => v === bw[0]) && bcol.every((v) => v === bcol[0]) && bsty.every((v) => v === bsty[0]);
    if (uniform) checks.push({ label: "Border", value: `${bw[0]}px ${bsty[0]} ${colorToken(bcol[0])}`, status: "info" });
    else for (let i = 0; i < 4; i++) if (bOn[i]) checks.push({ label: `Border ${sideN[i]}`, value: `${bw[i]}px ${bsty[i]} ${colorToken(bcol[i])}`, status: "info" });
  }
  // Box-shadow — frequently used as a 1px divider/hairline on modern sites (Stripe etc.)
  if (cs.boxShadow && cs.boxShadow !== "none") {
    const cm = cs.boxShadow.match(/rgba?\([^)]+\)|#[0-9a-fA-F]{3,8}/);
    let disp = cs.boxShadow;
    if (cm) { const h = colorToken(cm[0]); if (h) disp = cs.boxShadow.replace(cm[0], h.split(" · ")[0]); }
    checks.push({ label: "Shadow", value: disp.length > 42 ? disp.slice(0, 42) + "…" : disp, status: "info" });
  }
  // Outline (e.g. focus rings) when it actually paints
  if (cs.outlineStyle && cs.outlineStyle !== "none" && px(cs.outlineWidth) > 0) {
    checks.push({ label: "Outline", value: `${px(cs.outlineWidth)}px ${cs.outlineStyle} ${colorToken(cs.outlineColor)}`, status: "info" });
  }
  // Pseudo-element hairlines: a thin ::before/::after with a solid background acts as a divider you can't hover.
  for (const pe of ["::before", "::after"]) {
    const pcs = getComputedStyle(el, pe);
    if (!pcs.content || pcs.content === "none" || pcs.content === "normal") continue;
    const pw = px(pcs.width), ph = px(pcs.height), thin = Math.min(pw, ph);
    if (pw > 0 && ph > 0 && thin <= 3 && Math.max(pw, ph) >= 8 && parseRGBA(pcs.backgroundColor))
      checks.push({ label: `${pe} line`, value: `${Math.round(thin)}px ${colorToken(pcs.backgroundColor)}`, status: "info" });
  }

  // --- Typography depth ---
  if (cs.letterSpacing && cs.letterSpacing !== "normal") checks.push({ label: "Letter sp.", value: cs.letterSpacing, status: "info" });
  if (cs.textTransform && cs.textTransform !== "none") checks.push({ label: "Transform", value: cs.textTransform, status: "info" });

  // --- Accessibility ---
  const tag = el.tagName.toLowerCase();
  const role = el.getAttribute("role");
  const interactive = tag === "button" || tag === "a" || tag === "input" || tag === "select" || tag === "textarea" || role === "button" || role === "link";
  if (interactive) {
    const small = r.width < 44 || r.height < 44;
    checks.push({ label: "Tap target", value: `${Math.round(r.width)}×${Math.round(r.height)}${small ? " · ✗ under 44px" : " · ✓ ≥44px"}`, status: small ? "warn" : "ok" });
    const name = (el.getAttribute("aria-label") || el.getAttribute("title") || el.textContent || "").trim();
    if (!name) checks.push({ label: "A11y name", value: "✗ no accessible name", status: "warn" });
  }
  if (tag === "img" && el.getAttribute("alt") == null) checks.push({ label: "Alt text", value: "✗ missing alt", status: "warn" });

  // token coverage
  const tokLabels = ["Text colour", "Background", "Font size", "Radius"];
  let tokenOn = 0, tokenTotal = 0;
  for (const c of checks) if (tokLabels.includes(c.label) && c.status !== "info") { tokenTotal++; if (c.status === "ok") tokenOn++; }

  checks.push(...domChecks);
  const flow = isGrid ? "grid" : isFlex ? (cs.flexDirection as Report["flow"]) : null;
  const hasGap = !!gapHost(el); // true for a gap container OR an item inside one → the toggle shows on both
  return { tag, width: Math.round(r.width), height: Math.round(r.height), checks, tokenOn, tokenTotal, display: cs.display, flow, hasGap };
}

// Page-level "design entropy" + actionable perf + token-fidelity (run in page).
// `tokenHexes`/`tokenSizes` are passed in (the page can't read extension storage).
export function pageHealth(tokenHexes?: string[], tokenSizes?: number[]) {
  const colors = new Set<string>(), sizes = new Set<string>(), fams = new Set<string>();
  const els = document.querySelectorAll("body *");
  const cap = Math.min(els.length, 5000);
  for (let i = 0; i < cap; i++) {
    const cs = getComputedStyle(els[i]);
    if (cs.color) colors.add(cs.color);
    if (cs.fontSize) sizes.add(cs.fontSize);
    if (cs.fontFamily) fams.add(cs.fontFamily.split(",")[0].replace(/["']/g, "").trim());
  }
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const paints = performance.getEntriesByType("paint") as any[];
  const fcp = paints.find((p) => p.name === "first-contentful-paint");
  const res = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
  const weight = res.reduce((s, r) => s + (r.transferSize || 0), 0);
  const slowest = res
    .map((r) => ({ name: r.name.split("/").pop()!.split("?")[0] || r.name, ms: Math.round(r.duration), kind: r.initiatorType }))
    .sort((a, b) => b.ms - a.ms)
    .slice(0, 4);

  const px = (v: string) => Math.round(parseFloat(v) || 0);
  // Inlined normaliser — this whole function is injected via executeScript({func}),
  // so it can't rely on module imports (they aren't serialised with it).
  const norm = (s: string): string => {
    if (!s) return "#000000";
    if (s[0] === "#") return s.length === 4 ? "#" + s.slice(1).split("").map((c) => c + c).join("").toLowerCase() : s.slice(0, 7).toLowerCase();
    const m = s.match(/rgba?\(([^)]+)\)/i);
    if (!m) return s.toLowerCase();
    const p = m[1].split(",").map((x) => parseFloat(x));
    return "#" + p.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  };
  const colorList = Array.from(colors).map((c) => norm(c));
  const sizeList = Array.from(sizes).map(px).sort((a, b) => a - b);

  // Token fidelity: of the distinct values the page actually uses, how many are
  // in your token set? The off-token ones are the offenders worth fixing.
  let fidelity: null | { colorPct: number; sizePct: number; offColors: string[]; offSizes: number[] } = null;
  if (tokenHexes && tokenHexes.length) {
    const hexSet = new Set(tokenHexes.map(norm)); // normalize so #FFF / uppercase / rgb tokens still match
    const sizeSet = new Set(tokenSizes || []);
    const offColors = colorList.filter((c) => !hexSet.has(c));
    const offSizes = sizeList.filter((s) => !(sizeSet.size ? sizeSet.has(s) : true));
    fidelity = {
      colorPct: Math.round(((colorList.length - offColors.length) / Math.max(1, colorList.length)) * 100),
      sizePct: sizeSet.size ? Math.round(((sizeList.length - offSizes.length) / Math.max(1, sizeList.length)) * 100) : 100,
      offColors,
      offSizes,
    };
  }

  return {
    loadMs: nav ? Math.round(nav.loadEventEnd - nav.startTime) : null,
    domMs: nav ? Math.round(nav.domContentLoadedEventEnd - nav.startTime) : null,
    fcpMs: fcp ? Math.round(fcp.startTime) : null,
    requests: res.length,
    weightKb: Math.round(weight / 1024),
    slowest,
    colors: colorList,
    fontSizes: sizeList,
    families: Array.from(fams),
    elements: els.length,
    fidelity,
  };
}
