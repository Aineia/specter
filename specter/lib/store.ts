// Thin wrapper over chrome.storage.local. The content script and popup
// communicate purely through storage + storage.onChanged — no direct messaging.

import { type Settings, type Tokens, DEFAULT_SETTINGS, EMPTY_TOKENS } from "./types";

declare const chrome: any;

export async function getSettings(): Promise<Settings> {
  const { settings } = await chrome.storage.local.get("settings");
  return { ...DEFAULT_SETTINGS, ...(settings ?? {}) };
}

export async function setSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch };
  await chrome.storage.local.set({ settings: next });
  return next;
}

export async function getTokens(): Promise<Tokens> {
  const { tokens } = await chrome.storage.local.get("tokens");
  return { ...EMPTY_TOKENS, ...(tokens ?? {}) };
}

export async function setTokens(tokens: Tokens): Promise<void> {
  await chrome.storage.local.set({ tokens });
}

function remOrPx(v: string): number | null {
  const s = v.trim();
  let n: number | null = null;
  if (s.endsWith("rem")) n = parseFloat(s) * 16;
  else if (s.endsWith("px")) n = parseFloat(s);
  else if (/^[\d.]+$/.test(s)) n = parseFloat(s);
  return n == null || isNaN(n) ? null : Math.round(n * 100) / 100;
}

// Parse any "name: value" pairs — CSS custom properties (--color-x: #fff),
// plain pairs (bg: white), with hex/named/rgb colours and rem/px numbers.
// var() aliases are skipped (we match against the primitive values).
function parsePairs(text: string): Tokens {
  const out: Tokens = { colors: {}, spacing: [], fontSizes: [], radii: [] };
  const re = /(--)?([\w-]+)\s*:\s*([^;\n}{]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const name = m[2].toLowerCase();
    const val = m[3].trim();
    if (!val || val.startsWith("var(")) continue;
    if (isColorValue(val)) { out.colors[(m[1] ? "--" : "") + name] = normalizeHex(val); continue; }
    const n = remOrPx(val);
    if (n == null) continue;
    if (name.startsWith("color")) continue;
    if (name.includes("spac") || name.includes("gap") || name.includes("pad") || name.includes("margin")) out.spacing.push(n);
    else if (name.includes("font-size") || name.includes("text-size") || name.includes("size-body") || name.includes("size-heading") || /\bfs\b/.test(name)) out.fontSizes.push(n);
    else if (name.includes("radi") || name.includes("round") || name.includes("corner")) out.radii.push(n);
  }
  const uniq = (a: number[]) => Array.from(new Set(a)).sort((x, y) => x - y);
  out.spacing = uniq(out.spacing);
  out.fontSizes = uniq(out.fontSizes);
  out.radii = uniq(out.radii);
  return out;
}

// Parse pasted tokens — JSON, or any "name: value" text (CSS / loose pairs).
export function parseTokens(raw: string): Tokens {
  const t = raw.trim();
  if (!(t.startsWith("{") || t.startsWith("["))) return parsePairs(raw); // not JSON → pairs

  const json = JSON.parse(raw);
  const out: Tokens = { colors: {}, spacing: [], fontSizes: [], radii: [] };

  const num = (v: any) => {
    const n = parseFloat(String(v).replace("px", ""));
    return isNaN(n) ? null : n;
  };

  // Direct shape
  if (json.colors || json.spacing || json.fontSizes || json.radii) {
    if (json.colors) for (const k in json.colors) out.colors[k] = normalizeHex(json.colors[k]);
    out.spacing = (json.spacing ?? []).map(num).filter((n: any) => n != null);
    out.fontSizes = (json.fontSizes ?? []).map(num).filter((n: any) => n != null);
    out.radii = (json.radii ?? []).map(num).filter((n: any) => n != null);
    return out;
  }

  // Nested-ish: walk and bucket by key hints
  const walk = (obj: any, path: string[] = []) => {
    for (const k in obj) {
      const v = obj[k];
      const p = [...path, k.toLowerCase()];
      const ps = p.join(".");
      const leaf = v && typeof v === "object" && "value" in v ? v.value : v;
      if (leaf && typeof leaf === "object") { walk(leaf, p); continue; }
      if (typeof leaf === "string" && /^#|rgb/.test(leaf)) {
        out.colors[p.join("/")] = normalizeHex(leaf);
      } else if (ps.includes("space") || ps.includes("spacing") || ps.includes("gap")) {
        const n = num(leaf); if (n != null) out.spacing.push(n);
      } else if (ps.includes("font") && ps.includes("size")) {
        const n = num(leaf); if (n != null) out.fontSizes.push(n);
      } else if (ps.includes("radi") || ps.includes("round")) {
        const n = num(leaf); if (n != null) out.radii.push(n);
      }
    }
  };
  walk(json);
  return out;
}

// Common CSS named colours so "bg: white" etc. resolve.
const NAMED_COLORS: Record<string, string> = {
  white: "#ffffff", black: "#000000", red: "#ff0000", green: "#008000", blue: "#0000ff",
  yellow: "#ffff00", orange: "#ffa500", purple: "#800080", gray: "#808080", grey: "#808080",
  silver: "#c0c0c0", transparent: "#00000000", pink: "#ffc0cb", cyan: "#00ffff", magenta: "#ff00ff",
  lime: "#00ff00", teal: "#008080", navy: "#000080", maroon: "#800000", olive: "#808000",
  slategray: "#708090", indigo: "#4b0082", violet: "#ee82ee", gold: "#ffd700",
};

export function isColorValue(v: string): boolean {
  const s = v.trim().toLowerCase();
  return /^#?[0-9a-f]{3,8}$/.test(s) || /^rgba?\(|^hsla?\(/.test(s) || s in NAMED_COLORS;
}

export function normalizeHex(c: string): string {
  c = c.trim().toLowerCase();
  if (c in NAMED_COLORS) return NAMED_COLORS[c];
  // hex (3/6/8 digits, # optional). 8-digit = #rrggbbaa → keep rgb.
  const m = c.match(/^#?([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3) h = h.split("").map((x) => x + x).join("");
    if (h.length === 8) h = h.slice(0, 6);
    return "#" + h;
  }
  const rgb = c.match(/rgba?\(([^)]+)\)/);
  if (rgb) {
    const [r, g, b] = rgb[1].split(/[ ,/]+/).map((x) => parseInt(x.trim(), 10));
    if ([r, g, b].every((n) => !isNaN(n))) return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
  }
  return c;
}
