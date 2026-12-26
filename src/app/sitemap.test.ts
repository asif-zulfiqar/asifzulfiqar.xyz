import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { caseSlugs, caseStudies } from "@/content/caseStudies";
import { site } from "@/content/site";
import robots from "./robots";
import sitemap from "./sitemap";

const entries = sitemap();

describe("sitemap", () => {
  it("has exactly the pages that exist", () => {
    // A new page file must be added to the sitemap, and here.
    const pages = readdirSync("src/app", { recursive: true, encoding: "utf8" })
      .map((path) => path.replaceAll("\\", "/"))
      .filter((path) => /(^|\/)page\.tsx$/.test(path));
    expect(pages.sort()).toEqual(["page.tsx", "work/[slug]/page.tsx"]);
    expect(entries.map(({ url }) => url)).toEqual([
      site.url,
      ...caseSlugs.map((slug) => `${site.url}/work/${slug}`),
    ]);
  });

  it("dates the case studies only", () => {
    expect(entries.map(({ lastModified }) => lastModified)).toEqual([
      undefined,
      ...caseSlugs.map((slug) => caseStudies[slug].updated),
    ]);
    for (const entry of entries) {
      expect(entry).not.toHaveProperty("priority");
      expect(entry).not.toHaveProperty("changeFrequency");
    }
  });

  it("lists pictures that exist, each once per page", () => {
    for (const { images = [] } of entries) {
      expect(images.length).toBeGreaterThan(0);
      expect(new Set(images).size).toBe(images.length);
      for (const image of images) {
        expect(image.startsWith(`${site.url}/`)).toBe(true);
        expect(existsSync(`public${new URL(image).pathname}`), image).toBe(
          true,
        );
      }
    }
  });

  it("is named in robots.txt, which allows everything", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: `${site.url}/sitemap.xml`,
    });
  });
});
