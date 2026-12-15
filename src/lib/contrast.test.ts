import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { contrastRatio, parseHexColour, relativeLuminance } from "./contrast";
import { THEME_SELECTORS, parseCustomPropertyBlocks } from "./cssTokens";

const tokensCss = readFileSync(
  fileURLToPath(new URL("../styles/tokens.css", import.meta.url)),
  "utf8",
);
const blocks = parseCustomPropertyBlocks(tokensCss);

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
});

const pairs: ReadonlyArray<readonly [string, string]> = [
  ["--ink", "--paper"],
  ["--muted", "--paper"],
  ["--muted", "--ice"],
  ["--accent", "--paper"],
  ["--on-accent", "--accent"],
];

describe.each(Object.entries(THEME_SELECTORS))(
  "tokens.css %s theme",
  (_name, selector) => {
    const tokens = blocks.get(selector);

    it("exists", () => {
      expect(tokens).toBeDefined();
    });

    it.each(pairs)("%s on %s is at least 4.5:1", (fg, bg) => {
      const foreground = tokens?.[fg];
      const background = tokens?.[bg];
      if (foreground === undefined || background === undefined) {
        throw new Error(`Missing ${fg} or ${bg} in ${selector}`);
      }
      expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5);
    });
  },
);
