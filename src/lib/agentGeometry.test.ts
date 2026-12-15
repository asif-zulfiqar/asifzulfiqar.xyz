import { describe, expect, it } from "vitest";
import {
  POINTS_SMALL,
  POINTS_WIDE,
  createSphere,
  pointCount,
} from "./agentGeometry";

describe("pointCount", () => {
  it("uses 3,000 points under 700 px and 5,400 from 700 px", () => {
    expect(pointCount(320)).toBe(POINTS_SMALL);
    expect(pointCount(699)).toBe(3000);
    expect(pointCount(700)).toBe(POINTS_WIDE);
    expect(pointCount(1440)).toBe(5400);
  });
});

describe("createSphere", () => {
  const sphere = createSphere(1000);

  it("allocates typed arrays of the right length", () => {
    expect(sphere.count).toBe(1000);
    expect(sphere.points).toBeInstanceOf(Float32Array);
    expect(sphere.points).toHaveLength(3000);
    expect(sphere.jitter).toHaveLength(1000);
  });

  it("puts every point on the unit sphere", () => {
    for (let i = 0; i < sphere.count; i += 1) {
      const x = sphere.points[i * 3] ?? 0;
      const y = sphere.points[i * 3 + 1] ?? 0;
      const z = sphere.points[i * 3 + 2] ?? 0;
      expect(Math.hypot(x, y, z)).toBeCloseTo(1, 5);
    }
  });

  it("runs pole to pole and spreads evenly", () => {
    expect(sphere.points[1]).toBeCloseTo(1, 6);
    expect(sphere.points[sphere.count * 3 - 2]).toBeCloseTo(-1, 6);
    let upper = 0;
    for (let i = 0; i < sphere.count; i += 1) {
      if ((sphere.points[i * 3 + 1] ?? 0) > 0) upper += 1;
    }
    expect(upper).toBe(500);
  });

  it("has jitter in [0, 1) and is deterministic", () => {
    for (const value of sphere.jitter) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
    const again = createSphere(1000);
    expect(again.points).toEqual(sphere.points);
    expect(again.jitter).toEqual(sphere.jitter);
    expect(createSphere(1000, 8).jitter).not.toEqual(sphere.jitter);
  });
});
