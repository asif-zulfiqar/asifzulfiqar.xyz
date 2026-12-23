/** Scroll arithmetic for the product panels. Pure, so it can be tested. */

/** The screen to show at a scroll progress of 0 to 1. Each gets an equal share. */
export function screenAt(progress: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.floor(progress * count)));
}

/** The progress in the middle of a screen's share: where its button scrolls to. */
export function screenMiddle(index: number, count: number): number {
  return (index + 0.5) / count;
}

/** Room kept below the fixed header, and below the frames at the start. */
const HEADER = 80;
const MARGIN = 40;

/**
 * Where the top of the frames is, from the top of the window, when the pages
 * inside them start and stop moving. It starts once the frames are fully in
 * view and ends before they go under the header. Frames too tall for that
 * start when they reach the middle and end while their last part still shows.
 */
export function passingRange(
  frameHeight: number,
  viewportHeight: number,
): { start: number; end: number } {
  return {
    start: Math.max(viewportHeight - frameHeight - MARGIN, viewportHeight / 2),
    end: Math.min(HEADER, viewportHeight * 0.6 - frameHeight),
  };
}
