import { describe, expect, it } from "vitest";
import { parseCustomPropertyBlocks, readColourTokens } from "./cssTokens";

describe("parseCustomPropertyBlocks", () => {
  it("reads top-level and media-nested rules, ignoring comments", () => {
    const css = `
      /* :root { --ignored: 1; } */
      :root { color-scheme: light; --a: 1px; --b: var(--a); }
      @media (min-width: 1px) {
        .x:not([y="z"]) { --a: 2px; }
      }
    `;
    const blocks = parseCustomPropertyBlocks(css);
    expect([...blocks.keys()]).toEqual([":root", '.x:not([y="z"])']);
    expect(blocks.get(":root")).toEqual({ "--a": "1px", "--b": "var(--a)" });
    expect(blocks.get('.x:not([y="z"])')).toEqual({ "--a": "2px" });
  });
});

describe("readColourTokens", () => {
  it("reads and trims each token through the getter", () => {
    const values: Record<string, string> = {
      "--ink": " #0a1226",
      "--accent": "#2b3cff ",
    };
    expect(
      readColourTokens(["--ink", "--accent"], (name) => values[name] ?? ""),
    ).toEqual({
      "--ink": "#0a1226",
      "--accent": "#2b3cff",
    });
  });

  it("falls back to currentColor when a token is empty", () => {
    expect(readColourTokens(["--ink"], () => "  ")).toEqual({
      "--ink": "currentColor",
    });
  });
});
