import { readColourTokens } from "@/lib/cssTokens";
import { THEME_CHANGE_EVENT } from "@/lib/theme";

const COLOUR_TOKENS = ["--ink", "--accent"] as const;

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** Reads the agent's colours from the live tokens (ADR-009: no literals in code). */
export function readAgentColours(): { ink: string; accent: string } {
  const style = getComputedStyle(document.documentElement);
  const tokens = readColourTokens(COLOUR_TOKENS, (name) =>
    style.getPropertyValue(name),
  );
  return { ink: tokens["--ink"], accent: tokens["--accent"] };
}

export type AgentEnvironmentHandlers = {
  /** The canvas changed size. */
  onResize(): void;
  /** The hero entered or left the viewport. */
  onScreenChange(onScreen: boolean): void;
  /** Tab visibility changed (read `document.hidden`). */
  onVisibilityChange(): void;
  /** Theme toggled or OS colour scheme changed: re-read colours. */
  onColoursChange(): void;
  /** The reduced-motion setting changed. */
  onMotionChange(): void;
};

/**
 * Wires every observer and listener the agent depends on. Returns one
 * function that removes all of them.
 */
export function watchAgentEnvironment(
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  handlers: AgentEnvironmentHandlers,
): () => void {
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  const darkScheme = window.matchMedia("(prefers-color-scheme: dark)");

  // The OS scheme event can fire before styles update; read on the next frame.
  let schemeFrame = 0;
  const onSchemeChange = () => {
    window.cancelAnimationFrame(schemeFrame);
    schemeFrame = window.requestAnimationFrame(() =>
      handlers.onColoursChange(),
    );
  };
  const onTheme = () => handlers.onColoursChange();
  const onVisibility = () => handlers.onVisibilityChange();
  const onMotion = () => handlers.onMotionChange();

  const resizeObserver = new ResizeObserver(() => handlers.onResize());
  const intersection = new IntersectionObserver((entries) =>
    handlers.onScreenChange(entries.some((entry) => entry.isIntersecting)),
  );

  resizeObserver.observe(canvas);
  intersection.observe(host);
  document.addEventListener("visibilitychange", onVisibility);
  document.addEventListener(THEME_CHANGE_EVENT, onTheme);
  darkScheme.addEventListener("change", onSchemeChange);
  reducedMotion.addEventListener("change", onMotion);

  return () => {
    window.cancelAnimationFrame(schemeFrame);
    resizeObserver.disconnect();
    intersection.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    document.removeEventListener(THEME_CHANGE_EVENT, onTheme);
    darkScheme.removeEventListener("change", onSchemeChange);
    reducedMotion.removeEventListener("change", onMotion);
  };
}
