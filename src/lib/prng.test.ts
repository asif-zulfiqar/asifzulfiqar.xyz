import { describe, expect, it } from "vitest";
import { mulberry32 } from "./prng";

const take = (count: number, next: () => number): number[] =>
  Array.from({ length: count }, () => next());

describe("mulberry32", () => {
  it("is deterministic for the same seed", () => {
    expect(take(100, mulberry32(42))).toEqual(take(100, mulberry32(42)));
  });

  it("yields different sequences for different seeds", () => {
    expect(take(10, mulberry32(1))).not.toEqual(take(10, mulberry32(2)));
  });

  it("yields values in [0, 1)", () => {
    for (const value of take(10_000, mulberry32(7))) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
