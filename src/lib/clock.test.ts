import { describe, expect, it } from "vitest";
import {
  CLOCK_PLACES,
  formatLahoreTime,
  rollPath,
  untilNextSecond,
} from "./clock";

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

describe("CLOCK_PLACES", () => {
  it("names the six digits, and every digit fits its strip", () => {
    for (let second = 0; second < 86_400; second += 7) {
      const time = formatLahoreTime(second * 1_000);
      expect(CLOCK_PLACES.map(({ at }) => time[at]).join("")).toBe(
        time.replace(/\D/g, ""),
      );
      for (const { at, size } of CLOCK_PLACES) {
        expect(Number(time[at])).toBeLessThan(size);
      }
    }
  });
});

describe("rollPath", () => {
  it.each([
    [4, 5, 10, [4, 5]],
    [9, 0, 10, [9, 10]],
    [5, 0, 6, [5, 6]],
    [1, 0, 2, [1, 2]],
    // 12:59:59 to 01:00:00
    [2, 1, 10, [2, 1]],
  ])("from %i to %i of %i", (from, to, size, rows) => {
    expect(rollPath(from, to, size)).toEqual(rows);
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
