import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { learningPath, portrait, projectCounts } from "./about";

describe("about content", () => {
  it("has his own two counts and the five steps in order", () => {
    expect(projectCounts.map(({ count }) => count)).toEqual(["40+", "50+"]);
    expect(learningPath.map(({ name }) => name)).toEqual([
      "HTML, CSS, JS",
      "WordPress",
      "React and Next.js",
      "Node and databases",
      "Voice agents",
    ]);
  });

  it("names a portrait that exists, with its real size", () => {
    const file = readFileSync(`public${portrait.src}`);
    // The size in the extended WebP header, which every transparent file has.
    expect(file.toString("latin1", 12, 16)).toBe("VP8X");
    expect(file.readUIntLE(24, 3) + 1).toBe(portrait.width);
    expect(file.readUIntLE(27, 3) + 1).toBe(portrait.height);
  });
});
