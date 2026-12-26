/** Up to this width the keyboard is above the text, from the next pixel beside it. */
export const STACK_NARROW_MAX = 820;

/**
 * When the stack section is pinned. The `pinned-stack` variant in globals.css is
 * the same condition; a test compares them. A phone is judged by its device
 * height, because the window height changes when the address bar hides (ADR-032).
 */
export const STACK_PINNED_QUERY =
  "(min-height: 500px) and (prefers-reduced-motion: no-preference) and (scripting: enabled) and ((min-width: 821px) or ((min-width: 360px) and (max-width: 820px) and (min-device-height: 640px)))";
