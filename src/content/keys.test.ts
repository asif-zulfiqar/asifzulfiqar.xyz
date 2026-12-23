import { describe, expect, it } from "vitest";
import { CONTACT_KEY, KEYBOARD_WIDTH, keyRows } from "./keys";

describe("keyRows", () => {
  it("fills every row exactly, so keys never overhang the case", () => {
    for (const row of keyRows) {
      const width = row.reduce((sum, key) => sum + key.width, 0);
      expect(width).toBeCloseTo(KEYBOARD_WIDTH, 6);
    }
  });

  it("has unique labels, because presses look keys up by label", () => {
    const labels = keyRows.flat().map((key) => key.label);
    expect(new Set(labels).size).toBe(labels.length);
    expect(labels).toContain(CONTACT_KEY);
  });
});
