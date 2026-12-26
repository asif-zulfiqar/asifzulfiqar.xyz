import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  panelAt,
  panelShift,
  scrollFor,
  SIDE_PINNED_QUERY,
  swipeStep,
  trackShift,
} from "./sidewaysLayout";

it("is pinned by the same condition as the CSS", () => {
  const css = readFileSync(
    new URL("../styles/globals.css", import.meta.url),
    "utf8",
  );
  const condition = /@custom-variant pinned-side \(@media ([^;]+)\);/.exec(
    css,
  )?.[1];
  expect(condition?.replace(/\s+/g, " ")).toBe(SIDE_PINNED_QUERY);
  // An iPhone SE with Safari's bars has a window of 375 x 553.
  expect(SIDE_PINNED_QUERY).toContain("(min-height: 500px)");
  expect(SIDE_PINNED_QUERY).toContain("(min-device-height: 640px)");
});

describe("the track", () => {
  it("follows the scroll and stops at both ends", () => {
    expect(trackShift(-50, 1000, 900)).toBe(0);
    expect(trackShift(500, 1000, 900)).toBe(450);
    expect(trackShift(2000, 1000, 900)).toBe(900);
  });

  it("stays when there is nothing to move", () => {
    expect(trackShift(500, 0, 900)).toBe(0);
    expect(trackShift(500, 1000, -20)).toBe(0);
    expect(scrollFor(100, 1000, 0)).toBe(0);
  });

  it("finds the scroll position back", () => {
    expect(trackShift(scrollFor(300, 1000, 900), 1000, 900)).toBeCloseTo(300);
  });

  it("centres a panel, but not past its ends", () => {
    expect(panelShift(1000, 400, 2000)).toBe(800);
    expect(panelShift(100, 400, 2000)).toBe(0);
    expect(panelShift(5000, 400, 2000)).toBe(2000);
  });
});

describe("the current panel", () => {
  const places = [600, 1700, 2800, 3300];
  it.each([
    [0, -1],
    [299, -1],
    [301, 0],
    [1700, 1],
    [3300, 3],
  ])("at %i px is %i", (shift, index) => {
    expect(panelAt(shift, places)).toBe(index);
  });

  it("is the last one at the end, also when two stop there", () => {
    expect(panelAt(2000, [500, 2000, 2000])).toBe(2);
  });
});

describe("a swipe", () => {
  it.each([
    [-80, 10, 1],
    [80, -10, -1],
    [-30, 0, 0],
    [-60, 40, 0],
    [20, 200, 0],
    [-100, 120, 0],
  ])("of %i by %i px gives %i", (dx, dy, step) => {
    expect(swipeStep(dx, dy)).toBe(step);
  });
});
