export type Theme = "light" | "dark" | "auto";
const KEY = "ucenie-tema";

export const getTheme = (): Theme => (document.documentElement.dataset.theme as Theme | undefined) ?? "auto";

export function setTheme(t: Theme) {
  if (t === "auto") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
  try {
    if (t === "auto") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, t);
  } catch { /* vzhľad platí len do zatvorenia */ }
}
