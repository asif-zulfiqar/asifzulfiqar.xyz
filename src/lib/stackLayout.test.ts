import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STACK_NARROW_MAX, STACK_PINNED_QUERY } from "./stackLayout";

describe("the pinned stack", () => {
  it("uses the same condition as the CSS", () => {
    const css = readFileSync(
      new URL("../styles/globals.css", import.meta.url),
      "utf8",
    );
    const condition = /@custom-variant pinned-stack \(@media ([^;]+)\);/.exec(
      css,
    )?.[1];
    expect(condition?.replace(/\s+/g, " ")).toBe(STACK_PINNED_QUERY);
  });

  it("changes layout where the condition changes", () => {
    expect(STACK_PINNED_QUERY).toContain(`(max-width: ${STACK_NARROW_MAX}px)`);
    expect(STACK_PINNED_QUERY).toContain(
      `(min-width: ${STACK_NARROW_MAX + 1}px)`,
    );
  });
});
