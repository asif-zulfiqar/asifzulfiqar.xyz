import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  arnio,
  arnioScreens,
  siteList,
  trivia,
  triviaScreens,
  type Product,
} from "./work";

const PUBLIC_DIR = fileURLToPath(new URL("../../public", import.meta.url));
const products: readonly Product[] = [trivia, arnio];
const pictures = [
  triviaScreens.page,
  triviaScreens.phone,
  ...arnioScreens.list.map((screen) => screen.picture),
  ...siteList.flatMap(({ picture, phone }) =>
    phone === undefined ? [picture] : [picture, phone],
  ),
];

describe("work", () => {
  it.each(pictures.map((picture) => [picture.src, picture] as const))(
    "%s exists and has alt text",
    (src, { alt, width, height }) => {
      expect(existsSync(`${PUBLIC_DIR}${src}`)).toBe(true);
      expect(alt.length).toBeGreaterThan(0);
      expect(width).toBeGreaterThan(0);
      expect(height).toBeGreaterThan(0);
    },
  );

  it("links only to https pages", () => {
    const links = [
      ...products.flatMap(({ live }) => (live ? [live.href] : [])),
      ...siteList.map((site) => site.href),
    ];
    expect(links).toHaveLength(4);
    for (const href of links) expect(new URL(href).protocol).toBe("https:");
  });

  it("offers a case study for both products", () => {
    expect(products.map((product) => product.caseStudy)).toEqual([
      "/work/legacy-trivia",
      "/work/arnio",
    ]);
  });

  it("says which part of each product was his", () => {
    expect(trivia.needed).toMatch(/built by another developer/);
    expect(arnio.built).toMatch(/^The front end/);
    expect(arnioScreens.note).toBe("Screens show demo data.");
  });
});
