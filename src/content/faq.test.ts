import { describe, expect, it } from "vitest";
import { casePath, caseSlugs } from "./caseStudies";
import { faqEntries } from "./faq";
import { process } from "./process";
import { sectionIds, site } from "./site";
import { targets } from "./targets";
import { nimbu } from "./work";

describe("faq", () => {
  it("has eight different questions, cost first", () => {
    expect(faqEntries[0]?.question).toBe("How much will it cost?");
    expect(new Set(faqEntries.map(({ question }) => question)).size).toBe(8);
    expect(faqEntries).toHaveLength(8);
  });

  it("answers every one, with a link to a known target", () => {
    for (const { answer, detail, link } of faqEntries) {
      expect(answer).not.toBe("");
      expect(detail).not.toBe("");
      expect(link.label).not.toBe("");
      expect(Object.values(targets)).toContain(link.href);
    }
  });
});

it("every target is a place on the homepage or a case study", () => {
  const places = [...sectionIds, nimbu.id, process.id, site.localTime.id];
  const known = [...places.map((id) => `#${id}`), ...caseSlugs.map(casePath)];
  for (const href of Object.values(targets)) expect(known).toContain(href);
});
