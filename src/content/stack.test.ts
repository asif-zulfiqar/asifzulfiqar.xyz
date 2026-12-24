import { describe, expect, it } from "vitest";
import { CONTACT_KEY, keyRows } from "./keys";
import { stackGroups } from "./stack";

describe("stackGroups", () => {
  it("are the four approved ones, one per row of keys", () => {
    expect(stackGroups.map((group) => group.name)).toEqual([
      "Front end",
      "Back end",
      "Voice",
      "Websites",
    ]);
    expect(stackGroups).toHaveLength(keyRows.length);
  });

  it("list every key of their row in order, except the contact key", () => {
    expect(
      stackGroups.map((group) => group.tools.map((tool) => tool.name)),
    ).toEqual(
      keyRows.map((row) =>
        row.map((key) => key.label).filter((label) => label !== CONTACT_KEY),
      ),
    );
  });

  it("say something about every group and tool", () => {
    for (const { summary, tools } of stackGroups) {
      expect(summary).toMatch(/\.$/);
      for (const { text } of tools) expect(text.length).toBeGreaterThan(10);
    }
  });
});
