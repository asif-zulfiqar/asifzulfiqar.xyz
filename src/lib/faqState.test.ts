import { describe, expect, it } from "vitest";
import { FAQ_START, isOpen, pressQuestion } from "./faqState";

const open = (state: typeof FAQ_START, wide: boolean) =>
  [0, 1, 2].filter((index) => isOpen(state, index, wide));

describe("questions", () => {
  it.each([true, false])("start with the first one open (wide: %s)", (wide) => {
    expect(open(FAQ_START, wide)).toEqual([0]);
  });

  it.each([true, false])("open one at a time (wide: %s)", (wide) => {
    expect(open(pressQuestion(FAQ_START, 2, wide), wide)).toEqual([2]);
  });

  it("stay as they are when the open one is pressed on a wide screen", () => {
    expect(pressQuestion(FAQ_START, 0, true)).toBe(FAQ_START);
  });

  it("close and open again on a small screen", () => {
    const closed = pressQuestion(FAQ_START, 0, false);
    expect(open(closed, false)).toEqual([]);
    expect(open(pressQuestion(closed, 0, false), false)).toEqual([0]);
    expect(open(pressQuestion(closed, 1, false), false)).toEqual([1]);
  });

  it("never leave the wide panel empty after closing on a small screen", () => {
    expect(open(pressQuestion(FAQ_START, 0, false), true)).toEqual([0]);
  });
});
