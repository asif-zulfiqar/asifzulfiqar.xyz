import { describe, expect, it } from "vitest";
import { approach, stepKey, type KeyMotion } from "./keyMotion";

const DT = 1 / 60;
const REST = { lifted: false, hovered: false, light: 1 } as const;
const key = (change: Partial<KeyMotion> = {}): KeyMotion => ({
  y: 0,
  velocity: 0,
  held: 0,
  delay: 0,
  light: 1,
  ...change,
});

/** Frames until the key reports that it is still. */
function framesToRest(motion: KeyMotion, target = REST, reduced = false) {
  for (let frame = 1; frame <= 600; frame += 1) {
    if (!stepKey(motion, target, DT, reduced)) return frame;
  }
  return Infinity;
}

describe("stepKey", () => {
  it("is still at once when nothing changes", () => {
    expect(framesToRest(key())).toBe(1);
  });

  it("drops in, then lands exactly and reports rest within three seconds", () => {
    const motion = key({ y: 7, delay: 0.5 });
    const frames = framesToRest(motion);
    expect(frames).toBeGreaterThan(30);
    expect(frames).toBeLessThan(180);
    expect(motion).toMatchObject({ y: 0, velocity: 0 });
  });

  it("is awake for a whole press, also at the turning point", () => {
    const motion = key({ held: 0.34 });
    let lowest = 0;
    let frames = 0;
    while (stepKey(motion, REST, DT, false) && frames < 600) {
      lowest = Math.min(lowest, motion.y);
      frames += 1;
    }
    expect(lowest).toBeLessThan(-0.15);
    expect(frames * DT).toBeGreaterThan(0.34);
    expect(motion.y).toBe(0);
  });

  it("wakes for hover, a lifted row and a light change", () => {
    expect(stepKey(key(), { ...REST, hovered: true }, DT, false)).toBe(true);
    expect(stepKey(key(), { ...REST, lifted: true }, DT, false)).toBe(true);
    const dimmed = key();
    expect(stepKey(dimmed, { ...REST, light: 0.42 }, DT, false)).toBe(true);
    framesToRest(dimmed, { ...REST, light: 0.42 } as unknown as typeof REST);
    expect(dimmed.light).toBe(0.42);
  });

  it("jumps under reduced motion, and only waits for the press to end", () => {
    const motion = key({ held: 0.05 });
    expect(stepKey(motion, REST, DT, true)).toBe(true);
    expect(motion.y).toBe(-0.2);
    expect(framesToRest(motion, REST, true)).toBeLessThan(6);
    expect(motion.y).toBe(0);
  });
});

describe("approach", () => {
  it("lands exactly instead of creeping forever", () => {
    let value = 0;
    let steps = 0;
    while (value !== 3 && steps < 1000) {
      value = approach(value, 3, 0.08);
      steps += 1;
    }
    expect(value).toBe(3);
    expect(steps).toBeLessThan(150);
  });
});
