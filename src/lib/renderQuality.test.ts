import { describe, expect, it } from "vitest";
import { createFrameWatch, qualitySteps, stepAfter } from "./renderQuality";

/** A watch that has seen its first rest on a screen with this frame time. */
function watchOn(displayMs: number) {
  const watch = createFrameWatch();
  let frames = 0;
  while (watch.resting(displayMs)) {
    frames += 1;
    if (frames > 100) throw new Error("never done measuring");
  }
  return watch;
}
const fast = () => watchOn(16.7);

/** Feeds the same frame time `frames` times and adds up the steps down. */
function feed(
  watch: ReturnType<typeof createFrameWatch>,
  interval: number,
  frames: number,
): number {
  let steps = 0;
  for (let i = 0; i < frames; i += 1) steps += watch.drawing(interval);
  return steps;
}

describe("qualitySteps", () => {
  it("lowers the pixel ratio to 1 first, then the shadow", () => {
    expect(qualitySteps(1.75)).toEqual([
      { pixelRatio: 1.75, shadowSize: 2048 },
      { pixelRatio: 1.5, shadowSize: 2048 },
      { pixelRatio: 1.25, shadowSize: 2048 },
      { pixelRatio: 1, shadowSize: 2048 },
      { pixelRatio: 1, shadowSize: 1024 },
    ]);
  });

  it("never goes below 1, and never above the screen's own ratio", () => {
    for (const full of [0.8, 1, 1.1, 1.5, 2]) {
      const steps = qualitySteps(full);
      expect(steps[0]?.pixelRatio).toBe(full);
      for (const { pixelRatio } of steps) {
        expect(pixelRatio).toBeGreaterThanOrEqual(Math.min(1, full));
      }
    }
  });
});

describe("stepAfter", () => {
  it("visits ratio 1 before it touches the shadow, and ends there", () => {
    const steps = qualitySteps(1.75);
    expect(stepAfter(steps, 0, 2)).toBe(2);
    expect(stepAfter(steps, 2, 2)).toBe(3);
    expect(stepAfter(steps, 3, 2)).toBe(4);
    expect(stepAfter(steps, 4, 2)).toBe(4);
  });
});

describe("createFrameWatch", () => {
  it("needs a few empty frames at the first rest, and none later", () => {
    const watch = createFrameWatch();
    let frames = 0;
    while (watch.resting(16.7) && frames < 100) frames += 1;
    expect(frames).toBeGreaterThan(5);
    expect(frames).toBeLessThan(20);
    watch.drawing(23);
    expect(watch.resting(16.7)).toBe(false);
  });

  it("judges nothing before the first rest", () => {
    expect(feed(createFrameWatch(), 200, 1000)).toBe(0);
  });

  it("measures again when movement breaks the first rest", () => {
    const watch = createFrameWatch();
    for (let i = 0; i < 5; i += 1) watch.resting(90);
    watch.drawing(90);
    while (watch.resting(16.7));
    expect(feed(watch, 23, 30)).toBe(1);
  });

  it("leaves a fast device alone", () => {
    expect(feed(fast(), 16.7, 1000)).toBe(0);
    expect(feed(fast(), 19, 1000)).toBe(0);
  });

  it("ignores hiccups", () => {
    const watch = fast();
    let steps = 0;
    for (let i = 0; i < 600; i += 1) {
      steps += watch.drawing(i % 4 === 0 ? 90 : 16.7);
    }
    expect(steps).toBe(0);
  });

  it("asks for one step when a little slow, two when very slow", () => {
    expect(feed(fast(), 23, 30)).toBe(1);
    expect(feed(fast(), 53, 30)).toBe(2);
  });

  it("decides on a full window only, and skips the frames after a change", () => {
    const watch = fast();
    expect(feed(watch, 23, 29)).toBe(0);
    expect(feed(watch, 23, 1)).toBe(1);
    expect(feed(watch, 23, 35)).toBe(0);
    expect(feed(watch, 23, 1)).toBe(1);
  });

  it("does not blame the keyboard for a slow screen", () => {
    expect(feed(watchOn(33.3), 33.4, 600)).toBe(0);
    expect(feed(watchOn(33.3), 60, 30)).toBe(2);
  });
});
