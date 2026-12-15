import { readFileSync, readdirSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { THEME_SELECTORS, parseCustomPropertyBlocks } from "../lib/cssTokens";

const SRC_DIR = fileURLToPath(new URL("..", import.meta.url));
const TOKENS_FILE = join("styles", "tokens.css");
const REQUIRED_TOKENS = [
  "--paper",
  "--ice",
  "--ink",
  "--muted",
  "--accent",
  "--on-accent",
  "--line",
];

const blocks = parseCustomPropertyBlocks(
  readFileSync(join(SRC_DIR, TOKENS_FILE), "utf8"),
);

describe("tokens.css", () => {
  it.each(Object.entries(THEME_SELECTORS))(
    "%s theme defines every token",
    (_name, selector) => {
      const tokens = blocks.get(selector) ?? {};
      expect(Object.keys(tokens).sort()).toEqual([...REQUIRED_TOKENS].sort());
    },
  );

  it("uses the same values for system dark and chosen dark", () => {
    expect(blocks.get(THEME_SELECTORS.darkSystem)).toEqual(
      blocks.get(THEME_SELECTORS.darkChosen),
    );
  });

  it("derives --line from --ink instead of a literal", () => {
    for (const selector of Object.values(THEME_SELECTORS)) {
      expect(blocks.get(selector)?.["--line"]).toBe(
        "color-mix(in srgb, var(--ink) 16%, transparent)",
      );
    }
  });
});

// ADR-009: colour literals live only in tokens.css.
const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".css",
  ".svg",
  ".json",
]);
const HEX_COLOUR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/i;
const COLOUR_FUNCTION = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i;

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
}

function isExempt(file: string): boolean {
  const rel = relative(SRC_DIR, file);
  return (
    rel === TOKENS_FILE ||
    /\.test\.tsx?$/.test(rel) ||
    rel.split(sep).includes("__tests__")
  );
}

describe("colour literals", () => {
  const files = listFiles(SRC_DIR).filter(
    (file) => TEXT_EXTENSIONS.has(extname(file)) && !isExempt(file),
  );

  it("scans real source files", () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it.each(files.map((file) => [relative(SRC_DIR, file), file]))(
    "%s has no hex or colour-function literal",
    (_rel, file) => {
      const text = readFileSync(file, "utf8");
      expect(text).not.toMatch(HEX_COLOUR);
      expect(text).not.toMatch(COLOUR_FUNCTION);
    },
  );

  it("the patterns catch what they should", () => {
    expect("color: #2B3CFF;").toMatch(HEX_COLOUR);
    expect('fill="#fff"').toMatch(HEX_COLOUR);
    expect("rgba(0,0,0,.5)").toMatch(COLOUR_FUNCTION);
    expect("oklch(0.5 0.2 260)").toMatch(COLOUR_FUNCTION);
    expect('href="#top"').not.toMatch(HEX_COLOUR);
    expect('href="#about"').not.toMatch(HEX_COLOUR);
  });
});
