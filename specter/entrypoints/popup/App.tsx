import { useEffect, useState, type ReactNode } from "react";
import { getSettings, setSettings, getTokens, setTokens, parseTokens } from "@/lib/store";
import { pageHealth } from "@/lib/inspect";
import { EMPTY_TOKENS, type Settings, type Tokens } from "@/lib/types";

declare const chrome: any;

// Runs in the page (injected via executeScript, so it must be self-contained):
// collect every CSS custom property defined across same-origin stylesheets,
// resolve each to its computed value, and return as "name: value;" pairs.
function detectPageVars(): string {
  const names = new Set<string>();
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try { rules = (sheet as CSSStyleSheet).cssRules; } catch { continue; } // cross-origin → skip
    const walk = (list: CSSRuleList) => {
      for (const rule of Array.from(list) as any[]) {
        if (rule.style) for (let i = 0; i < rule.style.length; i++) { const p = rule.style[i]; if (p && p.startsWith("--")) names.add(p); }
        if (rule.cssRules) walk(rule.cssRules); // @media / @supports nesting
      }
    };
    walk(rules);
  }
  const root = getComputedStyle(document.documentElement);
  const lines: string[] = [];
  names.forEach((n) => { const v = root.getPropertyValue(n).trim(); if (v) lines.push(`${n}: ${v};`); });
  return lines.join("\n");
}

// Runs in the page (self-contained): scan every visible element and collect
// design + accessibility issues into a triaged list. Returns { url, issues[] }.
function runAudit(tokenHexes: string[], tokenSizes: number[]) {
  const hexes = new Set(tokenHexes), sizes = new Set(tokenSizes);
  const norm = (s: string): string => {
    if (!s) return "#000000";
    if (s[0] === "#") return s.length === 4 ? "#" + s.slice(1).split("").map((c) => c + c).join("").toLowerCase() : s.slice(0, 7).toLowerCase();
    const m = s.match(/rgba?\(([^)]+)\)/i); if (!m) return s.toLowerCase();
    const p = m[1].split(",").map((x) => parseFloat(x));
    return "#" + p.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  };
  const toRGB = (hex: string) => { const h = hex.replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const lum = (c: number[]) => { const f = (x: number) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const contrast = (a: string, b: string) => { const la = lum(toRGB(a)), lb = lum(toRGB(b)); const hi = Math.max(la, lb), lo = Math.min(la, lb); return (hi + 0.05) / (lo + 0.05); };
  const effBg = (el: Element): string => { let n: Element | null = el; while (n) { const bg = getComputedStyle(n).backgroundColor; if (bg && !/rgba?\(0, 0, 0, 0\)|transparent/.test(bg)) return norm(bg); n = n.parentElement; } return "#ffffff"; };
  const hasText = (el: Element) => { for (const c of Array.from(el.childNodes)) if (c.nodeType === 3 && c.textContent && c.textContent.trim()) return true; return false; };
  const sel = (el: Element): string => {
    if ((el as HTMLElement).id) return "#" + (el as HTMLElement).id;
    const tag = el.tagName.toLowerCase();
    const cls = (el.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map((c) => "." + c).join("");
    let s = tag + cls;
    const p = el.parentElement;
    if (p) { const sib = Array.from(p.children).filter((c) => c.tagName === el.tagName); if (sib.length > 1) s += `:nth-of-type(${sib.indexOf(el) + 1})`; }
    return s;
  };
  const issues: { type: string; sev: string; sel: string; detail: string }[] = [];
  const seen = new Set<string>();
  const push = (type: string, sev: string, el: Element, detail: string) => {
    if (issues.length >= 300) return;
    const k = type + sel(el) + detail; if (seen.has(k)) return; seen.add(k);
    issues.push({ type, sev, sel: sel(el), detail });
  };
  const all = document.querySelectorAll("body *");
  const cap = Math.min(all.length, 4000);
  for (let i = 0; i < cap; i++) {
    const el = all[i]; const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    const tag = el.tagName.toLowerCase();
    const bg = cs.backgroundColor, bgOpaque = bg && !/rgba?\(0, 0, 0, 0\)|transparent/.test(bg);
    if (hexes.size && bgOpaque && !hexes.has(norm(bg))) push("color", "med", el, norm(bg) + " (background)");
    if (hasText(el)) {
      const fg = norm(cs.color);
      if (hexes.size && !hexes.has(fg)) push("color", "med", el, fg + " (text)");
      const fs = Math.round(parseFloat(cs.fontSize) || 0);
      if (sizes.size && !sizes.has(fs)) push("size", "low", el, fs + "px font-size");
      const ebg = effBg(el), ratio = contrast(fg, ebg);
      const aa = fs >= 24 || (fs >= 18.66 && (parseInt(cs.fontWeight) || 400) >= 700) ? 3 : 4.5;
      if (ratio < aa) push("contrast", "high", el, ratio.toFixed(2) + ":1 (" + fg + " on " + ebg + ", needs " + aa + ")");
    }
    if (tag === "img" && el.getAttribute("alt") == null) push("a11y", "high", el, "image missing alt");
    if (tag === "button" || tag === "a" || el.getAttribute("role") === "button") {
      const name = (el.getAttribute("aria-label") || el.getAttribute("title") || el.textContent || "").trim();
      if (!name) push("a11y", "high", el, "no accessible name");
      const r = el.getBoundingClientRect();
      if (r.width && r.height && (r.width < 44 || r.height < 44)) push("a11y", "low", el, "tap target " + Math.round(r.width) + "×" + Math.round(r.height) + " (<44px)");
    }
  }
  return { url: location.href, issues };
}

// Runs in the page (self-contained): group elements by component signature
// (tag + primary class) and flag groups whose instances ship inconsistent
// padding / font-size / colour / background / radius. Returns ranked offenders.
function runConsistency() {
  const norm = (s: string): string => {
    if (!s) return "";
    if (s[0] === "#") return s.slice(0, 7).toLowerCase();
    const m = s.match(/rgba?\(([^)]+)\)/i); if (!m) return s.toLowerCase();
    const p = m[1].split(",").map((x) => parseFloat(x));
    if (p[3] === 0) return "transparent";
    return "#" + p.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  };
  const rp = (v: string) => Math.round(parseFloat(v) || 0);
  const groups = new Map<string, Element[]>();
  const all = document.querySelectorAll("body *");
  const cap = Math.min(all.length, 6000);
  for (let i = 0; i < cap; i++) {
    const el = all[i];
    const cls = (el.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean);
    if (!cls.length) continue;
    const sig = el.tagName.toLowerCase() + "." + cls[0];
    (groups.get(sig) || groups.set(sig, []).get(sig)!).push(el);
  }
  const results: { sig: string; count: number; variants: Record<string, string[]> }[] = [];
  groups.forEach((els, sig) => {
    if (els.length < 3) return;
    const sets: Record<string, Set<string>> = { padding: new Set(), "font-size": new Set(), colour: new Set(), background: new Set(), radius: new Set() };
    const lim = Math.min(els.length, 150);
    for (let i = 0; i < lim; i++) {
      const cs = getComputedStyle(els[i]);
      sets.padding.add([cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(rp).join(" "));
      sets["font-size"].add(rp(cs.fontSize) + "px");
      sets.colour.add(norm(cs.color));
      const bg = norm(cs.backgroundColor); if (bg && bg !== "transparent") sets.background.add(bg);
      sets.radius.add(rp(cs.borderTopLeftRadius) + "px");
    }
    const variants: Record<string, string[]> = {};
    for (const k in sets) if (sets[k].size > 1) variants[k] = Array.from(sets[k]).slice(0, 8);
    if (Object.keys(variants).length) results.push({ sig, count: els.length, variants });
  });
  results.sort((a, b) => (Object.values(b.variants).reduce((s, v) => s + v.length, 0)) - (Object.values(a.variants).reduce((s, v) => s + v.length, 0)));
  return results.slice(0, 40);
}

// Runs in the page (async, self-contained): read Core Web Vitals from buffered
// performance entries, and briefly flash a highlight on the actual LCP element.
async function cwv(): Promise<any> {
  const sel = (el: Element): string => {
    if ((el as HTMLElement).id) return "#" + (el as HTMLElement).id;
    const tag = el.tagName.toLowerCase();
    const c = (el.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean)[0];
    return tag + (c ? "." + c : "");
  };
  let lcp: any = null, cls = 0;
  try { new PerformanceObserver((l) => { const es = l.getEntries(); if (es.length) lcp = es[es.length - 1]; }).observe({ type: "largest-contentful-paint", buffered: true } as any); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries() as any[]) if (!e.hadRecentInput) cls += e.value; }).observe({ type: "layout-shift", buffered: true } as any); } catch {}
  await new Promise((r) => setTimeout(r, 300));
  let lcpSel: string | null = null;
  if (lcp && lcp.element) {
    const el = lcp.element as Element, r = el.getBoundingClientRect();
    lcpSel = sel(el);
    const d = document.createElement("div");
    d.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border:2px solid #8b7bff;background:rgba(139,123,255,.16);z-index:2147483646;pointer-events:none;border-radius:3px`;
    const lab = document.createElement("div");
    lab.textContent = "LCP " + Math.round(lcp.startTime) + "ms";
    lab.style.cssText = "position:absolute;top:-22px;left:0;background:#8b7bff;color:#fff;font:700 11px ui-monospace,monospace;padding:2px 6px;border-radius:5px;white-space:nowrap";
    d.appendChild(lab); document.body.appendChild(d);
    setTimeout(() => d.remove(), 3500);
  }
  return { lcpMs: lcp ? Math.round(lcp.startTime) : null, cls: Math.round(cls * 1000) / 1000, lcpSel };
}

function speedColor(v: number | null, good: number, bad: number): string {
  if (v == null) return "var(--text)";
  if (v <= good) return "var(--ok)";
  if (v <= bad) return "var(--text)";
  return "var(--warn)";
}

const MONO = { fontFamily: "'Geist Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace" } as const;

function Line({ a, b }: { a: string; b: string }) {
  return (
    <div className="flex items-center justify-between gap-2 text-[12px]" style={{ color: "var(--muted)" }}>
      <span className="truncate">{a}</span><span style={{ color: "var(--text)", ...MONO }}>{b}</span>
    </div>
  );
}

function Expand({ title, count, warn, children }: { title: string; count?: number; warn?: boolean; children: ReactNode }) {
  return (
    <details className="rounded-lg" style={{ background: "var(--surface2)" }}>
      <summary className="flex cursor-pointer list-none items-center gap-2 px-2 py-1.5 text-[12px]" style={{ color: "var(--muted)" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          className="chev shrink-0" style={{ color: "var(--faint)" }}><path d="M9 6l6 6-6 6" /></svg>
        <span className="flex-1">{title}</span>
        {count != null && <span className="text-[12px] font-semibold" style={{ color: warn ? "var(--warn)" : "var(--text)", ...MONO }}>{count}</span>}
      </summary>
      <div className="px-2 pb-2 pl-7">{children}</div>
    </details>
  );
}

export function App() {
  const [s, setS] = useState<Settings | null>(null);
  const [tok, setTok] = useState<Tokens | null>(null);
  const [raw, setRaw] = useState("");
  const [tokMsg, setTokMsg] = useState("");
  const [health, setHealth] = useState<any>(null);
  const [scanning, setScanning] = useState(false);
  const [cog, setCog] = useState(false);

  useEffect(() => { getSettings().then(setS); getTokens().then(setTok); }, []);
  useEffect(() => { if (s) document.documentElement.dataset.theme = s.theme; }, [s?.theme]);

  const patch = async (p: Partial<Settings>) => setS(await setSettings(p));

  const scan = async () => {
    setScanning(true);
    try {
      const t = await getTokens();
      const hexes = Object.values(t.colors);
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const [res] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: pageHealth, args: [hexes, t.fontSizes] });
      let vit = {};
      try { const [v] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: cwv }); vit = v?.result || {}; } catch {}
      setHealth({ ...res.result, ...vit });
    } catch { setHealth({ error: true }); }
    setScanning(false);
  };

  const [adding, setAdding] = useState(false);

  const saveTokens = async () => {
    if (!raw.trim()) return;
    try {
      const parsed = parseTokens(raw);
      await setTokens(parsed);
      setTok(parsed);
      setRaw(""); setAdding(false);
      setTokMsg(`Saved ${Object.keys(parsed.colors).length} colours, ${parsed.spacing.length} spacing, ${parsed.fontSizes.length} sizes`);
    } catch { setTokMsg("Couldn't parse — needs valid JSON"); }
  };

  const clearTokens = async () => {
    await setTokens(EMPTY_TOKENS);
    setTok(EMPTY_TOKENS);
    setRaw(""); setAdding(false); setTokMsg("");
  };

  const [audit, setAudit] = useState<any>(null);
  const [auditing, setAuditing] = useState(false);
  const runAuditScan = async () => {
    setAuditing(true);
    try {
      const t = await getTokens();
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const [res] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: runAudit, args: [Object.values(t.colors), t.fontSizes] });
      setAudit(res?.result || { error: true });
    } catch { setAudit({ error: true }); }
    setAuditing(false);
  };
  const auditMarkdown = (a: any): string => {
    const by = (t: string) => a.issues.filter((i: any) => i.type === t);
    const sv = (s: string) => a.issues.filter((i: any) => i.sev === s).length;
    const sec = (title: string, items: any[]) => items.length ? `\n## ${title} (${items.length})\n` + items.map((i: any) => `- \`${i.sel}\` — ${i.detail}`).join("\n") + "\n" : "";
    return `# Specter audit\n${a.url}\n${new Date().toLocaleString()}\n\n**${a.issues.length} issues** — ${sv("high")} high · ${sv("med")} medium · ${sv("low")} low\n`
      + sec("Contrast failures", by("contrast")) + sec("Accessibility", by("a11y")) + sec("Off-token colours", by("color")) + sec("Off-scale sizes", by("size"));
  };
  const dl = (text: string, name: string, type: string) => { const u = URL.createObjectURL(new Blob([text], { type })); const a = document.createElement("a"); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); };

  const [consist, setConsist] = useState<any>(null);
  const [consisting, setConsisting] = useState(false);
  const runConsistencyScan = async () => {
    setConsisting(true);
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const [res] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: runConsistency });
      setConsist(res?.result ?? { error: true });
    } catch { setConsist({ error: true }); }
    setConsisting(false);
  };
  const consistMarkdown = (list: any[]): string =>
    `# Specter consistency report\n${new Date().toLocaleString()}\n\n**${list.length} inconsistent components**\n` +
    list.map((c) => `\n## \`${c.sig}\` ×${c.count}\n` + Object.entries(c.variants).map(([k, v]: any) => `- **${k}**: ${v.length} variants — ${v.join(" · ")}`).join("\n")).join("\n");

  const [detecting, setDetecting] = useState(false);
  const autodetect = async () => {
    setDetecting(true);
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const [res] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: detectPageVars });
      const raw: string = res?.result || "";
      if (!raw.trim()) { setTokMsg("No CSS variables found on this page."); setDetecting(false); return; }
      const parsed = parseTokens(raw);
      const total = Object.keys(parsed.colors).length + parsed.spacing.length + parsed.fontSizes.length + parsed.radii.length;
      if (!total) { setTokMsg("Found variables, but none looked like colours/spacing/sizes."); setDetecting(false); return; }
      await setTokens(parsed); setTok(parsed); setAdding(false);
      setTokMsg(`Detected ${Object.keys(parsed.colors).length} colours · ${parsed.spacing.length} spacing · ${parsed.fontSizes.length} sizes from the page`);
    } catch { setTokMsg("Couldn't read this page's styles (try a normal website)."); }
    setDetecting(false);
  };

  if (!s) return null;
  const on = s.inspectEnabled;
  const tokCount = tok ? Object.keys(tok.colors).length + tok.spacing.length + tok.fontSizes.length + tok.radii.length : 0;

  return (
    <div className="flex flex-col gap-3 p-3.5">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span aria-label="Specter" className="h-7 w-7" style={{ background: "var(--text)", WebkitMask: "url(/logo-mark.svg) center/contain no-repeat", mask: "url(/logo-mark.svg) center/contain no-repeat" }} />
          <span className="text-[15px] font-bold" style={{ letterSpacing: "-.01em" }}>Specter</span>
        </div>
        <div className="relative">
          <button onClick={() => setCog((v) => !v)} title="Settings"
            className="flex h-8 w-8 items-center justify-center rounded-lg transition" style={{ background: cog ? "var(--surface2)" : "transparent", border: "1px solid var(--border)", color: "var(--muted)" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
          </button>
          {cog && (
            <div className="absolute right-0 z-20 mt-1.5 w-[210px] rounded-xl p-3" style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "0 12px 40px rgba(0,0,0,.4)" }}>
              {([["Theme", ["Dark", "Light"], s.theme === "dark" ? "Dark" : "Light", (v: string) => patch({ theme: v.toLowerCase() as any })],
                 ["Contrast", ["AA", "AAA"], s.contrastLevel, (v: string) => patch({ contrastLevel: v as any })],
                 ["Grid", ["4px", "8px"], s.gridBase + "px", (v: string) => patch({ gridBase: parseInt(v) as any })]] as const).map(([label, opts, cur, on], i) => (
                <div key={label} className={`flex items-center justify-between text-[12px] ${i ? "mt-2.5" : ""}`}>
                  <span style={{ color: "var(--muted)" }}>{label}</span>
                  <div className="flex rounded-lg p-0.5" style={{ background: "var(--surface2)" }}>
                    {(opts as readonly string[]).map((o) => (
                      <button key={o} onClick={() => (on as (v: string) => void)(o)} className="rounded-md px-2.5 py-1 text-[12px] font-semibold transition"
                        style={{ background: cur === o ? "var(--accent)" : "transparent", color: cur === o ? "var(--accent-fg)" : "var(--muted)", ...((label === "Grid") ? MONO : {}) }}>{o}</button>
                    ))}
                  </div>
                </div>
              ))}
              <a href="mailto:revonatio@gmail.com?subject=Specter%20feedback&body=What%20happened%20%2F%20what%20would%20you%20like%3F%0A%0A---%0APage%3A%20"
                className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border-t py-2 text-[12px] font-medium"
                style={{ borderColor: "var(--border)", color: "var(--muted)", marginTop: 10, paddingTop: 10 }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16v16H4zM4 6l8 6 8-6" /></svg>
                Send feedback
              </a>
            </div>
          )}
        </div>
      </header>

      <button onClick={async () => { const next = !on; await patch({ inspectEnabled: next }); if (next) window.close(); }}
        className="flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-[14px] font-semibold transition active:scale-[.99]"
        style={{ background: on ? "var(--surface2)" : "var(--accent)", color: on ? "var(--text)" : "var(--accent-fg)" }}>
        {on ? "Stop inspecting" : "Start inspecting"}
      </button>
      <span className="text-center text-[12px]" style={{ color: "var(--faint)" }}>
        {on ? "Hover elements on the page · Esc or click to stop" : "Then hover any element on the page"}
      </span>


      {/* Page health */}
      <div className="rounded-xl p-3" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[12px] font-semibold">Page health</span>
          <button onClick={scan} className="rounded-md px-2 py-1 text-[12px] font-medium"
            style={{ background: "var(--accent)", color: "var(--accent-fg)" }}>{scanning ? "…" : "Scan"}</button>
        </div>
        {health && !health.error ? (
          <div className="flex flex-col gap-2 text-[12px]">
            {/* Design fidelity score (needs tokens) */}
            {health.fidelity ? (
              <div className="flex items-center gap-3 rounded-lg p-2.5" style={{ background: "var(--surface2)" }}>
                <span className="text-[26px] font-bold leading-none" style={{ color: health.fidelity.colorPct >= 80 ? "var(--ok)" : health.fidelity.colorPct >= 50 ? "var(--warn)" : "var(--danger)" }}>{health.fidelity.colorPct}%</span>
                <div className="flex flex-col">
                  <span className="font-semibold">colours on-token</span>
                  <span className="text-[12px]" style={{ color: "var(--faint)" }}>{health.fidelity.offColors.length} off-token · {health.fidelity.sizePct}% sizes on-token</span>
                </div>
              </div>
            ) : (
              <span className="text-[12px]" style={{ color: "var(--faint)" }}>Load tokens to get a design-fidelity score.</span>
            )}
            {health.fidelity?.offColors.length > 0 && (
              <Expand title="Off-token colours" count={health.fidelity.offColors.length} warn>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {health.fidelity.offColors.map((c: string, i: number) => (
                    <span key={i} className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[12px]" style={{ background: "var(--surface2)" }}>
                      <span style={{ width: 10, height: 10, borderRadius: 2, background: c, border: "1px solid var(--border)" }} />{c}
                    </span>
                  ))}
                </div>
              </Expand>
            )}
            {/* Speed */}
            <div className="grid grid-cols-2 gap-y-1" style={{ color: "var(--muted)" }}>
              <span>Load</span><span className="text-right" style={{ color: speedColor(health.loadMs, 1500, 3000), ...MONO }}>{health.loadMs ?? "–"} ms</span>
              <span>First paint</span><span className="text-right" style={{ color: speedColor(health.fcpMs, 1000, 2000), ...MONO }}>{health.fcpMs ?? "–"} ms</span>
              <span>LCP</span><span className="text-right" style={{ color: speedColor(health.lcpMs ?? null, 2500, 4000), ...MONO }}>{health.lcpMs ?? "–"} ms</span>
              <span>CLS</span><span className="text-right" style={{ color: health.cls == null ? "var(--text)" : health.cls <= 0.1 ? "var(--ok)" : health.cls <= 0.25 ? "var(--text)" : "var(--warn)", ...MONO }}>{health.cls ?? "–"}</span>
              <span>Requests</span><span className="text-right" style={{ color: "var(--text)", ...MONO }}>{health.requests}</span>
              <span>Page weight</span><span className="text-right" style={{ color: speedColor(health.weightKb, 1500, 4000), ...MONO }}>{health.weightKb} KB</span>
            </div>
            {health.lcpSel && <span className="text-[12px]" style={{ color: "var(--faint)" }}>LCP element flashed on page · <span style={MONO}>{health.lcpSel}</span></span>}
            {health.slowest?.length > 0 && (
              <Expand title="Slowest resources">
                {health.slowest.map((r: any, i: number) => (
                  <Line key={i} a={r.name} b={`${r.ms} ms`} />
                ))}
              </Expand>
            )}
            {/* Entropy — expandable to show the actual values */}
            <Expand title="Colours" count={health.colors.length} warn={health.colors.length > 12}>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {health.colors.map((c: string, i: number) => (
                  <span key={i} className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[12px]" style={{ background: "var(--surface2)" }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: c, border: "1px solid var(--border)" }} />{c}
                  </span>
                ))}
              </div>
            </Expand>
            <Expand title="Font sizes" count={health.fontSizes.length} warn={health.fontSizes.length > 8}>
              <div className="flex flex-wrap gap-1.5 pt-1" style={{ color: "var(--muted)" }}>
                {health.fontSizes.map((s: number, i: number) => <span key={i} className="rounded px-1.5 py-0.5 text-[12px]" style={{ background: "var(--surface2)" }}>{s}px</span>)}
              </div>
            </Expand>
            <Expand title="Font families" count={health.families.length} warn={health.families.length > 3}>
              <div className="flex flex-col gap-0.5 pt-1" style={{ color: "var(--muted)" }}>
                {health.families.map((f: string, i: number) => <span key={i} className="text-[12px]">{f}</span>)}
              </div>
            </Expand>
          </div>
        ) : health?.error ? (
          <span className="text-[12px]" style={{ color: "var(--faint)" }}>Can't scan this page (try a normal website).</span>
        ) : (
          <span className="text-[12px]" style={{ color: "var(--faint)" }}>Scan for speed + "design entropy" (click counts to see the actual values).</span>
        )}
      </div>

      {/* Reports — page-wide scans that export */}
      <div className="rounded-xl p-3" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
        {/* Accessibility overlay — visual companion to the audit */}
        <button onClick={() => patch({ a11y: !s.a11y })}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-[12px] font-semibold transition active:scale-[.99]"
          style={{ background: s.a11y ? "var(--sec)" : "var(--surface2)", color: s.a11y ? "var(--bg)" : "var(--text)" }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="4" r="1.8" /><path d="M5 9h14M12 6.5v7m0 0l-3.5 4.5M12 13.5l3.5 4.5" /></svg>
          {s.a11y ? "Hide accessibility overlay" : "Accessibility overlay"}
        </button>
        {/* Audit → exportable issue report */}
        <div className="border-t pt-3" style={{ borderColor: "var(--border)" }}>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[12px] font-semibold">Audit</span>
            <button onClick={runAuditScan} disabled={auditing} className="rounded-md px-2 py-1 text-[12px] font-medium disabled:opacity-50"
              style={{ background: "var(--accent)", color: "var(--accent-fg)" }}>{auditing ? "Scanning…" : "Run audit"}</button>
          </div>
          {audit && !audit.error ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-[12px]">
                {([["high", "var(--danger)"], ["med", "var(--warn)"], ["low", "var(--faint)"]] as const).map(([k, c]) => {
                  const n = audit.issues.filter((i: any) => i.sev === k).length;
                  return <span key={k} className="flex items-center gap-1.5 rounded-md px-2 py-1" style={{ background: "var(--surface2)" }}><span style={{ width: 8, height: 8, borderRadius: 2, background: c }} /><b style={{ ...MONO, color: "var(--text)" }}>{n}</b> {k}</span>;
                })}
              </div>
              <span className="text-[12px]" style={{ color: "var(--faint)" }}>{audit.issues.length} issues{audit.issues.length >= 300 ? " (first 300)" : ""} · {tokCount ? "incl. off-token" : "load tokens for off-token checks"}</span>
              <div className="flex gap-2">
                <button onClick={() => navigator.clipboard?.writeText(auditMarkdown(audit))} className="flex-1 rounded-lg py-1.5 text-[12px] font-medium" style={{ background: "var(--surface2)", color: "var(--text)" }}>Copy</button>
                <button onClick={() => dl(auditMarkdown(audit), "specter-audit.md", "text/markdown")} className="flex-1 rounded-lg py-1.5 text-[12px] font-medium" style={{ background: "var(--surface2)", color: "var(--text)" }}>.md</button>
                <button onClick={() => dl(JSON.stringify(audit, null, 2), "specter-audit.json", "application/json")} className="flex-1 rounded-lg py-1.5 text-[12px] font-medium" style={{ background: "var(--surface2)", color: "var(--text)" }}>.json</button>
              </div>
            </div>
          ) : audit?.error ? (
            <span className="text-[12px]" style={{ color: "var(--faint)" }}>Can't audit this page (try a normal website).</span>
          ) : (
            <span className="text-[12px]" style={{ color: "var(--faint)" }}>Scan the whole page for contrast, accessibility + off-token issues → export a report.</span>
          )}
        </div>

        {/* Consistency → flag components shipping different padding/colour/size */}
        <div className="mt-3 border-t pt-3" style={{ borderColor: "var(--border)" }}>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[12px] font-semibold">Consistency</span>
            <button onClick={runConsistencyScan} disabled={consisting} className="rounded-md px-2 py-1 text-[12px] font-medium disabled:opacity-50"
              style={{ background: "var(--accent)", color: "var(--accent-fg)" }}>{consisting ? "Scanning…" : "Check"}</button>
          </div>
          {Array.isArray(consist) ? (
            consist.length === 0 ? (
              <span className="text-[12px]" style={{ color: "var(--ok)" }}>✓ No component inconsistencies found.</span>
            ) : (
              <div className="flex flex-col gap-2">
                <span className="text-[12px]" style={{ color: "var(--faint)" }}>{consist.length} components ship inconsistent styles:</span>
                {consist.slice(0, 6).map((c: any, i: number) => (
                  <details key={i} className="rounded-lg" style={{ background: "var(--surface2)" }}>
                    <summary className="flex cursor-pointer list-none items-center gap-2 px-2 py-1.5 text-[12px]">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="chev shrink-0" style={{ color: "var(--faint)" }}><path d="M9 6l6 6-6 6" /></svg>
                      <span className="flex-1 truncate" style={{ ...MONO, color: "var(--text)" }}>{c.sig}</span>
                      <span style={{ color: "var(--faint)" }}>×{c.count}</span>
                      <span className="font-semibold" style={{ color: "var(--warn)" }}>{Object.keys(c.variants).join(", ")}</span>
                    </summary>
                    <div className="px-2 pb-2 pl-7 text-[12px]" style={{ color: "var(--muted)" }}>
                      {Object.entries(c.variants).map(([k, v]: [string, any]) => (
                        <div key={k} className="py-0.5"><b style={{ color: "var(--text)" }}>{k}</b> ({(v as string[]).length}): <span style={MONO}>{(v as string[]).join(" · ")}</span></div>
                      ))}
                    </div>
                  </details>
                ))}
                <div className="flex gap-2">
                  <button onClick={() => navigator.clipboard?.writeText(consistMarkdown(consist))} className="flex-1 rounded-lg py-1.5 text-[12px] font-medium" style={{ background: "var(--surface2)", color: "var(--text)" }}>Copy</button>
                  <button onClick={() => dl(consistMarkdown(consist), "specter-consistency.md", "text/markdown")} className="flex-1 rounded-lg py-1.5 text-[12px] font-medium" style={{ background: "var(--surface2)", color: "var(--text)" }}>.md</button>
                </div>
              </div>
            )
          ) : consist?.error ? (
            <span className="text-[12px]" style={{ color: "var(--faint)" }}>Can't check this page.</span>
          ) : (
            <span className="text-[12px]" style={{ color: "var(--faint)" }}>Find components (.btn, .card…) that ship different padding, colour, or size across the page.</span>
          )}
        </div>
      </div>

      {/* Tokens */}
      <div className="relative overflow-hidden rounded-xl" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
        <div className="px-3 pt-3">
          <span className="text-[12px] font-semibold">Design tokens</span>
        </div>

        {tokCount > 0 ? (
          <>
            {/* Live counter with Clear alongside */}
            <div className="flex flex-col items-center px-3 py-5">
              <div className="flex items-center gap-3">
                <span className="text-[52px] font-bold leading-none tabular-nums tracking-tight" style={{ color: "var(--accent)" }}>{tokCount}</span>
                <button onClick={clearTokens} title="Clear all tokens"
                  className="flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium"
                  style={{ background: "var(--surface2)", color: "var(--faint)" }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M10 11v6M14 11v6" /></svg>
                  Clear
                </button>
              </div>
              <span className="mt-1.5 text-[12px] font-medium uppercase tracking-[.12em]" style={{ color: "var(--faint)" }}>tokens loaded</span>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[12px]" style={{ color: "var(--muted)" }}>
                <span><b style={{ color: "var(--text)" }}>{Object.keys(tok!.colors).length}</b> colours</span>
                <span><b style={{ color: "var(--text)" }}>{tok!.spacing.length}</b> spacing</span>
                <span><b style={{ color: "var(--text)" }}>{tok!.fontSizes.length}</b> sizes</span>
                <span><b style={{ color: "var(--text)" }}>{tok!.radii.length}</b> radii</span>
              </div>
              <button onClick={() => patch({ heatmap: !s.heatmap })}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-[12px] font-semibold transition active:scale-[.99]"
                style={{ background: s.heatmap ? "var(--danger)" : "var(--surface2)", color: s.heatmap ? "#fff" : "var(--text)" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2s5 4.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 1-3.5C8.5 10 12 8 12 2z" /></svg>
                {s.heatmap ? "Hide off-token overlay" : "Highlight off-token on page"}
              </button>
            </div>
            {!adding ? (
              <button onClick={() => setAdding(true)} className="w-full border-t py-2 text-[12px] font-medium"
                style={{ borderColor: "var(--border)", color: "var(--muted)" }}>Replace tokens</button>
            ) : (
              <div className="border-t p-3" style={{ borderColor: "var(--border)" }}>
                <textarea value={raw} onChange={(e) => setRaw(e.target.value)} autoFocus placeholder={"Paste new tokens to replace…"}
                  className="h-24 w-full resize-none rounded-lg p-2 text-[12px] outline-none"
                  style={{ background: "var(--surface2)", color: "var(--text)", border: "1px solid var(--border)" }} />
                <div className="mt-2 flex gap-2">
                  <button onClick={() => { setAdding(false); setRaw(""); }} className="flex-1 rounded-lg py-1.5 text-[12px] font-medium" style={{ background: "var(--surface2)", color: "var(--muted)" }}>Cancel</button>
                  <button onClick={saveTokens} className="flex-1 rounded-lg py-1.5 text-[12px] font-semibold" style={{ background: "var(--accent)", color: "var(--accent-fg)" }}>Save</button>
                </div>
                {tokMsg && <span className="mt-1 block text-[12px]" style={{ color: "var(--faint)" }}>{tokMsg}</span>}
              </div>
            )}
          </>
        ) : (
          <div className="p-3">
            <button onClick={autodetect} disabled={detecting}
              className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-[12px] font-semibold transition active:scale-[.99] disabled:opacity-50"
              style={{ background: "var(--accent)", color: "var(--accent-fg)" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z" /></svg>
              {detecting ? "Reading page…" : "Auto-detect tokens from page"}
            </button>
            <div className="mb-2 text-center text-[12px]" style={{ color: "var(--faint)" }}>reads the site's CSS variables · or paste manually below</div>
            <textarea value={raw} onChange={(e) => setRaw(e.target.value)} placeholder={"Paste your tokens — any of:\n• CSS variables  --color-x: #fff;\n• plain pairs  bg: white\n• JSON  { \"colors\": { ... } }"}
              className="h-24 w-full resize-none rounded-lg p-2 text-[12px] outline-none"
              style={{ background: "var(--surface2)", color: "var(--text)", border: "1px solid var(--border)" }} />
            <span className="mt-1 block text-[12px] leading-snug" style={{ color: "var(--faint)" }}>
              Reads CSS custom properties, plain <code>name: value</code> pairs, or JSON. Colours (hex / rgb / named), spacing, font sizes, radii. Aliases (<code>var(...)</code>) are skipped.
            </span>
            <button onClick={saveTokens} className="mt-2 w-full rounded-lg py-1.5 text-[12px] font-medium"
              style={{ background: "var(--surface2)", color: "var(--text)" }}>Save tokens</button>
            {tokMsg && <span className="mt-1 block text-[12px]" style={{ color: "var(--faint)" }}>{tokMsg}</span>}
          </div>
        )}
      </div>

      <footer className="flex items-center justify-center gap-1 pb-1 text-[12px]" style={{ color: "var(--faint)" }}>
        <span>Specter — made by</span>
        <a href="https://eneapapa.com" target="_blank" rel="noopener noreferrer" onClick={(e) => { e.preventDefault(); try { chrome.tabs.create({ url: "https://eneapapa.com" }); } catch { window.open("https://eneapapa.com", "_blank"); } }} className="cursor-pointer font-semibold" style={{ color: "var(--accent)" }}>eneapapa.com</a>
      </footer>
    </div>
  );
}
