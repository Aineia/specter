// Specter — shared types.

export interface Tokens {
  // Flat maps/arrays the user pastes (Style Dictionary / Figma export, simplified).
  colors: Record<string, string>; // name -> hex (#rrggbb)
  spacing: number[]; // allowed spacing values (px)
  fontSizes: number[]; // allowed font sizes (px)
  radii: number[]; // allowed border-radii (px)
}

export const EMPTY_TOKENS: Tokens = { colors: {}, spacing: [], fontSizes: [], radii: [] };

export interface Settings {
  inspectEnabled: boolean;
  gridBase: number; // 4 or 8 — flag spacing not on this grid
  theme: "dark" | "light";
  heatmap: boolean; // outline every off-token element on the page
  a11y: boolean; // overlay accessibility violations
  contrastLevel: "AA" | "AAA"; // WCAG threshold for contrast checks
}

export const DEFAULT_SETTINGS: Settings = {
  inspectEnabled: false,
  gridBase: 8,
  theme: "dark",
  heatmap: false,
  a11y: false,
  contrastLevel: "AA",
};

// A single check result shown in the popover.
export interface Check {
  label: string;
  value: string;
  status: "ok" | "warn" | "info"; // ok = on-token/on-grid, warn = off, info = neutral
}

// The full report for the hovered element.
export interface Report {
  tag: string;
  width: number;
  height: number;
  checks: Check[];
  tokenOn: number;   // token-relevant checks that passed
  tokenTotal: number; // token-relevant checks evaluated (0 = no tokens loaded)
  display: string;   // raw computed `display` — drives the box-model badge
  flow: "row" | "row-reverse" | "column" | "column-reverse" | "grid" | null; // layout flow for the box-model glyph
  hasGap: boolean;   // flex/grid container with a non-zero gap → offer the gap overlay
}
