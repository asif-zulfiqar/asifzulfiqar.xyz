import { describe, expect, it } from "vitest";
import {
  caseHeadline,
  casePath,
  caseSlugs,
  caseStudies,
} from "@/content/caseStudies";
import { person, portraits, widePortrait } from "@/content/search";
import { site } from "@/content/site";
import {
  absoluteUrl,
  caseStructuredData,
  homeStructuredData,
  toScriptText,
  type JsonLdValue,
} from "./structuredData";

const home = homeStructuredData(site.url, person, portraits, widePortrait);
const cases = caseSlugs.map((slug) => {
  const study = caseStudies[slug];
  return caseStructuredData(site.url, person, {
    path: casePath(slug),
    name: study.name,
    headline: caseHeadline(study),
    description: study.intro,
    picture: study.hero,
    published: study.published,
  });
});

/** Every text and number in the data, with the empty lists and objects. */
function leaves(value: JsonLdValue): readonly JsonLdValue[] {
  if (typeof value !== "object") return [value];
  const children = Object.values(value);
  return children.length === 0 ? [value] : children.flatMap(leaves);
}

function types(nodes: readonly JsonLdValue[]) {
  return nodes.map((node) =>
    typeof node === "object" && "@type" in node ? node["@type"] : undefined,
  );
}

describe("structured data", () => {
  it.each([home, ...cases])("has no empty value (%#)", (data) => {
    for (const leaf of leaves(data["@graph"])) {
      if (typeof leaf === "number") expect(leaf).toBeGreaterThan(0);
      else expect(leaf).toMatch(/\S/);
    }
  });

  it.each([home, ...cases])(
    "has only known, absolute addresses (%#)",
    (data) => {
      const profiles: readonly string[] = person.profiles;
      const texts = leaves(data["@graph"]).filter(
        (leaf) => typeof leaf === "string",
      );
      const addresses = texts.filter((text) => /^(\/|#|\w+:\/\/)/.test(text));
      expect(addresses.length).toBeGreaterThan(0);
      for (const address of addresses) {
        const onSite =
          address === site.url || address.startsWith(`${site.url}/`);
        expect(onSite || profiles.includes(address), address).toBe(true);
      }
    },
  );

  it("describes the site, the page and the person on the homepage", () => {
    expect(types(home["@graph"])).toEqual(["WebSite", "ProfilePage", "Person"]);
    expect(home["@graph"][2]).toMatchObject({
      "@id": `${site.url}/#person`,
      jobTitle: "Full-stack developer",
      sameAs: site.profiles.map(({ href }) => href),
      address: { addressLocality: "Lahore", addressCountry: "PK" },
    });
  });

  it("gives away no email, employer or school", () => {
    expect(toScriptText(home)).not.toMatch(/@gmail|email|worksFor|alumniOf/);
  });

  it("describes an article and its place on a case study page", () => {
    expect(cases.map((data) => types(data["@graph"]))).toEqual(
      caseSlugs.map(() => ["Article", "BreadcrumbList"]),
    );
    expect(cases.map((data) => data["@graph"][0])).toMatchObject([
      { headline: "Legacy Trivia case study", datePublished: "2026-12-24" },
      { headline: "Arnio case study", datePublished: "2026-12-24" },
    ]);
  });

  it("cannot close its script tag", () => {
    const text = toScriptText({
      "@context": "https://schema.org",
      "@graph": ["</script><b>"],
    });
    expect(text).not.toContain("<");
    expect(JSON.parse(text)).toMatchObject({ "@graph": ["</script><b>"] });
  });

  it("writes the homepage without a slash at the end", () => {
    expect(absoluteUrl("https://a.b", "/")).toBe("https://a.b");
    expect(absoluteUrl("https://a.b", "/c")).toBe("https://a.b/c");
  });
});
