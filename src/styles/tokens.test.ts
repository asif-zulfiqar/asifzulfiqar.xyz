import { readFileSync, readdirSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "../lib/contrast";
import { parseCustomPropertyBlocks } from "../lib/cssTokens";

const SRC_DIR = fileURLToPath(new URL("..", import.meta.url));
const TOKENS_FILE = join("styles", "tokens.css");
const tokens =
  parseCustomPropertyBlocks(
    readFileSync(join(SRC_DIR, TOKENS_FILE), "utf8"),
  ).get(":root") ?? {};

function token(name: string): string {
  const value = tokens[name];
  if (value === undefined) throw new Error(`Missing token ${name}`);
  return value;
}

/** Every text colour on every ground it is used on. AA for normal text. */
const TEXT_PAIRS: readonly (readonly [text: string, ground: string])[] = [
  ["--ink", "--ground"],
  ["--ink", "--white"],
  ["--muted", "--ground"],
  ["--muted", "--white"],
  ["--on-hot", "--hot"],
  ["--on-hot", "--hot-hover"],
  ["--white", "--ink"],
  ["--white", "--night"],
  ["--muted-on-ink", "--ink"],
  ["--muted-on-ink", "--night"],
  ["--white", "--trivia"],
  ["--white", "--arnio"],
  ["--ink", "--nimbu"],
  ["--white", "--device"],
  ["--white", "--key-dark"],
  ["--ink", "--key-light"],
  ["--ink", "--key-mid"],
];

describe("tokens.css", () => {
  it.each(TEXT_PAIRS)("%s on %s passes AA", (text, ground) => {
    expect(contrastRatio(token(text), token(ground))).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it("text on the lilac panel has a contrast of 7:1", () => {
    expect(
      contrastRatio(token("--ink"), token("--nimbu")),
    ).toBeGreaterThanOrEqual(7);
  });

  it("keycap edges show on the lilac panel", () => {
    expect(
      contrastRatio(token("--nimbu-edge"), token("--nimbu")),
    ).toBeGreaterThan(2.5);
  });
});

// Colour literals live only in tokens.css.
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
    expect("rgba(0,0,0,.5)").toMatch(COLOUR_FUNCTION);
    expect('href="#about"').not.toMatch(HEX_COLOUR);
  });
});
