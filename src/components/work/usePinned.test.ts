import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { PINNED_QUERY } from "./usePinned";

it("uses the same condition as the CSS", () => {
  const css = readFileSync(
    new URL("../../styles/globals.css", import.meta.url),
    "utf8",
  );
  const condition = /@custom-variant pinned \(@media ([^;]+)\);/.exec(css)?.[1];
  expect(condition?.replace(/\s+/g, " ")).toBe(PINNED_QUERY);
});
