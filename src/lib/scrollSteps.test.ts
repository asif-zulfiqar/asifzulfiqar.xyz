import { describe, expect, it } from "vitest";
import {
  CALL_STEP_THRESHOLDS,
  splitWords,
  stepForProgress,
} from "./scrollSteps";

describe("stepForProgress", () => {
  it("uses the call thresholds 0.28 and 0.52", () => {
    expect(CALL_STEP_THRESHOLDS).toEqual([0.28, 0.52]);
    expect(stepForProgress(0)).toBe(0);
    expect(stepForProgress(0.279)).toBe(0);
    expect(stepForProgress(0.28)).toBe(1);
    expect(stepForProgress(0.519)).toBe(1);
    expect(stepForProgress(0.52)).toBe(2);
    expect(stepForProgress(1)).toBe(2);
  });

  it("clamps outside 0..1", () => {
    expect(stepForProgress(-1)).toBe(0);
    expect(stepForProgress(5)).toBe(2);
  });

  it("works for other threshold lists", () => {
    expect(stepForProgress(0.5, [0.25, 0.5, 0.75])).toBe(2);
    expect(stepForProgress(0.5, [])).toBe(0);
  });
});

describe("splitWords", () => {
  it("splits on any whitespace and keeps punctuation", () => {
    expect(splitWords("  I'm a  self-taught\ndeveloper. ")).toEqual([
      "I'm",
      "a",
      "self-taught",
      "developer.",
    ]);
    expect(splitWords("")).toEqual([]);
  });
});
