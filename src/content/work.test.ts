import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { toolLogos } from "@/icons/logos";
import {
  arnio,
  arnioScreens,
  nimbu,
  nimbuScreens,
  trivia,
  triviaScreens,
  type Product,
} from "./work";

const PUBLIC_DIR = fileURLToPath(new URL("../../public", import.meta.url));
const products: readonly Product[] = [trivia, arnio, nimbu];
const pictures = [
  triviaScreens.page,
  triviaScreens.phone,
  ...arnioScreens.list.map((screen) => screen.picture),
  nimbuScreens.page,
  nimbuScreens.phone,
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
    const links = products.flatMap(({ live }) => (live ? [live.href] : []));
    expect(links).toHaveLength(2);
    for (const href of links) expect(new URL(href).protocol).toBe("https:");
  });

  it("offers a case study for Legacy Trivia and Arnio only", () => {
    expect(products.map((product) => product.caseStudy)).toEqual([
      "/work/legacy-trivia",
      "/work/arnio",
      undefined,
    ]);
  });

  it("has a logo for every tool but Zustand and Recharts", () => {
    const tools = new Set(products.flatMap((product) => product.tools));
    expect([...tools].filter((tool) => toolLogos[tool] === undefined)).toEqual([
      "Zustand",
      "Recharts",
    ]);
  });

  it("says which part of each product was his", () => {
    expect(trivia.needed).toMatch(/built by another developer/);
    expect(arnio.built).toMatch(/^The front end/);
    expect(arnioScreens.note).toBe("Screens show demo data.");
    expect(nimbu.built).toMatch(/^The whole front end/);
  });

  it("says that the Nimbu brand is not the original one", () => {
    expect(nimbu.needed).toMatch(/Shown here with a new brand\.$/);
  });
});
