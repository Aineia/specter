// Shared by the recovered popup and content script. Existing explicit choices
// remain intact; a fresh installation starts in light mode.
export const DEFAULT_THEME = "light";

export function resolveTheme(preference, dark = matchMedia("(prefers-color-scheme: dark)").matches) {
  return preference === "system" ? (dark ? "dark" : "light") : preference === "dark" ? "dark" : "light";
}

export function watchTheme(getPreference, apply) {
  const media = matchMedia("(prefers-color-scheme: dark)");
  const update = () => apply(resolveTheme(getPreference(), media.matches));
  media.addEventListener("change", update);
  update();
  return () => media.removeEventListener("change", update);
}
