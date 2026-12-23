import { describe, expect, it } from "vitest";
import { sectionIds, site } from "./site";

describe("site content", () => {
  it("every header link points at a homepage section", () => {
    for (const { href } of [...site.nav, site.cta]) {
      expect(href).toMatch(/^\/#/);
      expect(sectionIds).toContain(href.slice(2));
    }
  });

  it("section ids are unique", () => {
    expect(new Set(sectionIds).size).toBe(sectionIds.length);
  });

  it("title and description fit search results (docs/content.md)", () => {
    expect(site.title.length).toBeLessThanOrEqual(60);
    expect(site.description.length).toBeLessThanOrEqual(155);
    expect(`${site.title} ${site.description}`).not.toMatch(/wordpress/i);
  });
});
