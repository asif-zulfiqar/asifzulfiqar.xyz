import { describe, expect, it } from "vitest";
import { hero, heroWordAt, heroWords } from "./hero";
import { keyRows } from "./keys";

describe("hero words", () => {
  it("run in the approved order, then start again", () => {
    expect([0, 1, 2, 3, 4].map((count) => heroWordAt(count).text)).toEqual([
      "web apps",
      "dashboards",
      "voice agents",
      "websites",
      "web apps",
    ]);
  });

  it("only press keys that exist, because unknown labels are ignored", () => {
    const labels = new Set(keyRows.flat().map((key) => key.label));
    for (const word of heroWords) {
      expect(word.keys.length).toBeGreaterThan(0);
      for (const key of word.keys) expect(labels).toContain(key);
    }
  });

  it("are all named in the h1", () => {
    for (const word of heroWords) expect(hero.heading).toContain(word.text);
  });
});
