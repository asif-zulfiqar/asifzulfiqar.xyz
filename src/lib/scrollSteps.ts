/**
 * Scroll-story helpers. Pure: no DOM, no GSAP.
 */

/** Progress (0..1) at which the call section moves to step 2 and step 3. */
export const CALL_STEP_THRESHOLDS: readonly number[] = [0.28, 0.52];

/**
 * The active step index for a scroll progress, given ascending thresholds.
 * Below the first threshold it is 0; at or past the last it is the last step.
 */
export function stepForProgress(
  progress: number,
  thresholds: readonly number[] = CALL_STEP_THRESHOLDS,
): number {
  let step = 0;
  for (const threshold of thresholds) {
    if (progress >= threshold) step += 1;
  }
  return step;
}

/** Splits text into words on whitespace, keeping punctuation attached. */
export function splitWords(text: string): string[] {
  return text.split(/\s+/).filter((word) => word.length > 0);
}

/**
 * Opacity of not-yet-read words and inactive call lines. 0.6 keeps AA
 * contrast (4.5:1) in both themes, so dimmed text never fails (ADR-013).
 */
export const DIM_OPACITY = 0.6;
