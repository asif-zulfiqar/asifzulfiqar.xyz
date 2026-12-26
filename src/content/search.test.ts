import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { caseSlugs, caseStudies } from "./caseStudies";
import { homeSearch, homeSharePicture, person, portraits } from "./search";
import { site } from "./site";

const studies = caseSlugs.map((slug) => caseStudies[slug]);

/** Width and height from the frame header of a JPEG file. */
function jpegSize(file: Buffer): { width: number; height: number } {
  let at = 2;
  while (at < file.length) {
    const marker = file.readUInt16BE(at);
    if (marker >= 0xffc0 && marker <= 0xffc2) {
      return {
        height: file.readUInt16BE(at + 5),
        width: file.readUInt16BE(at + 7),
      };
    }
    at += 2 + file.readUInt16BE(at + 2);
  }
  throw new Error("No frame header");
}

function expectUnique(texts: readonly string[], limit: number) {
  for (const text of texts) {
    expect(text.length, text).toBeGreaterThan(0);
    expect(text.length, text).toBeLessThanOrEqual(limit);
  }
  expect(new Set(texts).size).toBe(texts.length);
}

describe("search texts", () => {
  it("titles are unique and at most 65 characters", () => {
    expectUnique(
      [
        homeSearch.title,
        ...studies.map((study) => `${study.searchTitle} | ${site.name}`),
      ],
      65,
    );
  });

  it("the homepage share title is at most 70 characters", () => {
    expectUnique([homeSearch.shareTitle], 70);
  });

  it("descriptions are unique and at most 160 characters", () => {
    expectUnique(
      [
        homeSearch.description,
        homeSearch.shareDescription,
        ...studies.map((study) => study.description),
      ],
      160,
    );
  });

  it("the homepage title and description do not mention WordPress", () => {
    expect(`${homeSearch.title} ${homeSearch.description}`).not.toMatch(
      /wordpress/i,
    );
  });

  it("the share description has his counts", () => {
    expect(homeSearch.shareDescription).toContain(
      "40+ web apps and 50+ WordPress sites",
    );
  });

  it("knowsAbout names tools and topics only", () => {
    expect(person.knowsAbout).toContain("Next.js");
    expect(person.knowsAbout).toContain("Voice agents");
    expect(person.knowsAbout).not.toContain("Responsive");
  });
});

describe("share pictures", () => {
  const pictures = [
    homeSharePicture,
    ...studies.map(({ sharePicture }) => sharePicture),
  ];

  // WhatsApp drops heavier ones.
  it.each(pictures)("$src is 1200 x 630 and under 300 kB", (picture) => {
    const file = readFileSync(`public${picture.src}`);
    expect(jpegSize(file)).toEqual({ width: 1200, height: 630 });
    expect(picture).toMatchObject({ width: 1200, height: 630 });
    expect(file.length).toBeLessThan(300_000);
    expect(picture.alt.length).toBeGreaterThan(0);
  });

  it.each(portraits)("$src has the size it says", ({ src, width, height }) => {
    expect(jpegSize(readFileSync(`public${src}`))).toEqual({ width, height });
  });
});
