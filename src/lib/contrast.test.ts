import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  mixHex,
  parseHexColour,
  relativeLuminance,
} from "./contrast";

describe("contrast maths", () => {
  it("parses 3- and 6-digit hex", () => {
    expect(parseHexColour("#fff")).toEqual([255, 255, 255]);
    expect(parseHexColour("#0A1226")).toEqual([10, 18, 38]);
    expect(() => parseHexColour("rgb(0 0 0)")).toThrow();
  });

  it("matches the WCAG reference values", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#ffffff")).toBeCloseTo(1, 10);
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 10);
    expect(contrastRatio("#777777", "#777777")).toBe(1);
    // Known value: #767676 on white is the classic 4.54:1 grey.
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
  });

  it("is symmetric", () => {
    expect(contrastRatio("#2b3cff", "#e8eef6")).toBe(
      contrastRatio("#e8eef6", "#2b3cff"),
    );
  });

  it("mixes a translucent colour over another", () => {
    expect(mixHex("#ffffff", "#000000", 1)).toBe("#ffffff");
    expect(mixHex("#ffffff", "#000000", 0)).toBe("#000000");
    expect(mixHex("#ffffff", "#000000", 0.5)).toBe("#808080");
    expect(mixHex("#e8eef6", "#0a1226", 0.92)).toBe("#d6dce5");
    expect(mixHex("#fff", "#000", 2)).toBe("#ffffff");
  });
});
