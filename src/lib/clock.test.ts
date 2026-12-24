import { describe, expect, it } from "vitest";
import { formatLahoreTime, untilNextSecond } from "./clock";

describe("formatLahoreTime", () => {
  it.each([
    ["2026-06-15T18:18:42Z", "11:18:42 PM"],
    ["2026-12-15T00:05:09Z", "05:05:09 AM"],
    ["2026-01-01T19:00:00Z", "12:00:00 AM"],
    ["2026-01-01T07:00:00Z", "12:00:00 PM"],
  ])("%s is %s", (instant, shown) => {
    expect(formatLahoreTime(Date.parse(instant))).toBe(shown);
  });
});

describe("untilNextSecond", () => {
  it.each([
    [5_000, 1_000],
    [5_001, 999],
    [5_999, 1],
  ])("at %i ms it is %i ms", (now, wait) => {
    expect(untilNextSecond(now)).toBe(wait);
  });
});
