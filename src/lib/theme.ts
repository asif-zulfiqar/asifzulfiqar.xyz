/** Theme names, storage and event contract shared by the head script and the toggle. */
export type Theme = "light" | "dark";

/** `localStorage` key holding the user's explicit choice. */
export const THEME_STORAGE_KEY = "theme";

/** Event dispatched on `document` after the theme changes; canvas code re-reads tokens. */
export const THEME_CHANGE_EVENT = "theme-change";

export type ThemeChangeDetail = { theme: Theme };

/** Returns the value if it is a valid theme, otherwise null. */
export function parseTheme(value: unknown): Theme | null {
  return value === "light" || value === "dark" ? value : null;
}

/** The theme in effect: an explicit choice wins, otherwise the OS preference. */
export function resolveTheme(
  chosen: Theme | null,
  systemPrefersDark: boolean,
): Theme {
  return chosen ?? (systemPrefersDark ? "dark" : "light");
}

export function oppositeTheme(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}

/**
 * Runs in `<head>` before first paint: applies a stored, valid choice as
 * `data-theme` on `<html>`. Without one, CSS follows `prefers-color-scheme`.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
