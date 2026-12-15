"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  oppositeTheme,
  parseTheme,
  resolveTheme,
  type Theme,
  type ThemeChangeDetail,
} from "@/lib/theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

function readStoredTheme(): Theme | null {
  try {
    return parseTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void): () => void {
  const dark = window.matchMedia(DARK_QUERY);
  dark.addEventListener("change", onChange);
  document.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => {
    dark.removeEventListener("change", onChange);
    document.removeEventListener(THEME_CHANGE_EVENT, onChange);
  };
}

function getTheme(): Theme {
  const chosen = parseTheme(document.documentElement.dataset.theme);
  return resolveTheme(chosen, window.matchMedia(DARK_QUERY).matches);
}

/** Unknown on the server: the button renders without a pressed state until hydration. */
function getServerTheme(): Theme | null {
  return null;
}

function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage blocked: the choice still applies for this page view.
  }
  document.dispatchEvent(
    new CustomEvent<ThemeChangeDetail>(THEME_CHANGE_EVENT, {
      detail: { theme },
    }),
  );
}

/** Switches between light and dark and remembers the choice. Without one, the OS decides. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  // React Strict Mode (dev only) resets <html> attributes on remount, dropping
  // what the head script set. Re-apply the stored choice before paint.
  useLayoutEffect(() => {
    const stored = readStoredTheme();
    if (stored !== null) document.documentElement.dataset.theme = stored;
  }, []);

  return (
    <button
      type="button"
      className={className}
      aria-label="Dark theme"
      aria-pressed={theme === null ? undefined : theme === "dark"}
      onClick={() => applyTheme(oppositeTheme(getTheme()))}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        aria-hidden="true"
        focusable="false"
      >
        <circle
          cx="8"
          cy="8"
          r="6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" />
      </svg>
    </button>
  );
}
