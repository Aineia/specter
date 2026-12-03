// Specter inspector overlay. Slim green page highlight (v1), high-contrast
// theme-aware popover, box-model diagram, ancestor breadcrumb, climb, pin, copy.

import { inspect, gapHost } from "@/lib/inspect";
import { getSettings, getTokens, normalizeHex } from "@/lib/store";
import type { Tokens, Settings, Report } from "@/lib/types";

declare const chrome: any;

const PALETTE: Record<string, Record<string, string>> = {
  // Disciplined status system: accent=brand violet, sec=info cyan, ok=success green,
  // warn=warning amber, danger=error red. pd/mg are box-model aliases of sec/warn.
  dark: { bg: "#0a0a0c", text: "#ffffff", muted: "#d4d4da", faint: "#9a9ba4", border: "#34343c", line: "#1f1f24", accent: "#8b7bff", sec: "#22d3ee", ok: "#34d399", warn: "#fbbf24", danger: "#dc2626", pd: "#22d3ee", mg: "#fbbf24", cb: "rgba(139,123,255,.16)", surf2: "#1f1f25" },
  light: { bg: "#ffffff", text: "#000000", muted: "#333333", faint: "#777777", border: "#e2e2e6", line: "#f1f1f3", accent: "#5b4ddb", sec: "#0891b2", ok: "#16a34a", warn: "#d97706", danger: "#dc2626", pd: "#0891b2", mg: "#d97706", cb: "rgba(91,77,219,.10)", surf2: "#f2f2f4" },
};

export default defineContentScript({
  matches: ["<all_urls>"],
  allFrames: true, // inspect inside iframes too (e.g. LinkedIn messaging panel)
  runAt: "document_idle",
  main() {
    // Load Geist + Geist Mono into the page's font set so the shadow-DOM overlay
    // can use them (numbers in mono, everything else in Geist sans).
    try {
      const FF = (window as any).FontFace;
      if (FF && (document as any).fonts) {
        const add = (name: string, file: string) => {
          try {
            const f = new FF(name, `url(${chrome.runtime.getURL("fonts/" + file)})`, { weight: "100 900", display: "swap" });
            f.load().then((ld: any) => (document as any).fonts.add(ld)).catch(() => {});
          } catch {}
        };
        add("Geist Variable", "geist.woff2");
        add("Geist Mono Variable", "geist-mono.woff2");
      }
    } catch {}

    let enabled = false, locked = false;
    // After the extension is reloaded/updated, a stale copy of this content script
    // keeps running on already-open tabs; any chrome.* call then throws
    // "Extension context invalidated". This guard lets us no-op instead of crashing.
    const ctxAlive = () => { try { return !!chrome.runtime?.id; } catch { return false; } };
    const MOD = /Mac/i.test(navigator.platform || navigator.userAgent) ? "⌥ Option" : "Alt"; // right key per platform
    let tokens: Tokens, settings: Settings;
    let host: HTMLDivElement | null = null, card: HTMLDivElement | null = null, outline: HTMLDivElement | null = null, fill: HTMLDivElement | null = null, outlineB: HTMLDivElement | null = null, mlabel: HTMLDivElement | null = null, freezeTag: HTMLDivElement | null = null, legendCard: HTMLDivElement | null = null;
    let current: Element | null = null, raf = 0, crumbEls: Element[] = [];
    let dragging = false, dragDX = 0, dragDY = 0; // drag-to-reposition the pinned panel
    const collapsed = new Set<string>(["DOM"]); // accordion: collapsed section names (DOM hidden by default)
    let comparing = false, cmpArmed = false, cmpA: Element | null = null, cmpB: Element | null = null; // redline compare
    let heatLayer: HTMLDivElement | null = null, heatEls: Element[] = [], heatRaf = 0, heatOn = false; // off-token heatmap
    let a11yLayer: HTMLDivElement | null = null, a11yEls: { el: Element; label: string; sev: string }[] = [], a11yRaf = 0, a11yOn = false; // accessibility overlay
    let legendOpen = false, legendSeen = false; // shortcuts legend (auto-shown once, then remembered)
    try { chrome.storage.local.get("specter_legendSeen", (r: any) => { legendSeen = !!(r && r.specter_legendSeen); }); } catch {}
    const history: Element[] = []; // inspect back-stack
    let gridOn = false, gridLayer: HTMLDivElement | null = null; // 8px grid overlay
    let spacingOn = false, spacingLayer: HTMLDivElement | null = null; // gap-to-neighbours overlay
    let gapLayer: HTMLDivElement | null = null; // flex/grid gap regions on the page
    let gapsOn = true; // toggle (from the box-model layout zone) for the on-page gap overlay
    let lastPainted: Element | null = null; // preserve popover scroll position across re-renders of the SAME element
    // Forced interaction state (simulate :hover / :focus / :active)
    // Real force-state via the background debugger worker (CSS.forcePseudoState).
    let forcedEl: Element | null = null, forcedState: string | null = null, port: any = null, keepalive: any = null;
    const TAG = "data-specter-force";

    function ensurePort() {
      if (port) return port;
      if (!ctxAlive()) return null;
      port = chrome.runtime.connect({ name: "specter-inspect" });
      port.onMessage.addListener((m: any) => { if (m.type === "forced" && forcedEl) paint(forcedEl); });
      port.onDisconnect.addListener(() => { port = null; });
      return port;
    }
    const cdpStates = (s: string) => (s === "focus" ? ["focus", "focus-visible"] : s === "active" ? ["active"] : s === "hover" ? ["hover"] : []);

    function revertForce() {
      document.querySelectorAll(`[${TAG}]`).forEach((n) => n.removeAttribute(TAG));
      forcedEl = null; forcedState = null;
      if (keepalive) { clearInterval(keepalive); keepalive = null; }
      try { ensurePort().postMessage({ type: "detach" }); } catch {}
    }
    function applyForce(el: Element, state: string) {
      document.querySelectorAll(`[${TAG}]`).forEach((n) => n.removeAttribute(TAG));
      el.setAttribute(TAG, "");
      forcedEl = el; forcedState = state;
      try { ensurePort().postMessage({ type: "force", selector: `[${TAG}]`, states: cdpStates(state) }); } catch {}
      // keep the worker warm while simulating so the eventual detach is instant
      if (!keepalive) keepalive = setInterval(() => { if (!ctxAlive()) { clearInterval(keepalive); keepalive = null; return; } try { ensurePort()?.postMessage({ type: "ping" }); } catch {} }, 4000);
    }

    function buildUI() {
      host = document.createElement("div");
      host.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none;";
      const shadow = host.attachShadow({ mode: "open" });
      const style = document.createElement("style");
      style.textContent = `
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
        /* non-clickable zone label — gives the top half the same hierarchy as the row sections */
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
        .st{font-size:12px;padding:7px 15px;border-radius:9px;color:var(--muted);cursor:pointer;border:none;background:transparent;font-weight:600;transition:background .14s ease,color .14s ease}
        .st:hover{color:var(--text)}
        .st.on{background:var(--accent);color:var(--bg)}
        .st.on:hover{background:var(--accent)}
        /* box model — nested rings; numbers centred inside each band; a side's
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
        /* rows: an aligned 3-col grid (label · value · copy) — no per-row dividers;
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
        /* ghost icon buttons — no chrome until hover, themed accent on interaction */
        .cpy{position:relative;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;background:transparent;color:var(--muted);border-radius:9px;cursor:pointer;border:1px solid transparent;transition:background .12s,color .12s,border-color .12s}
        .cpy:hover{background:var(--surf2);border-color:var(--border);color:var(--accent)}.cpy svg{opacity:.9}
        .cpy:active{transform:scale(.9)}.st:active{transform:scale(.94)}.sw2:active{transform:scale(.96)}.hhelp:active{transform:scale(.9)}
        .cpy.done{background:var(--accent);color:var(--bg);border-color:var(--accent)}.cpy.done svg{opacity:1}
        .cpy::after{content:attr(data-tip);position:absolute;bottom:126%;right:0;background:var(--text);color:var(--bg);font-size:12px;font-weight:700;padding:4px 7px;border-radius:6px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s;z-index:3}
        .cpy:hover::after,.cpy.done::after{opacity:1}
        /* compare (redline) view */
        .cmphd{display:flex;align-items:center;gap:12px;padding:16px 18px 8px}
        .cmptitle{font-weight:700;font-size:15px;color:var(--text);margin-right:auto}
        .cmpsave,.cmpback{cursor:pointer;color:var(--muted);display:inline-flex;align-items:center}
        .cmpsave:hover{color:var(--accent)}.cmpback{font-size:14px;font-weight:700}.cmpback:hover{color:var(--text)}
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
        .heatchip{position:fixed;top:12px;left:50%;transform:translateX(-50%);background:var(--danger);color:#fff;font-size:12px;font-weight:700;padding:7px 13px;border-radius:9px;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.4);z-index:6}
        /* accessibility overlay */
        .a11y{position:fixed;pointer-events:none;border:1.5px solid;border-radius:2px}
        .a11y.err{border-color:var(--danger);background:rgba(220,38,38,.06)}
        .a11y.head{border-color:var(--sec);background:rgba(34,211,238,.06)}
        .a11ylab{position:absolute;top:0;left:0;transform:translateY(-100%);font-size:9px;font-weight:800;letter-spacing:.02em;padding:2px 5px;border-radius:5px 5px 5px 0;white-space:nowrap;font-family:"Geist Mono Variable",ui-monospace,Menlo,monospace}
        .a11y.err .a11ylab{background:var(--danger);color:#fff}.a11y.head .a11ylab{background:var(--sec);color:#05222a}
        .a11ychip{position:fixed;top:12px;left:50%;transform:translateX(-50%);background:var(--sec);color:#05222a;font-size:12px;font-weight:700;padding:7px 13px;border-radius:9px;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.4);z-index:6}
      `;
      fill = document.createElement("div"); fill.className = "fill"; fill.style.display = "none";
      outline = document.createElement("div"); outline.className = "outline"; outline.style.display = "none";
      outlineB = document.createElement("div"); outlineB.className = "outlineB"; outlineB.style.display = "none";
      mlabel = document.createElement("div"); mlabel.className = "mlabel"; mlabel.style.display = "none";
      freezeTag = document.createElement("div"); freezeTag.className = "freeze"; freezeTag.style.display = "none"; freezeTag.textContent = "❄ FROZEN · click to pin";
      card = document.createElement("div"); card.className = "card"; card.style.display = "none";
      card.addEventListener("mousedown", onDragStart);
      legendCard = document.createElement("div"); legendCard.className = "legendcard"; legendCard.style.display = "none";
      shadow.append(style, fill, outline, outlineB, mlabel, freezeTag, card, legendCard);
      document.documentElement.appendChild(host);
      applyTheme();
    }

    function onDragStart(e: MouseEvent) {
      if (!locked || !card) return;
      if (!(e.target as HTMLElement).closest(".hd")) return; // drag only by the header
      dragging = true;
      const r = card.getBoundingClientRect();
      dragDX = e.clientX - r.left; dragDY = e.clientY - r.top;
      e.preventDefault();
      document.addEventListener("mousemove", onDragMove, true);
      document.addEventListener("mouseup", onDragEnd, true);
    }
    function onDragMove(e: MouseEvent) {
      if (!dragging || !card) return;
      card.style.left = Math.max(0, Math.min(e.clientX - dragDX, innerWidth - 60)) + "px";
      card.style.top = Math.max(0, Math.min(e.clientY - dragDY, innerHeight - 40)) + "px";
      e.preventDefault();
    }
    function onDragEnd() {
      dragging = false;
      document.removeEventListener("mousemove", onDragMove, true);
      document.removeEventListener("mouseup", onDragEnd, true);
    }

    function applyTheme() {
      if (!host) return;
      const p = PALETTE[settings?.theme === "light" ? "light" : "dark"];
      // set on the shadow host so ALL overlay elements (card, measure label) inherit
      for (const k in p) host.style.setProperty("--" + k, p[k]);
      host.style.setProperty("--grid", (settings?.gridBase || 8) + "px");
    }

    function identify(el: Element) {
      const tag = el.tagName.toLowerCase();
      const map: Record<string, string> = { button: "Button", a: "Link", input: "Input", textarea: "Input", select: "Select", img: "Image", svg: "Icon", nav: "Nav", ul: "List", ol: "List", li: "List item", label: "Label", p: "Text", span: "Text", h1: "Heading", h2: "Heading", h3: "Heading", h4: "Heading", section: "Section", header: "Header", footer: "Footer", form: "Form", table: "Table" };
      let kind = map[tag] || tag;
      if (el.getAttribute("role") === "button") kind = "Button";
      const cls = (el.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map((c) => "." + c).join("");
      const label = (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 42);
      return { kind, cls, label };
    }

    function paint(el: Element) {
      if (forcedEl && forcedEl !== el) revertForce(); // restore previous when inspecting a different element
      current = el;
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      const pf = (v: string) => Math.round(parseFloat(v) || 0); // hidden/0-size els return "" → guard NaN
      const p = [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(pf);
      const m = [cs.marginTop, cs.marginRight, cs.marginBottom, cs.marginLeft].map(pf);
      // While simulating an interaction state, hide the highlight so the element's
      // true look is unobstructed; otherwise show the slim green highlight.
      const showHL = !forcedState;
      outline?.classList.remove("cmp"); outlineB?.classList.remove("cmp"); // normal hover/pin = solid outline (compare adds the dotted style)
      if (fill) { fill.style.display = showHL ? "block" : "none"; Object.assign(fill.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" }); }
      if (outline) { outline.style.display = showHL ? "block" : "none"; Object.assign(outline.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" }); }
      const wasHidden = card?.style.display === "none";
      // Re-rendering rebuilds .scroll from scratch, which would reset its scrollTop to 0
      // (the "jump to top" on collapse / on page-scroll repaints). Preserve it when the
      // SAME element is being re-rendered; reset to top only when switching elements.
      const prevTop = lastPainted === el ? ((card?.querySelector(".scroll") as HTMLElement | null)?.scrollTop ?? 0) : 0;
      renderCard(inspect(el, tokens, { aaa: settings?.contrastLevel === "AAA" }), identify(el), p, m, Math.round(r.width), Math.round(r.height));
      const sc = card?.querySelector(".scroll") as HTMLElement | null;
      if (sc && prevTop) sc.scrollTop = prevTop;
      lastPainted = el;
      if (card) {
        card.style.display = spacingOn ? "none" : "flex"; // hide the popover while measuring spacing so it doesn't cover the gaps
        card.style.pointerEvents = locked ? "auto" : "none"; card.classList.toggle("pinned", locked); // ghost while hovering → inspect through it; solid + draggable when pinned
        if (wasHidden && !spacingOn) { card.classList.remove("in"); void card.offsetWidth; card.classList.add("in"); } // replay entrance only when newly shown
      }
      if (el.tagName.toLowerCase() === "img") requestImgInfo(el as HTMLImageElement); // fetch palette (if needed) + true format via background
      if (spacingOn) drawSpacing();
      drawGaps(); // paint flex/grid gutters if this element is a flex/grid container
    }

    // One nested ring (margin/padding) with per-side strong/grey borders + centred numbers.
    const ring = (v: number[], cls: string, label: string, inner: string) => {
      const side = (n: number) => (n > 0 ? "var(--text)" : "var(--border)");
      const oc = (n: number) => (n > 0 ? "on" : "off");
      const st = `border-top-color:${side(v[0])};border-right-color:${side(v[1])};border-bottom-color:${side(v[2])};border-left-color:${side(v[3])}`;
      return `<div class="ring ${cls}" style="${st}"><span class="blabel">${label}</span>` +
        `<span class="bn t ${oc(v[0])}">${v[0]}</span><span class="bn r ${oc(v[1])}">${v[1]}</span><span class="bn b ${oc(v[2])}">${v[2]}</span><span class="bn l ${oc(v[3])}">${v[3]}</span>` +
        inner + `</div>`;
    };

    function crumbsHtml(): string {
      crumbEls = [];
      let a = current?.parentElement || null;
      while (a && a !== document.documentElement && crumbEls.length < 4) { crumbEls.unshift(a); a = a.parentElement; }
      const parts = crumbEls.map((e, i) => `<span class="crumb" data-ci="${i}">${e.tagName.toLowerCase()}</span>`);
      parts.push(`<span class="crumb cur">${current?.tagName.toLowerCase()}</span>`);
      const kids = current ? current.childElementCount : 0;
      let html = parts.join('<span class="sep">›</span>');
      if (kids > 0) html += `<span class="sep">›</span><span class="kids">${kids} ${kids === 1 ? "child" : "children"}</span>`;
      if (history.length) html = `<span class="hback" data-back title="Back to previous element">‹ back</span>` + html;
      return html;
    }
    function legendHtml(): string {
      const rows: [string, string][] = [
        ["Click", "pin / unpin element"], ["Shift-hold", "freeze target (precise click)"], ["↑ ↓", "climb to parent / child"], ["‹ back", "previous element"],
        [`${MOD}-hover`, "measure gap to another"], ["G", "toggle 8px grid"], ["S", "spacing to neighbours"], ["Compare", "diff two elements"], ["Esc", "stop inspecting"],
      ];
      return `<div class="lgtitle">Help · shortcuts</div><div class="legend">${rows.map(([k, v]) => `<div class="lgrow"><span class="lgk">${esc(k)}</span><span class="lgv">${esc(v)}</span></div>`).join("")}</div>`;
    }
    function positionLegend() {
      if (!legendCard || !card) return;
      const cr = card.getBoundingClientRect(), w = 304, gap = 10;
      let x = cr.right + gap; if (x + w > innerWidth) x = cr.left - w - gap; if (x < 8) x = 8;
      let y = cr.top; const lh = legendCard.offsetHeight || 280; if (y + lh > innerHeight) y = Math.max(8, innerHeight - lh - 8);
      legendCard.style.left = x + "px"; legendCard.style.top = y + "px";
    }
    function toggleLegend() {
      if (!legendCard) return;
      legendOpen = !legendOpen;
      if (!legendSeen) { legendSeen = true; try { chrome.storage.local.set({ specter_legendSeen: true }); } catch {} }
      if (legendOpen) { legendCard.innerHTML = legendHtml(); legendCard.style.display = "block"; positionLegend(); }
      else legendCard.style.display = "none";
      if (current) paint(current); // refresh the ? active state
    }
    // 8px spacing grid overlay (toggle with G)
    function toggleGrid() {
      gridOn = !gridOn;
      if (!host) buildUI();
      if (gridOn) {
        if (!gridLayer && host?.shadowRoot) { gridLayer = document.createElement("div"); gridLayer.className = "gridl"; host.shadowRoot.prepend(gridLayer); } // behind the card
        if (gridLayer) gridLayer.style.display = "block";
      } else if (gridLayer) gridLayer.style.display = "none";
    }
    // Gap-to-neighbours overlay (toggle with S): labelled distance lines from the
    // current element to its nearest sibling on each side — Figma-style spacing.
    function toggleSpacing() {
      spacingOn = !spacingOn;
      if (!host) buildUI();
      if (!spacingLayer && host?.shadowRoot) { spacingLayer = document.createElement("div"); spacingLayer.style.cssText = "position:fixed;inset:0;pointer-events:none"; host.shadowRoot.appendChild(spacingLayer); }
      if (spacingOn) { drawSpacing(); if (card) card.style.display = "none"; } // hide popover, show only the gap lines
      else { if (spacingLayer) spacingLayer.innerHTML = ""; if (current) paint(current); } // bring the popover back
    }
    function drawSpacing() {
      if (!spacingLayer) return;
      if (!spacingOn || !current) { spacingLayer.innerHTML = ""; return; }
      const r = current.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) { spacingLayer.innerHTML = ""; return; }
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const vline = (x: number, y1: number, y2: number, g: number) => `<div class="gapline" style="left:${x - 0.5}px;top:${Math.min(y1, y2)}px;width:1px;height:${Math.abs(y2 - y1)}px"></div><div class="gaplabel" style="left:${x}px;top:${(y1 + y2) / 2}px">${Math.round(g)}</div>`;
      const hline = (x1: number, x2: number, y: number, g: number) => `<div class="gapline" style="left:${Math.min(x1, x2)}px;top:${y - 0.5}px;height:1px;width:${Math.abs(x2 - x1)}px"></div><div class="gaplabel" style="left:${(x1 + x2) / 2}px;top:${y}px">${Math.round(g)}</div>`;
      const overlapX = (b: DOMRect) => b.left < r.right - 1 && b.right > r.left + 1, overlapY = (b: DOMRect) => b.top < r.bottom - 1 && b.bottom > r.top + 1;
      let up: number | null = null, dn: number | null = null, lf: number | null = null, rt: number | null = null;
      let upY = 0, dnY = 0, lfX = 0, rtX = 0;
      // Nearest visible element on each side — ANY element, not just DOM siblings
      // (skip self, the overlay, and our own ancestors/descendants which "contain" us).
      const all = document.querySelectorAll("body *");
      const cap = Math.min(all.length, 4000);
      for (let i = 0; i < cap; i++) {
        const el = all[i];
        if (el === current || el === host || current.contains(el) || el.contains(current)) continue;
        const b = el.getBoundingClientRect();
        if (b.width < 1 || b.height < 1) continue; // hidden / zero-size
        if (b.bottom <= r.top + 1 && overlapX(b)) { const g = r.top - b.bottom; if (up == null || g < up) { up = g; upY = b.bottom; } }
        if (b.top >= r.bottom - 1 && overlapX(b)) { const g = b.top - r.bottom; if (dn == null || g < dn) { dn = g; dnY = b.top; } }
        if (b.right <= r.left + 1 && overlapY(b)) { const g = r.left - b.right; if (lf == null || g < lf) { lf = g; lfX = b.right; } }
        if (b.left >= r.right - 1 && overlapY(b)) { const g = b.left - r.right; if (rt == null || g < rt) { rt = g; rtX = b.left; } }
      }
      let html = "";
      if (up != null && up >= 1) html += vline(cx, upY, r.top, up);
      if (dn != null && dn >= 1) html += vline(cx, r.bottom, dnY, dn);
      if (lf != null && lf >= 1) html += hline(lfX, r.left, cy, lf);
      if (rt != null && rt >= 1) html += hline(r.right, rtX, cy, rt);
      spacingLayer.innerHTML = html || `<div class="gaplabel" style="left:${Math.min(Math.max(40, cx), innerWidth - 40)}px;top:${Math.max(10, r.top - 14)}px">no adjacent elements</div>`;
    }

    // Flex/grid GAP visualiser — paints the real gutter regions on the page so you
    // see exactly where the gap is (Chrome-style), not just a number.
    function ensureGapLayer() {
      if (!host?.shadowRoot) return;
      if (!gapLayer) { gapLayer = document.createElement("div"); gapLayer.style.cssText = "position:fixed;inset:0;pointer-events:none"; host.shadowRoot.insertBefore(gapLayer, card); }
    }
    function drawGaps() {
      ensureGapLayer();
      if (!gapLayer) return;
      if (!current || !gapsOn) { gapLayer.innerHTML = ""; return; }
      // The container whose gutters we draw: the current element if it's a gap box,
      // else the nearest flex/grid-with-gap ancestor — so hovering an ITEM still shows the gaps.
      const container = gapHost(current);
      if (!container) { gapLayer.innerHTML = ""; return; }
      const cs = getComputedStyle(container);
      const cg = Math.round(parseFloat(cs.columnGap) || 0), rg = Math.round(parseFloat(cs.rowGap) || 0);
      if (!cg && !rg) { gapLayer.innerHTML = ""; return; }
      // Only in-flow children participate in flex/grid gap — skip absolute/fixed ones
      // (an out-of-flow child sitting between siblings would paint a phantom gutter).
      const kids = Array.from(container.children)
        .filter((c) => { if (!isVis(c)) return false; const pos = getComputedStyle(c).position; return pos !== "absolute" && pos !== "fixed"; })
        .slice(0, 120).map((c) => c.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
      if (kids.length < 2) { gapLayer.innerHTML = ""; return; }
      // Cap on how big a gutter we'll call a "gap" — guards against justify/align
      // distributing huge empty space (space-between) which isn't the CSS gap.
      const maxG = Math.max(cg, rg) * 3 + 12;
      // A gap label always renders (even on hairline gaps); the pill sits on the
      // gutter centre and is readable because it carries its own background.
      const rect = (x: number, y: number, w: number, h: number, val: number) =>
        `<div class="gapfill" style="left:${x}px;top:${y}px;width:${Math.max(w, 0.5)}px;height:${Math.max(h, 0.5)}px"></div>` +
        `<div class="gaplabel" style="left:${x + w / 2}px;top:${y + h / 2}px">${Math.round(val)}</div>`;
      // Group children into visual rows by vertical overlap (handles wrapping).
      const rowsArr: DOMRect[][] = [];
      for (const r of [...kids].sort((a, b) => a.top - b.top || a.left - b.left)) {
        const row = rowsArr.find((rw) => r.top < rw[0].bottom - 2 && r.bottom > rw[0].top + 2);
        if (row) row.push(r); else rowsArr.push([r]);
      }
      let html = "";
      // Column gaps: the gutter between each adjacent pair within a row.
      if (cg) for (const row of rowsArr) {
        row.sort((a, b) => a.left - b.left);
        for (let i = 0; i < row.length - 1; i++) {
          const a = row[i], b = row[i + 1], w = b.left - a.right;
          if (w < 0.5 || w > maxG) continue;
          const top = Math.max(a.top, b.top), h = Math.min(a.bottom, b.bottom) - top;
          if (h > 1) html += rect(a.right, top, w, h, w);
        }
      }
      // Row gaps: the gutter between adjacent rows (using each row's combined band).
      if (rg && rowsArr.length > 1) {
        const bands = rowsArr
          .map((row) => ({ top: Math.min(...row.map((r) => r.top)), bottom: Math.max(...row.map((r) => r.bottom)), left: Math.min(...row.map((r) => r.left)), right: Math.max(...row.map((r) => r.right)) }))
          .sort((a, b) => a.top - b.top);
        for (let i = 0; i < bands.length - 1; i++) {
          const a = bands[i], b = bands[i + 1], h = b.top - a.bottom;
          if (h < 0.5 || h > maxG) continue;
          const left = Math.max(a.left, b.left), w = Math.min(a.right, b.right) - left;
          if (w > 1) html += rect(left, a.bottom, w, h, h);
        }
      }
      gapLayer.innerHTML = html;
    }
    const imgPalCache = new Map<string, string[] | null>(); // by src
    const PALCOPY = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
    const swatches = (pal: string[]) => `<div class="sws">${pal.map((c) => `<span class="sw2" data-val="${c}" data-tip="${c}" style="background:${c}"></span>`).join("")}</div><button class="palcopy" data-palcopy="${pal.join(" ")}" data-tip="Copy all">${PALCOPY}</button>`;
    // Colours used in an inline SVG / icon — read fill+stroke of the whole icon.
    function svgPalette(el: Element): string[] {
      const root = el.tagName.toLowerCase() === "svg" ? el : (el.closest("svg") || el);
      const set = new Set<string>();
      const nodes: Element[] = [root, ...Array.from(root.querySelectorAll("*"))];
      for (const n of nodes) {
        const cs = getComputedStyle(n);
        for (const v of [cs.fill, cs.stroke]) {
          if (v && v !== "none" && !/rgba?\(0,\s*0,\s*0,\s*0\)|transparent/.test(v)) set.add(normalizeHex(v));
        }
        if (set.size >= 8) break;
      }
      return Array.from(set).slice(0, 8);
    }
    function paletteHtml(): string {
      if (!current) return "";
      // inline SVG / icon → fill+stroke palette (no network needed)
      if (current instanceof SVGElement) {
        const pal = svgPalette(current);
        return pal.length ? `<div class="palette"><span class="plbl">Colours</span>${swatches(pal)}</div>` : "";
      }
      if (current.tagName.toLowerCase() !== "img") return "";
      const img = current as HTMLImageElement;
      const src = img.currentSrc || img.src;
      // 1) same-origin fast path (no network)
      const local = imgPalette(img);
      if (local && local.length) return `<div class="palette"><span class="plbl">Colours</span>${swatches(local)}</div>`;
      // 2) cached background result
      const cached = imgPalCache.get(src);
      if (cached && cached.length) return `<div class="palette"><span class="plbl">Colours</span>${swatches(cached)}</div>`;
      if (cached === null) return `<div class="palette"><span class="plbl">Colours</span><span class="hint">can't read this image</span></div>`;
      // 3) not fetched yet → placeholder; paint() kicks off the background fetch
      return `<div class="palette" data-imgpal="1"><span class="plbl">Colours</span><span class="hint">reading colours…</span></div>`;
    }
    const imgFmtCache = new Map<string, string | null>(); // src -> real format from MIME
    // Fetch a cross-origin image's palette + true format via the background, then patch the card.
    function requestImgInfo(img: HTMLImageElement) {
      const src = img.currentSrc || img.src;
      if (imgPalCache.has(src)) { patchImg(img, src); return; }
      if (!ctxAlive()) return;
      chrome.runtime.sendMessage({ type: "imgInfo", url: src }, (r: { palette: string[] | null; fmt: string | null }) => {
        if (chrome.runtime.lastError || !r) { imgPalCache.set(src, null); imgFmtCache.set(src, null); return; }
        imgPalCache.set(src, r.palette && r.palette.length ? r.palette : null);
        imgFmtCache.set(src, r.fmt);
        patchImg(img, src);
      });
    }
    function patchImg(img: HTMLImageElement, src: string) {
      if (!card || current !== img) return; // moved on already
      const pal = imgPalCache.get(src);
      const slot = card.querySelector(".palette[data-imgpal]") as HTMLElement | null;
      if (slot) {
        slot.removeAttribute("data-imgpal");
        slot.innerHTML = pal && pal.length ? `<span class="plbl">Colours</span>${swatches(pal)}` : `<span class="plbl">Colours</span><span class="hint">can't read this image</span>`;
      }
      const fmt = imgFmtCache.get(src);
      const frow = card.querySelector('.row[data-row="Format"] .val') as HTMLElement | null;
      if (fmt && frow) { frow.textContent = fmt; frow.closest(".row")?.setAttribute("data-val", fmt); }
    }
    const IC = {
      code: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/></svg>',
      braces: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1"/></svg>',
      img: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></svg>',
      dl: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>',
      eye: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22l1-4L14 7l3 3L6 21l-4 1zM15 6l3 3M14 4l6 6-2 2-6-6z"/></svg>',
      cam: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
      tw: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 7c2-3 4-3 5 0 .8 2.4 2.2 2.7 4.5 1.5-2 3-4 3-5 0-.8-2.4-2.2-2.7-4.5-1.5zM3 13c2-3 4-3 5 0 .8 2.4 2.2 2.7 4.5 1.5-2 3-4 3-5 0C6.7 12.1 5.3 11.8 3 13z"/></svg>',
      diff: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/></svg>',
      zap: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/></svg>',
    };
    const btn = (cp: string, ic: string, tip: string) => `<button class="cpy" data-cp="${cp}" data-tip="${tip}">${ic}</button>`;
    function footerActions(tag: string): string {
      const eye = btn("eye", IC.eye, "Pick colour");
      if (tag === "img") return eye + btn("dl", IC.dl, "Save original · full res") + btn("webp", IC.zap, "Save as WebP · optimized") + btn("png", IC.img, "Copy to clipboard") + btn("shot", IC.cam, "Screenshot · full element");
      if (tag === "svg") return eye + btn("svgdl", IC.dl, "Save SVG file") + btn("svgcopy", IC.code, "Copy SVG markup") + btn("shot", IC.cam, "Screenshot · full element");
      return eye + btn("shot", IC.cam, "Screenshot · full element") + btn("css", IC.code, "Copy CSS") + btn("tok", IC.braces, "Copy tokens") + btn("tw", IC.tw, "Copy Tailwind") + (locked ? btn("cmp", IC.diff, "Compare to…") : "");
    }

    function renderCard(rep: Report, id: { kind: string; cls: string; label: string }, p: number[], m: number[], w: number, h: number) {
      if (!card) return;
      const COPY = '<svg class="cpic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
      const rowFor = (c: any) => {
        const parts = String(c.value).split(" → ");
        const main = parts[0];
        const sug = parts.length > 1 ? `<span class="sug" title="Closest match on your design system — use this instead">→ ${esc(parts.slice(1).join(" → "))}</span>` : "";
        const hx = main.match(/#[0-9a-fA-F]{6}\b/); // any value carrying a colour gets a live swatch chip
        const dot = hx ? `<span class="cdot" style="background:${hx[0]}"></span>` : "";
        return `<div class="row" data-row="${esc(c.label)}" data-val="${esc(main)}"><span class="lbl">${c.label}</span><span class="val v-${c.status}">${dot}${esc(main)}${sug}</span>${COPY}</div>`;
      };
      // "Layout" is rendered as its own zone fused to the box model (below), so it's not in this list.
      const LAYOUT_LABELS = ["display", "flex-direction", "flex-wrap", "grid-auto-flow", "grid-template-columns", "gap", "justify-content", "align-items", "In layout", "Parent gap", "align-self"];
      const SECTIONS: [string, string[]][] = [
        ["Type", ["Font size", "Weight", "Line height", "Font family", "Letter sp.", "Transform"]],
        ["Colour", ["Text colour", "Background", "Contrast"]],
        ["Border", ["Border", "Border top", "Border right", "Border bottom", "Border left", "Shadow", "Outline", "::before line", "::after line"]],
        ["Shape", ["Radius"]],
        ["Image", ["Format", "Natural", "Displayed", "Scaling", "Source"]],
        ["Accessibility", ["Tap target", "A11y name", "Alt text"]],
        ["DOM", ["Component", "Selector", "XPath"]],
      ];
      const known = [...SECTIONS.flatMap((s) => s[1]), ...LAYOUT_LABELS];
      let rows = "";
      for (const [name, labels] of SECTIONS) {
        const grp = rep.checks.filter((c) => labels.includes(c.label));
        if (!grp.length) continue;
        const c = collapsed.has(name);
        const chev = `<svg class="chev${c ? " c" : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`;
        rows += `<div class="sec" data-sec="${name}">${name}${chev}</div>` + (c ? "" : grp.map(rowFor).join(""));
      }
      const rest = rep.checks.filter((c) => !known.includes(c.label));
      if (rest.length) rows += rest.map(rowFor).join("");
      const tokBadge = rep.tokenTotal > 0 ? (rep.tokenOn === rep.tokenTotal ? `<span class="tok good">✓ on system</span>` : `<span class="tok bad">${rep.tokenTotal - rep.tokenOn} off-token</span>`) : "";
      const IINFO = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
      // Box model declares what this element IS. Flex/grid get an accent badge; everything else shows its raw display.
      const isFG = /flex|grid/.test(rep.display);
      const bmBadge = `<span class="bmbadge ${isFG ? "fg" : ""}">${esc(/grid/.test(rep.display) ? "grid" : /flex/.test(rep.display) ? "flex" : rep.display)}</span>`;
      const GLY: Record<string, string> = { row: "→", "row-reverse": "←", column: "↓", "column-reverse": "↑", grid: "▦" };
      const flowGly = rep.flow ? `<span class="flowg" data-tip="Flow direction of this container's children">${GLY[rep.flow] || ""}</span>` : "";
      // Layout zone — fused under the box model (the box model is THIS element; layout is how it arranges its children).
      const lrows = rep.checks.filter((c) => LAYOUT_LABELS.includes(c.label));
      const EYE_ON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>';
      const EYE_OFF = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/></svg>';
      const gapTog = rep.hasGap ? `<span class="gtog ${gapsOn ? "on" : ""}" data-gaps data-tip="${gapsOn ? "Hide" : "Show"} gap regions on the page">${gapsOn ? EYE_ON : EYE_OFF}Gaps</span>` : "";
      const layoutZone = lrows.length ? `<div class="zlbl lz">Layout${gapTog}</div><div class="lzone">${lrows.map(rowFor).join("")}</div>` : "";
      card.innerHTML = `
        <div class="fhead">
          <div class="hd"><span class="kind">${esc(id.kind)}</span>${id.cls ? `<span class="cls">${esc(id.cls)}</span>` : ""}${tokBadge}${locked ? '<span class="pin">PINNED</span>' : ""}<span class="hhelp${legendOpen ? " on" : ""}" data-help data-tip="Help · shortcuts">?</span></div>
          ${id.label ? `<div class="sub">“${esc(id.label)}”</div>` : ""}
          <div class="crumbs">${crumbsHtml()}</div>
        </div>
        <div class="scroll">
          <div class="states"><span class="hint">Simulate</span><span class="stgroup">
            ${["hover", "focus", "active"].map((s) => `<span class="st ${forcedState === s ? "on" : ""}" data-st="${s}">${s[0].toUpperCase() + s.slice(1)}</span>`).join("")}
          </span></div>
          <div class="zlbl">Box model${bmBadge}</div>
          <div class="bm">${ring(m, "mbox", "Margin", ring(p, "pbox", "Padding", `<div class="cbox">${flowGly}${w} × ${h}<span class="ihint" data-tip="Rendered size — the element's width × height in CSS pixels. Sides with spacing are highlighted; grey sides are zero.">${IINFO}</span></div>`))}</div>
          ${layoutZone}
          ${paletteHtml()}
          ${rows}
        </div>
        <div class="foot ffoot"><span class="hint">${locked ? `${MOD}-hover to measure · G grid` : "click to pin"}</span><span class="cprow">${footerActions(rep.tag)}</span></div>`;
    }

    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

    // Representative palette from raw pixels — true cluster averages ranked by
    // frequency × saturation (matches the background worker's algorithm).
    function paletteFromPixels(d: Uint8ClampedArray): string[] {
      const buckets: Record<number, { r: number; g: number; b: number; n: number; w: number }> = {};
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 128) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
        const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
        const w = 1 + 3 * sat;
        const e = buckets[key] || (buckets[key] = { r: 0, g: 0, b: 0, n: 0, w: 0 });
        e.r += r; e.g += g; e.b += b; e.n++; e.w += w;
      }
      const hex = (r: number, g: number, b: number) => "#" + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
      const ranked = Object.values(buckets).sort((a, b) => b.w - a.w).map((e) => ({ r: e.r / e.n, g: e.g / e.n, b: e.b / e.n }));
      const out: { r: number; g: number; b: number }[] = [];
      for (const c of ranked) {
        if (out.some((o) => Math.abs(o.r - c.r) + Math.abs(o.g - c.g) + Math.abs(o.b - c.b) < 40)) continue;
        out.push(c);
        if (out.length === 6) break;
      }
      return out.map((c) => hex(c.r, c.g, c.b));
    }
    // Same-origin fast path (cross-origin images route through the background).
    function imgPalette(img: HTMLImageElement): string[] | null {
      try {
        const n = 64, c = document.createElement("canvas"); c.width = n; c.height = n;
        const ctx = c.getContext("2d"); if (!ctx) return null;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0, n, n);
        const d = ctx.getImageData(0, 0, n, n).data; // throws on cross-origin (tainted)
        return paletteFromPixels(d);
      } catch { return null; }
    }
    function downloadUrl(url: string, name: string) { const a = document.createElement("a"); a.href = url; a.download = name; a.click(); }
    // Force a real download (not open-in-tab): fetch to a blob first; fall back to a direct link.
    async function download(src: string, name: string) {
      try {
        const r = await fetch(src, { mode: "cors" });
        const u = URL.createObjectURL(await r.blob());
        downloadUrl(u, name); setTimeout(() => URL.revokeObjectURL(u), 2000);
      } catch { downloadUrl(src, name); }
    }
    function copyPng(img: HTMLImageElement) {
      try {
        const c = document.createElement("canvas"); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
        c.getContext("2d")!.drawImage(img, 0, 0);
        c.toBlob((b) => { if (b) (navigator.clipboard as any).write?.([new ClipboardItem({ "image/png": b })]).catch(() => {}); });
      } catch {}
    }
    // Export the compare as a redline PNG: capture the page region spanning A+B
    // with the highlights visible (only the card is hidden), then crop + download.
    function exportRedline() {
      if (!cmpA || !cmpB || !ctxAlive()) return;
      const a = cmpA.getBoundingClientRect(), b = cmpB.getBoundingClientRect();
      const pad = 10;
      const x1 = Math.max(0, Math.min(a.left, b.left) - pad), y1 = Math.max(0, Math.min(a.top, b.top) - pad);
      const x2 = Math.min(innerWidth, Math.max(a.right, b.right) + pad), y2 = Math.min(innerHeight, Math.max(a.bottom, b.bottom) + pad);
      const dpr = window.devicePixelRatio || 1;
      if (card) card.style.visibility = "hidden";
      requestAnimationFrame(() => requestAnimationFrame(() => {
        chrome.runtime.sendMessage({ type: "capture" }, (dataUrl: string | null) => {
          if (card) card.style.visibility = "";
          if (chrome.runtime.lastError || !dataUrl) return;
          const im = new Image();
          im.onload = () => {
            const scale = im.width / window.innerWidth || dpr;
            const sw = Math.max(1, Math.round((x2 - x1) * scale)), sh = Math.max(1, Math.round((y2 - y1) * scale));
            const cv = document.createElement("canvas"); cv.width = sw; cv.height = sh;
            const cx = cv.getContext("2d")!; cx.imageSmoothingEnabled = true; (cx as any).imageSmoothingQuality = "high";
            cx.drawImage(im, x1 * scale, y1 * scale, sw, sh, 0, 0, sw, sh);
            cv.toBlob((bl) => { if (!bl) return; const u = URL.createObjectURL(bl); downloadUrl(u, "redline.png"); setTimeout(() => URL.revokeObjectURL(u), 2000); }, "image/png");
          };
          im.src = dataUrl;
        });
      }));
    }

    // ---- Redline compare ----
    function cmetrics(el: Element) {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      const tr = (v: string) => (!v || /rgba?\(0,\s*0,\s*0,\s*0\)|transparent/.test(v)) ? "—" : normalizeHex(v);
      const n = (v: string) => Math.round(parseFloat(v) || 0);
      return {
        size: `${Math.round(r.width)}×${Math.round(r.height)}`, fs: n(cs.fontSize), fw: parseInt(cs.fontWeight) || 400,
        lh: cs.lineHeight === "normal" ? "auto" : `${n(cs.lineHeight)}`, color: tr(cs.color), bg: tr(cs.backgroundColor),
        rad: `${n(cs.borderTopLeftRadius)}`, pad: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(n).join("·"),
        mar: [cs.marginTop, cs.marginRight, cs.marginBottom, cs.marginLeft].map(n).join("·"), rect: r,
      };
    }
    function armCompare() {
      if (!current) return;
      cmpA = current; cmpArmed = true; comparing = false;
      const fh = card?.querySelector(".foot .hint"); if (fh) fh.textContent = "▶ Click any element to compare with A";
      if (fill) fill.style.outline = ""; // A stays highlighted green
    }
    function exitCompare() {
      comparing = false; cmpArmed = false; const a = cmpA; cmpA = cmpB = null;
      if (outlineB) outlineB.style.display = "none";
      if (a && document.contains(a)) { current = a; locked = true; paint(a); }
    }
    function renderCompare(a: Element, b: Element) {
      if (!card) return;
      comparing = true; cmpArmed = false; cmpA = a; cmpB = b;
      const A = cmetrics(a), B = cmetrics(b), idA = identify(a), idB = identify(b);
      // highlight A (green) + B (indigo)
      if (fill) fill.style.display = "none"; // compare uses thick dotted outlines only, no fill
      if (outline) { outline.style.display = "block"; outline.classList.add("cmp"); Object.assign(outline.style, { left: A.rect.left + "px", top: A.rect.top + "px", width: A.rect.width + "px", height: A.rect.height + "px" }); }
      if (outlineB) { outlineB.style.display = "block"; outlineB.classList.add("cmp"); outlineB.style.outlineColor = ""; Object.assign(outlineB.style, { left: B.rect.left + "px", top: B.rect.top + "px", width: B.rect.width + "px", height: B.rect.height + "px" }); }
      if (mlabel) mlabel.style.display = "none";
      const hGap = B.rect.left >= A.rect.right ? Math.round(B.rect.left - A.rect.right) : A.rect.left >= B.rect.right ? Math.round(A.rect.left - B.rect.right) : 0;
      const vGap = B.rect.top >= A.rect.bottom ? Math.round(B.rect.top - A.rect.bottom) : A.rect.top >= B.rect.bottom ? Math.round(A.rect.top - B.rect.bottom) : 0;
      const row = (label: string, av: any, bv: any) => {
        const diff = String(av) !== String(bv);
        return `<div class="crow${diff ? " diff" : ""}"><span class="cl">${label}</span><span class="ca">${esc(String(av))}</span><span class="cb">${esc(String(bv))}</span></div>`;
      };
      card.innerHTML = `
        <div class="fhead">
          <div class="cmphd"><span class="cmptitle">Compare</span><span class="cmpsave" data-cmpsave title="Save redline PNG">${IC.dl}</span><span class="cmpback" data-cmpx title="Exit">✕</span></div>
          <div class="cmpleg"><span><i style="background:var(--accent)"></i>A · ${esc(idA.kind)}</span><span><i style="background:var(--warn)"></i>B · ${esc(idB.kind)}</span></div>
        </div>
        <div class="scroll">
          <div class="crow"><span class="cl">Gap</span><span class="ca">↔ ${hGap}px</span><span class="cb">↕ ${vGap}px</span></div>
          ${row("Size", A.size, B.size)}
          ${row("Font", A.fs, B.fs)}
          ${row("Weight", A.fw, B.fw)}
          ${row("Line h", A.lh, B.lh)}
          ${row("Text", A.color, B.color)}
          ${row("Bg", A.bg, B.bg)}
          ${row("Radius", A.rad, B.rad)}
          ${row("Padding", A.pad, B.pad)}
          ${row("Margin", A.mar, B.mar)}
        </div>
        <div class="foot ffoot"><span class="hint">amber = differs · Esc to exit</span></div>`;
      card.style.display = "flex"; card.style.pointerEvents = "auto"; card.classList.add("pinned");
    }

    // ---- Off-token heatmap ----
    function ensureHeatLayer() {
      if (!host) buildUI();
      if (!heatLayer && host?.shadowRoot) { heatLayer = document.createElement("div"); heatLayer.style.cssText = "position:fixed;inset:0;pointer-events:none"; host.shadowRoot.appendChild(heatLayer); }
    }
    const hasDirectText = (el: Element) => { for (const n of Array.from(el.childNodes)) if (n.nodeType === 3 && n.textContent && n.textContent.trim()) return true; return false; };
    function scanHeatmap() {
      ensureHeatLayer();
      const hexes = new Set(Object.values(tokens.colors).map(normalizeHex));
      const sizes = new Set(tokens.fontSizes);
      heatEls = [];
      const all = document.querySelectorAll("body *");
      const cap = Math.min(all.length, 2500);
      for (let i = 0; i < cap && heatEls.length < 400; i++) {
        const el = all[i]; if (el === host) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none") continue;
        let off = false;
        const bg = cs.backgroundColor, bgOpaque = bg && !/rgba?\(0,\s*0,\s*0,\s*0\)|transparent/.test(bg);
        if (hexes.size) {
          if (bgOpaque && !hexes.has(normalizeHex(bg))) off = true;
          if (!off && hasDirectText(el) && !hexes.has(normalizeHex(cs.color))) off = true;
        }
        if (!off && sizes.size && hasDirectText(el) && !sizes.has(Math.round(parseFloat(cs.fontSize) || 0))) off = true;
        if (off) { const r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0) heatEls.push(el); }
      }
      positionHeat();
    }
    function positionHeat() {
      if (!heatLayer) return;
      heatLayer.innerHTML = `<div class="heatchip">${heatEls.length} off-token element${heatEls.length === 1 ? "" : "s"}</div>` + heatEls.map(() => '<div class="heat"></div>').join("");
      const divs = heatLayer.querySelectorAll(".heat");
      heatEls.forEach((el, i) => { const r = el.getBoundingClientRect(); const d = divs[i] as HTMLElement; if (!d) return; Object.assign(d.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" }); });
    }
    const heatScroll = () => { if (heatRaf) cancelAnimationFrame(heatRaf); heatRaf = requestAnimationFrame(positionHeat); };
    const heatResize = () => { if (heatRaf) cancelAnimationFrame(heatRaf); heatRaf = requestAnimationFrame(scanHeatmap); };
    function setHeat(on: boolean) {
      if (on) { ensureHeatLayer(); scanHeatmap(); window.addEventListener("scroll", heatScroll, true); window.addEventListener("resize", heatResize, true); }
      else { window.removeEventListener("scroll", heatScroll, true); window.removeEventListener("resize", heatResize, true); if (heatLayer) heatLayer.innerHTML = ""; heatEls = []; }
    }

    // ---- Accessibility overlay ----
    function ensureA11yLayer() {
      if (!host) buildUI();
      if (!a11yLayer && host?.shadowRoot) { a11yLayer = document.createElement("div"); a11yLayer.style.cssText = "position:fixed;inset:0;pointer-events:none"; host.shadowRoot.appendChild(a11yLayer); }
    }
    const isVis = (el: Element) => { const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none") return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    function inputLabelled(el: Element): boolean {
      const id = (el as HTMLElement).id;
      try { if (id && document.querySelector(`label[for="${CSS.escape(id)}"]`)) return true; } catch {}
      if (el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.getAttribute("title")) return true;
      if (el.closest("label")) return true;
      return false;
    }
    function scanA11y() {
      ensureA11yLayer();
      a11yEls = [];
      let prev = 0;
      document.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach((h) => {
        if (!isVis(h)) return;
        const lvl = +h.tagName[1];
        if (prev && lvl - prev > 1) a11yEls.push({ el: h, label: `H${lvl} ⚠ skipped H${prev + 1}`, sev: "err" });
        else a11yEls.push({ el: h, label: `H${lvl}`, sev: "head" });
        prev = lvl;
      });
      document.querySelectorAll("img").forEach((im) => { if (isVis(im) && im.getAttribute("alt") == null) a11yEls.push({ el: im, label: "no alt", sev: "err" }); });
      document.querySelectorAll("input,select,textarea").forEach((f) => { const t = (f as HTMLInputElement).type; if (["hidden", "submit", "button", "image", "reset"].includes(t)) return; if (isVis(f) && !inputLabelled(f)) a11yEls.push({ el: f, label: "no label", sev: "err" }); });
      document.querySelectorAll("button,a,[role=button]").forEach((b) => { if (!isVis(b)) return; const name = (b.getAttribute("aria-label") || b.getAttribute("title") || b.textContent || "").trim(); if (!name && !b.querySelector("img[alt]:not([alt=''])")) a11yEls.push({ el: b, label: "no name", sev: "err" }); });
      if (a11yEls.length > 400) a11yEls = a11yEls.slice(0, 400);
      positionA11y();
    }
    function positionA11y() {
      if (!a11yLayer) return;
      const errs = a11yEls.filter((x) => x.sev === "err").length, heads = a11yEls.filter((x) => x.sev === "head").length;
      a11yLayer.innerHTML = `<div class="a11ychip">${errs} a11y issue${errs === 1 ? "" : "s"} · ${heads} headings</div>` + a11yEls.map((x) => `<div class="a11y ${x.sev}"><span class="a11ylab">${esc(x.label)}</span></div>`).join("");
      const divs = a11yLayer.querySelectorAll(".a11y");
      a11yEls.forEach((x, i) => { const r = x.el.getBoundingClientRect(); const d = divs[i] as HTMLElement; if (!d) return; Object.assign(d.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" }); });
    }
    const a11yScroll = () => { if (a11yRaf) cancelAnimationFrame(a11yRaf); a11yRaf = requestAnimationFrame(positionA11y); };
    const a11yResize = () => { if (a11yRaf) cancelAnimationFrame(a11yRaf); a11yRaf = requestAnimationFrame(scanA11y); };
    function setA11y(on: boolean) {
      if (on) { ensureA11yLayer(); scanA11y(); window.addEventListener("scroll", a11yScroll, true); window.addEventListener("resize", a11yResize, true); }
      else { window.removeEventListener("scroll", a11yScroll, true); window.removeEventListener("resize", a11yResize, true); if (a11yLayer) a11yLayer.innerHTML = ""; a11yEls = []; }
    }

    let reposRaf = 0;
    const reposNow = () => {
      if (!ctxAlive()) return;
      if (comparing && cmpA && cmpB) { if (document.contains(cmpA) && document.contains(cmpB)) renderCompare(cmpA, cmpB); return; }
      if (current && document.contains(current)) paint(current);
      if (heatOn) positionHeat();
      if (spacingOn) drawSpacing();
      if (legendOpen) positionLegend();
    };
    const reposition = (e?: Event) => {
      // Capture-phase scroll also catches the popover's OWN inner scroll (retargeted to
      // the shadow host). Ignore those — repainting mid-scroll made the content jump.
      if (e && e.type === "scroll" && host && e.target === host) return;
      if (reposRaf) cancelAnimationFrame(reposRaf); reposRaf = requestAnimationFrame(reposNow);
    };

    // Hovering inside an icon lands on a <path>/<g>/<rect> — a designer wants the icon
    // as a unit (its box model, colours, and Save/Copy-SVG actions), so snap any SVG
    // internal up to its nearest <svg> root. Drill into a specific path via the breadcrumb.
    function resolveTarget(el: Element | null): Element | null {
      if (!el) return el;
      const svg = el.closest("svg");
      return svg && svg !== el ? svg : el;
    }
    function onMove(e: MouseEvent) {
      if (!enabled || comparing || cmpArmed || !ctxAlive()) return;
      if (locked) { if (e.altKey && current) measure(e); else clearMeasure(); return; }
      if (e.shiftKey && current) return; // freeze target so you can click/climb precisely on dense layouts
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = resolveTarget(document.elementFromPoint(e.clientX, e.clientY));
        if (!el || el === host || el === current) { positionCard(e); return; }
        paint(el); positionCard(e);
      });
    }
    const onKeyUp = (e: KeyboardEvent) => { if (e.key === "Alt") clearMeasure(); if (e.key === "Shift") hideFreeze(); };

    // Measure: with an element pinned, Alt-hover a second element to see the gap.
    function measure(e: MouseEvent) {
      const b = document.elementFromPoint(e.clientX, e.clientY);
      if (!b || b === host || b === current || !current) { clearMeasure(); return; }
      const A = current.getBoundingClientRect(), B = b.getBoundingClientRect();
      if (outlineB) { outlineB.style.display = "block"; outlineB.classList.remove("cmp"); outlineB.style.outlineColor = "var(--sec)"; Object.assign(outlineB.style, { left: B.left + "px", top: B.top + "px", width: B.width + "px", height: B.height + "px" }); }
      const hGap = B.left >= A.right ? Math.round(B.left - A.right) : A.left >= B.right ? Math.round(A.left - B.right) : 0;
      const vGap = B.top >= A.bottom ? Math.round(B.top - A.bottom) : A.top >= B.bottom ? Math.round(A.top - B.bottom) : 0;
      const idB = identify(b);
      if (mlabel) {
        mlabel.style.display = "block";
        mlabel.innerHTML = `<span class="x">↔ ${hGap}px</span>&nbsp;&nbsp;<span class="x">↕ ${vGap}px</span><div class="s2">to ${esc(idB.kind)}${esc(idB.cls)}</div>`;
        let x = e.clientX + 14, y = e.clientY + 14;
        if (x + 190 > innerWidth) x = e.clientX - 190;
        if (y + 56 > innerHeight) y = e.clientY - 56;
        mlabel.style.left = x + "px"; mlabel.style.top = y + "px";
      }
    }
    const clearMeasure = () => { if (outlineB) outlineB.style.display = "none"; if (mlabel) mlabel.style.display = "none"; };
    // Visual cue while Shift-freezing the target.
    function showFreeze() {
      if (!enabled || locked || comparing || cmpArmed || !current || !freezeTag || !outline) return;
      const r = current.getBoundingClientRect();
      outline.classList.add("frozen");
      freezeTag.style.display = "block"; freezeTag.style.left = Math.max(2, r.left) + "px"; freezeTag.style.top = Math.max(16, r.top) + "px";
    }
    const hideFreeze = () => { if (freezeTag) freezeTag.style.display = "none"; if (outline) outline.classList.remove("frozen"); };

    function copyCss(el: Element): string {
      const cs = getComputedStyle(el);
      const props = ["font-family", "font-size", "font-weight", "line-height", "letter-spacing", "text-transform", "color", "background-color", "padding", "margin", "border", "border-radius", "box-shadow"];
      return props.map((p) => [p, cs.getPropertyValue(p).trim()] as [string, string])
        .filter(([, v]) => v && v !== "none" && v !== "normal" && v !== "0px" && v !== "rgba(0, 0, 0, 0)")
        .map(([p, v]) => `${p}: ${v};`).join("\n");
    }
    function copyTokens(el: Element): string {
      const cs = getComputedStyle(el);
      const rev: Record<string, string> = {};
      for (const k in tokens.colors) rev[tokens.colors[k]] = k;
      const tok = (v: string) => { const n = rev[normalizeHex(v)]; return n ? `var(${n.startsWith("--") ? n : "--" + n})` : v; };
      const out: string[] = [`color: ${tok(cs.color)};`];
      if (cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)") out.push(`background: ${tok(cs.backgroundColor)};`);
      out.push(`font-size: ${cs.fontSize};`, `font-weight: ${cs.fontWeight};`, `line-height: ${cs.lineHeight};`);
      if (parseFloat(cs.paddingTop) || parseFloat(cs.paddingLeft)) out.push(`padding: ${cs.padding};`);
      if (parseFloat(cs.borderTopLeftRadius)) out.push(`border-radius: ${cs.borderTopLeftRadius};`);
      return out.join("\n");
    }
    // Emit Tailwind utility classes from computed styles, token-aware: when a
    // colour matches a token we emit the CSS var (your Style-Dictionary pipeline).
    function copyTailwind(el: Element): string {
      const cs = getComputedStyle(el);
      const rev: Record<string, string> = {};
      for (const k in tokens.colors) rev[tokens.colors[k]] = k;
      const colorCls = (prefix: string, v: string) => {
        if (!v || /rgba?\(0,\s*0,\s*0,\s*0\)|transparent/.test(v)) return "";
        const hex = normalizeHex(v); const tok = rev[hex];
        return tok ? `${prefix}-[var(${tok.startsWith("--") ? tok : "--" + tok})]` : `${prefix}-[${hex}]`;
      };
      const pxv = (v: string) => Math.round(parseFloat(v) || 0);
      const cls: string[] = [];
      const fw = parseInt(cs.fontWeight) || 400;
      const FWMAP: Record<number, string> = { 100: "thin", 200: "extralight", 300: "light", 400: "normal", 500: "medium", 600: "semibold", 700: "bold", 800: "extrabold", 900: "black" };
      cls.push(`text-[${pxv(cs.fontSize)}px]`);
      if (FWMAP[fw]) cls.push(`font-${FWMAP[fw]}`); else cls.push(`font-[${fw}]`);
      if (cs.lineHeight !== "normal") cls.push(`leading-[${pxv(cs.lineHeight)}px]`);
      const tc = colorCls("text", cs.color); if (tc) cls.push(tc);
      const bc = colorCls("bg", cs.backgroundColor); if (bc) cls.push(bc);
      const pt = pxv(cs.paddingTop), pr = pxv(cs.paddingRight), pb = pxv(cs.paddingBottom), pl = pxv(cs.paddingLeft);
      if (pt || pr || pb || pl) {
        if (pt === pr && pr === pb && pb === pl) cls.push(`p-[${pt}px]`);
        else { if (pl === pr && (pt || pb || pl)) cls.push(`px-[${pl}px]`); if (pt === pb && (pt || pl || pr)) cls.push(`py-[${pt}px]`); }
      }
      const rad = pxv(cs.borderTopLeftRadius); if (rad) cls.push(`rounded-[${rad}px]`);
      if (cs.borderTopWidth && parseFloat(cs.borderTopWidth) > 0) { cls.push(`border-[${pxv(cs.borderTopWidth)}px]`); const bd = colorCls("border", cs.borderTopColor); if (bd) cls.push(bd); }
      if (cs.boxShadow && cs.boxShadow !== "none") cls.push(`shadow-[${cs.boxShadow.replace(/\s+/g, "_")}]`);
      return cls.join(" ");
    }
    // Full-element screenshot: capture the WHOLE element, not just what's on screen.
    // If it fits the viewport we scroll it into view and take one shot; if it's taller/
    // wider than the viewport we tile across it (scroll → capture → stitch onto a canvas).
    async function screenshotEl(el: Element, doneCb: (ok: boolean) => void) {
      if (!ctxAlive()) return doneCb(false);
      const cap = (): Promise<string | null> => new Promise((res) => { try { chrome.runtime.sendMessage({ type: "capture" }, (u: string | null) => res(chrome.runtime.lastError ? null : u)); } catch { res(null); } });
      const loadImg = (u: string): Promise<HTMLImageElement> => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
      const frame = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

      const sx0 = window.scrollX, sy0 = window.scrollY;
      const de = document.documentElement, prevBehavior = de.style.scrollBehavior;
      de.style.scrollBehavior = "auto"; // no smooth-scroll animation between tiles
      if (host) host.style.visibility = "hidden"; // hide the entire overlay (card + all layers) for clean frames

      try {
        const r0 = el.getBoundingClientRect();
        const docLeft = r0.left + sx0, docTop = r0.top + sy0, W = r0.width, H = r0.height;
        if (W < 1 || H < 1) throw 0;
        const vw = window.innerWidth, vh = window.innerHeight;
        // measure the true capture scale from one frame
        window.scrollTo(Math.max(0, docLeft), Math.max(0, docTop));
        await frame();
        const probe = await cap(); if (!probe) throw 0;
        const pImg = await loadImg(probe);
        const scale = pImg.width / vw || window.devicePixelRatio || 1;
        const cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round(W * scale)); cv.height = Math.max(1, Math.round(H * scale));
        const cx = cv.getContext("2d")!; cx.imageSmoothingEnabled = true; (cx as any).imageSmoothingQuality = "high";

        let reuse: string | null = probe; // the probe frame == the first tile (same scroll), so don't re-capture it
        for (let oy = 0; oy < H - 0.5; oy += vh) {
          for (let ox = 0; ox < W - 0.5; ox += vw) {
            window.scrollTo(Math.max(0, docLeft + ox), Math.max(0, docTop + oy));
            await frame();
            let url = reuse;
            if (!url) { await wait(360); url = await cap(); if (!url) { await wait(650); url = await cap(); } } // throttle quota; one retry
            reuse = null;
            if (!url) continue;
            const img = await loadImg(url);
            const rc = el.getBoundingClientRect(); // element's on-screen box AFTER this scroll (handles clamping at page edges)
            const onX = rc.left, onY = rc.top;
            const visL = Math.max(0, onX), visT = Math.max(0, onY), visR = Math.min(vw, onX + W), visB = Math.min(vh, onY + H);
            if (visR - visL < 0.5 || visB - visT < 0.5) continue;
            const elX = visL - onX, elY = visT - onY, sw = visR - visL, sh = visB - visT; // element-space offset of this slice
            cx.drawImage(img, visL * scale, visT * scale, sw * scale, sh * scale, Math.round(elX * scale), Math.round(elY * scale), Math.round(sw * scale), Math.round(sh * scale));
          }
        }
        const blob: Blob | null = await new Promise((res) => cv.toBlob((b) => res(b), "image/png"));
        if (!blob) throw 0;
        try { (navigator.clipboard as any).write?.([new ClipboardItem({ "image/png": blob })]); } catch {}
        const u = URL.createObjectURL(blob); downloadUrl(u, "element.png"); setTimeout(() => URL.revokeObjectURL(u), 2000);
        doneCb(true);
      } catch { doneCb(false); }
      finally {
        if (host) host.style.visibility = "";
        window.scrollTo(sx0, sy0); de.style.scrollBehavior = prevBehavior;
      }
    }
    function positionCard(e: MouseEvent) {
      if (!card) return;
      const w = 420, h = card.offsetHeight || 340;
      if (locked) return; // pinned: stay put (user can drag); don't auto-move
      // Cursor on the left half → panel to its right; right half → panel to its left.
      // Keep a real gap so the cursor never sits on the panel.
      const GAP = 56;
      const onRight = e.clientX > innerWidth / 2;
      let x = onRight ? e.clientX - w - GAP : e.clientX + GAP;
      x = Math.max(8, Math.min(x, innerWidth - w - 8));
      let y = e.clientY + 28;
      if (y + h > innerHeight) y = Math.max(8, innerHeight - h - 8);
      card.style.left = x + "px"; card.style.top = y + "px";
    }
    // Navigate to a new element (climb/crumb/kids), remembering where we came from.
    function inspectEl(el: Element) { if (current && current !== el && document.contains(current)) history.push(current); locked = true; paint(el); }
    function goBack() { const prev = history.pop(); if (prev && document.contains(prev)) { locked = true; paint(prev); } }

    function onKey(e: KeyboardEvent) {
      if (!enabled || !ctxAlive()) return;
      if (e.key === "Shift") { showFreeze(); return; }
      if (e.key === "Escape") { if (comparing || cmpArmed) { exitCompare(); return; } try { chrome.storage.local.set({ settings: { ...settings, inspectEnabled: false } }); } catch {} return; }
      if ((e.key === "g" || e.key === "G") && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); toggleGrid(); return; }
      if ((e.key === "s" || e.key === "S") && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); toggleSpacing(); return; }
      if (comparing || cmpArmed) return;
      if (e.key === "Backspace" && history.length) { e.preventDefault(); goBack(); return; }
      if (e.key === "ArrowUp" && current?.parentElement && current.parentElement !== document.documentElement) { e.preventDefault(); inspectEl(current.parentElement); }
      if (e.key === "ArrowDown" && current?.firstElementChild) { e.preventDefault(); inspectEl(current.firstElementChild); }
    }
    // Pin on mousedown (fires on press — a `click` is dropped if the cursor drifts
    // a pixel between press/release, which is why the first pin used to "miss").
    function onPointerDown(e: MouseEvent) {
      if (!enabled || !ctxAlive() || e.button !== 0) return;
      if (host && e.composedPath().includes(host)) return; // card/legend handle their own events
      if (cmpArmed) { e.preventDefault(); e.stopPropagation(); const b = document.elementFromPoint(e.clientX, e.clientY); if (b && b !== host && b !== cmpA && cmpA) renderCompare(cmpA, b); return; }
      if (comparing) { e.preventDefault(); e.stopPropagation(); return; } // exit via ✕ or Esc
      e.preventDefault(); e.stopPropagation();
      hideFreeze();
      if (!locked) { const el = resolveTarget(document.elementFromPoint(e.clientX, e.clientY)); if (el && el !== host) current = el; } // pin what's under the cursor (icons snap to their <svg>)
      locked = !locked;
      if (!locked && legendOpen && legendCard) { legendOpen = false; legendCard.style.display = "none"; }
      if (current) paint(current);
    }
    // Swallow the trailing click so page links/buttons don't fire while inspecting.
    const swallowClick = (e: MouseEvent) => { if (!enabled || !ctxAlive()) return; if (host && e.composedPath().includes(host)) return; e.preventDefault(); e.stopPropagation(); };
    function onCardClick(e: MouseEvent) {
      if (!ctxAlive()) return;
      const t = e.target as HTMLElement;
      if (t.closest("[data-cmpsave]")) { exportRedline(); return; }
      if (t.closest("[data-cmpx]")) { exitCompare(); return; }
      if (comparing) return; // only exit/save are actionable in compare view
      if (t.closest("[data-gaps]")) { gapsOn = !gapsOn; drawGaps(); if (current) paint(current); return; }
      if (t.closest("[data-help]")) { toggleLegend(); return; }
      if (t.closest("[data-back]")) { goBack(); return; }
      if (t.classList.contains("crumb") && t.dataset.ci != null) { const el = crumbEls[+t.dataset.ci]; if (el) inspectEl(el); return; }
      if (t.classList.contains("kids") && current?.firstElementChild) { inspectEl(current.firstElementChild); return; }
      if (t.classList.contains("st") && current) { const s = t.dataset.st!; forcedState === s ? revertForce() : applyForce(current, s); locked = true; paint(current); return; }
      const sec = t.closest(".sec") as HTMLElement | null;
      if (sec && sec.dataset.sec) { const n = sec.dataset.sec; collapsed.has(n) ? collapsed.delete(n) : collapsed.add(n); if (current) paint(current); return; }
      const palc = t.closest("[data-palcopy]") as HTMLElement | null;
      if (palc) {
        const v = (palc.getAttribute("data-palcopy") || "").split(" ").filter(Boolean).join(", ");
        navigator.clipboard?.writeText(v).catch(() => {});
        const tip = palc.getAttribute("data-tip"); palc.classList.add("done"); if (tip != null) palc.setAttribute("data-tip", "Copied ✓");
        setTimeout(() => { palc.classList.remove("done"); if (tip != null) palc.setAttribute("data-tip", tip); }, 1100);
        return;
      }
      if (t.classList.contains("sw2")) {
        const v = t.getAttribute("data-val") || ""; navigator.clipboard?.writeText(v).catch(() => {});
        t.style.outline = "2px solid var(--accent)"; t.style.outlineOffset = "1px";
        const tip = t.getAttribute("data-tip"); if (tip != null) t.setAttribute("data-tip", "Copied ✓");
        setTimeout(() => { t.style.outline = ""; if (tip != null) t.setAttribute("data-tip", tip); }, 900);
        return;
      }
      const cpy = t.closest(".cpy") as HTMLElement | null;
      if (cpy && current) {
        const mode = cpy.dataset.cp; const tip = cpy.getAttribute("data-tip");
        const flash = (msg: string, ms = 1100) => { cpy.classList.add("done"); if (tip != null) cpy.setAttribute("data-tip", msg); setTimeout(() => { cpy.classList.remove("done"); if (tip != null) cpy.setAttribute("data-tip", tip!); }, ms); };
        if (mode === "eye") {
          const ED = (window as any).EyeDropper;
          if (typeof ED !== "function") { flash("Unsupported", 1300); return; }
          new ED().open().then((res: any) => { const hex = res.sRGBHex; navigator.clipboard?.writeText(hex).catch(() => {}); flash("Copied " + hex, 1600); }).catch(() => {});
          return;
        }
        if (mode === "shot") {
          if (tip != null) cpy.setAttribute("data-tip", "Capturing…"); cpy.classList.add("done");
          screenshotEl(current, (ok) => { if (tip != null) cpy.setAttribute("data-tip", ok ? "Copied + saved" : "Failed"); setTimeout(() => { cpy.classList.remove("done"); if (tip != null) cpy.setAttribute("data-tip", tip!); }, 1300); });
          return;
        }
        if (mode === "cmp") { armCompare(); flash("Now click B"); return; }
        if (mode === "css") navigator.clipboard?.writeText(copyCss(current)).catch(() => {});
        else if (mode === "tok") navigator.clipboard?.writeText(copyTokens(current)).catch(() => {});
        else if (mode === "tw") navigator.clipboard?.writeText(copyTailwind(current)).catch(() => {});
        else if (mode === "png") copyPng(current as HTMLImageElement);
        else if (mode === "dl") { const img = current as HTMLImageElement; const src = img.currentSrc || img.src; download(src, src.split("/").pop()?.split("?")[0] || "image"); }
        else if (mode === "webp") {
          if (!ctxAlive()) return; const img = current as HTMLImageElement; const src = img.currentSrc || img.src;
          if (tip != null) cpy.setAttribute("data-tip", "Converting…"); cpy.classList.add("done");
          chrome.runtime.sendMessage({ type: "convert", url: src, format: "webp", quality: 0.9 }, (r: any) => {
            const ok = !chrome.runtime.lastError && r?.dataUrl;
            if (ok) { const base = (src.split("/").pop()?.split(/[?#]/)[0] || "image").replace(/\.\w+$/, ""); downloadUrl(r.dataUrl, base + ".webp"); }
            if (tip != null) cpy.setAttribute("data-tip", ok ? `WebP · ${Math.round(r.size / 1024)} KB` : "Failed");
            setTimeout(() => { cpy.classList.remove("done"); if (tip != null) cpy.setAttribute("data-tip", tip!); }, 1400);
          });
          return;
        }
        else if (mode === "svgcopy") navigator.clipboard?.writeText(current.outerHTML).catch(() => {});
        else if (mode === "svgdl") { const url = URL.createObjectURL(new Blob([current.outerHTML], { type: "image/svg+xml" })); downloadUrl(url, "icon.svg"); }
        flash("Copied ✓"); return;
      }
      const row = t.closest?.(".row") as HTMLElement | null;
      if (row) { navigator.clipboard?.writeText(row.getAttribute("data-val") || "").catch(() => {}); const v = row.querySelector(".val"); const o = v?.textContent; if (v) { v.textContent = "Copied ✓"; setTimeout(() => (v.textContent = o || ""), 900); } }
    }
    const hideAll = () => { [fill, outline, outlineB, mlabel, freezeTag, legendCard].forEach((d) => d && (d.style.display = "none")); legendOpen = false; if (card) { card.style.display = "none"; card.classList.remove("in"); } };

    function enable() {
      if (!host) buildUI(); else applyTheme();
      enabled = true;
      ensurePort();
      card?.addEventListener("click", onCardClick);
      document.addEventListener("mousemove", onMove, true);
      document.addEventListener("keydown", onKey, true);
      document.addEventListener("keyup", onKeyUp, true);
      document.addEventListener("mousedown", onPointerDown, true);
      document.addEventListener("click", swallowClick, true);
      window.addEventListener("scroll", reposition, true);
      window.addEventListener("resize", reposition, true);
    }
    function disable() {
      revertForce();
      if (port) { try { port.disconnect(); } catch {} port = null; } // disconnect → background auto-detaches
      enabled = false; locked = false; current = null; dragging = false;
      comparing = false; cmpArmed = false; cmpA = cmpB = null; legendOpen = false; history.length = 0;
      if (gridOn && gridLayer) { gridLayer.style.display = "none"; gridOn = false; }
      if (spacingOn) { spacingOn = false; if (spacingLayer) spacingLayer.innerHTML = ""; }
      if (gapLayer) gapLayer.innerHTML = "";
      document.removeEventListener("mousemove", onMove, true);
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("keyup", onKeyUp, true);
      document.removeEventListener("mousedown", onPointerDown, true);
      document.removeEventListener("click", swallowClick, true);
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition, true);
      hideAll();
    }
    async function sync(tokensChanged = true) {
      if (!ctxAlive()) return;
      settings = await getSettings(); tokens = await getTokens();
      if (host) applyTheme();
      // off-token heatmap + a11y overlay run independently of the inspector
      if (!!settings.heatmap !== heatOn) { heatOn = !!settings.heatmap; setHeat(heatOn); }
      else if (heatOn && tokensChanged) scanHeatmap(); // only rescan when tokens actually changed
      if (!!settings.a11y !== a11yOn) { a11yOn = !!settings.a11y; setA11y(a11yOn); }
      settings.inspectEnabled ? enable() : disable();
    }
    chrome.storage.onChanged.addListener((c: any, area: string) => { if (area === "local" && (c.settings || c.tokens)) sync(!!c.tokens); });
    // Tear down the independent overlays + their scroll/resize listeners on unload.
    window.addEventListener("pagehide", () => { if (heatOn) setHeat(false); if (a11yOn) setA11y(false); });
    sync();
  },
});
