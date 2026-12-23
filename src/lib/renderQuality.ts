/** What the keyboard may give up on a slow device. */
export type RenderQuality = {
  readonly pixelRatio: number;
  readonly shadowSize: number;
};

const FULL_SHADOW = 2048;
const SMALL_SHADOW = 1024;
const RATIO_STEP = 0.25;

/** 50 frames a second. */
const SLOW_MS = 20;
/** Frames in one decision. The median of these ignores single hiccups. */
const WINDOW = 30;
/** Frames skipped after a change, while buffers are created again. */
const SETTLE = 6;
/** Empty frames that measure the page without drawing. */
const DISPLAY_FRAMES = 12;
/** The page without drawing must be clearly faster, or drawing is not the cause. */
const DISPLAY_MARGIN = 1.15;

/** From full quality down: pixel ratio first, never below 1, then the shadow. */
export function qualitySteps(fullRatio: number): readonly RenderQuality[] {
  const steps: RenderQuality[] = [];
  for (let ratio = fullRatio; ratio > 1; ratio -= RATIO_STEP) {
    steps.push({ pixelRatio: ratio, shadowSize: FULL_SHADOW });
  }
  const lowest = Math.min(1, fullRatio);
  steps.push({ pixelRatio: lowest, shadowSize: FULL_SHADOW });
  steps.push({ pixelRatio: lowest, shadowSize: SMALL_SHADOW });
  return steps;
}

/**
 * The step to use after going `down` steps. A double step lowers the pixel
 * ratio only: the smaller shadow comes last, after a measurement at ratio 1.
 */
export function stepAfter(
  steps: readonly RenderQuality[],
  current: number,
  down: number,
): number {
  const last = steps.length - 1;
  const next = Math.min(current + down, last);
  return next === last && current < last - 1 ? last - 1 : next;
}

export function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

export type FrameWatch = {
  /**
   * The time since the frame before, for a frame that draws. Returns how many
   * quality steps to go down: usually 0, 1 when under 50 frames a second, 2
   * when far under.
   */
  drawing(interval: number | null): 0 | 1 | 2;
  /**
   * The same for a frame that draws nothing, once the keyboard is at rest.
   * Returns true while it needs more of them: only at the first rest.
   */
  resting(interval: number | null): boolean;
};

/**
 * Decides from measured frame times whether the keyboard is too heavy for the
 * device. At the first rest it learns how fast the page is without drawing: a
 * 30 Hz screen or a power saver is not something less quality can fix. Until
 * then it judges nothing, so the start of the page does not count either. It
 * never asks to go up, so quality cannot flip back and forth.
 */
export function createFrameWatch(): FrameWatch {
  let slow: number | null = null;
  let samples: number[] = [];
  let skip = 1;
  return {
    drawing(interval) {
      if (slow === null) {
        // Movement broke off the measurement: start it again at the next rest.
        samples = [];
        skip = 1;
        return 0;
      }
      if (interval === null) return 0;
      if (skip > 0) {
        skip -= 1;
        return 0;
      }
      samples.push(interval);
      if (samples.length < WINDOW) return 0;
      const typical = median(samples);
      samples = [];
      if (typical <= slow) return 0;
      skip = SETTLE;
      return typical > slow * 1.5 ? 2 : 1;
    },
    resting(interval) {
      if (slow !== null) return false;
      // The frame after a draw still carries its cost.
      if (skip > 0) skip -= 1;
      else if (interval !== null) samples.push(interval);
      if (samples.length < DISPLAY_FRAMES) return true;
      slow = Math.max(SLOW_MS, median(samples) * DISPLAY_MARGIN);
      samples = [];
      return false;
    },
  };
}
