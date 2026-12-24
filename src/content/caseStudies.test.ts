import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { casePath, caseSlugs, caseStudies, findCaseStudy } from "./caseStudies";
import { arnio, trivia } from "./work";

const PUBLIC_DIR = fileURLToPath(new URL("../../public", import.meta.url));
const all = caseSlugs.map((slug) => caseStudies[slug]);

describe("case studies", () => {
  it("have the slugs the homepage links to", () => {
    expect(all.map((study) => study.slug)).toEqual([...caseSlugs]);
    expect(caseSlugs.map(casePath)).toEqual([
      trivia.caseStudy,
      arnio.caseStudy,
    ]);
    for (const slug of caseSlugs) {
      expect(findCaseStudy(slug)).toBe(caseStudies[slug]);
    }
  });

  it.each(["", "nope", "Arnio", "toString", "__proto__"])(
    "has no page for %j",
    (slug) => expect(findCaseStudy(slug)).toBeUndefined(),
  );

  it("each lead to another one", () => {
    for (const { slug, next } of all) {
      expect(caseSlugs).toContain(next);
      expect(next).not.toBe(slug);
    }
  });

  it("have pictures that exist, with alt text", () => {
    for (const { hero, gallery } of all) {
      for (const { src, alt } of [hero, ...gallery.map((g) => g.picture)]) {
        expect(existsSync(`${PUBLIC_DIR}${src}`), src).toBe(true);
        expect(alt.length).toBeGreaterThan(0);
      }
    }
  });

  it("have a description of their own that fits a search result", () => {
    const texts = all.map((study) => study.description);
    for (const text of texts) expect(text.length).toBeLessThanOrEqual(155);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("say which part was his", () => {
    const fact = (slug: "legacy-trivia" | "arnio", label: string) =>
      caseStudies[slug].facts.find((item) => item.label === label)?.text;
    expect(fact("legacy-trivia", "Not my part")).toMatch(
      /Unity build by another developer/,
    );
    expect(fact("arnio", "My part")).toBe("The complete front end");
    expect(fact("arnio", "Screens here")).toMatch(/demo data/);
  });

  it("show five flow steps for Legacy Trivia only", () => {
    expect(caseStudies["legacy-trivia"].flow?.steps).toHaveLength(5);
    expect(caseStudies.arnio.flow).toBeUndefined();
  });
});
