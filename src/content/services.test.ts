import { describe, expect, it } from "vitest";
import { keyRows } from "./keys";
import { serviceList } from "./services";
import { sectionIds } from "./site";
import { arnio, sites, trivia } from "./work";

describe("services", () => {
  it("are the four approved ones, with WordPress never first", () => {
    expect(serviceList.map((service) => service.name)).toEqual([
      "Web app or SaaS",
      "Dashboard or CRM",
      "Business website",
      "Voice or chat agent",
    ]);
  });

  it("only name keys that are on the keyboard", () => {
    const labels = keyRows.flat().map((key) => key.label);
    for (const { keys } of serviceList) {
      expect(keys.length).toBeGreaterThan(0);
      expect(new Set(keys).size).toBe(keys.length);
      for (const key of keys) expect(labels).toContain(key);
    }
  });

  it("link to sections and pages that exist", () => {
    const ids = [...sectionIds, sites.id].map((id) => `#${id}`);
    for (const { link } of serviceList) {
      expect([...ids, trivia.caseStudy, arnio.caseStudy]).toContain(link.href);
    }
  });
});
