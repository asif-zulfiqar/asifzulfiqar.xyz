import { describe, expect, it } from "vitest";
import { passingRange, screenAt, screenMiddle } from "./screenProgress";

describe("screenAt", () => {
  it.each([
    [0, 0],
    [0.249, 0],
    [0.25, 1],
    [0.5, 2],
    [0.75, 3],
    [1, 3],
  ])("progress %d of four screens is screen %d", (progress, screen) => {
    expect(screenAt(progress, 4)).toBe(screen);
  });

  it("stays inside the list when the progress overshoots", () => {
    expect(screenAt(-0.1, 4)).toBe(0);
    expect(screenAt(1.1, 4)).toBe(3);
  });

  it("is the inverse of screenMiddle", () => {
    for (const index of [0, 1, 2, 3]) {
      expect(screenAt(screenMiddle(index, 4), 4)).toBe(index);
    }
  });
});

describe("passingRange", () => {
  it("on a phone, starts and ends with the whole frame in view", () => {
    const { start, end } = passingRange(260, 844);
    expect(start + 260).toBeLessThan(844);
    expect(end).toBe(80);
  });

  it("leaves room to see the movement when the frame is as tall as the window", () => {
    const { start, end } = passingRange(490, 500);
    expect(start - end).toBeGreaterThan(300);
    expect(end + 490).toBeGreaterThan(250);
  });
});
