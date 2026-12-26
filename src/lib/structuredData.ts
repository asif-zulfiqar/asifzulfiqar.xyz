/** Structured data (JSON-LD) for search engines, made from the content. */

export type JsonLdValue =
  | string
  | number
  | readonly JsonLdValue[]
  | { readonly [key: string]: JsonLdValue };

export type JsonLdGraph = {
  readonly "@context": "https://schema.org";
  readonly "@graph": readonly JsonLdValue[];
};

type Picture = {
  readonly src: string;
  readonly width: number;
  readonly height: number;
};

export type PersonFacts = {
  readonly name: string;
  readonly nameAndRole: string;
  readonly jobTitle: string;
  readonly description: string;
  readonly city: string;
  readonly country: string;
  readonly profiles: readonly string[];
  readonly knowsAbout: readonly string[];
};

export type ArticleFacts = {
  readonly path: string;
  readonly name: string;
  readonly headline: string;
  readonly description: string;
  readonly picture: Picture;
  readonly published: string;
};

/** The full address of a path. The homepage has no slash at the end, as in its canonical. */
export function absoluteUrl(siteUrl: string, path: string): string {
  return path === "/" ? siteUrl : `${siteUrl}${path}`;
}

function graph(...nodes: readonly JsonLdValue[]): JsonLdGraph {
  return { "@context": "https://schema.org", "@graph": nodes };
}

function image(siteUrl: string, { src, width, height }: Picture): JsonLdValue {
  return {
    "@type": "ImageObject",
    url: absoluteUrl(siteUrl, src),
    width,
    height,
  };
}

const personId = (siteUrl: string) => `${siteUrl}/#person`;

export function homeStructuredData(
  siteUrl: string,
  person: PersonFacts,
  portraits: readonly Picture[],
  mainPortrait: Picture,
): JsonLdGraph {
  return graph(
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: person.name,
      alternateName: person.nameAndRole,
      url: siteUrl,
    },
    {
      "@type": "ProfilePage",
      "@id": `${siteUrl}/#profile`,
      url: siteUrl,
      name: person.nameAndRole,
      isPartOf: { "@id": `${siteUrl}/#website` },
      mainEntity: { "@id": personId(siteUrl) },
      primaryImageOfPage: image(siteUrl, mainPortrait),
    },
    {
      "@type": "Person",
      "@id": personId(siteUrl),
      name: person.name,
      jobTitle: person.jobTitle,
      description: person.description,
      url: siteUrl,
      image: portraits.map(({ src }) => absoluteUrl(siteUrl, src)),
      sameAs: person.profiles,
      address: {
        "@type": "PostalAddress",
        addressLocality: person.city,
        addressCountry: person.country,
      },
      knowsAbout: person.knowsAbout,
    },
  );
}

export function caseStructuredData(
  siteUrl: string,
  person: Pick<PersonFacts, "name">,
  article: ArticleFacts,
): JsonLdGraph {
  const url = absoluteUrl(siteUrl, article.path);
  // Named here too: a reader of this page alone does not see the homepage.
  const author = {
    "@type": "Person",
    "@id": personId(siteUrl),
    name: person.name,
    url: siteUrl,
  };
  return graph(
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: article.headline,
      description: article.description,
      image: image(siteUrl, article.picture),
      datePublished: article.published,
      mainEntityOfPage: url,
      author,
      publisher: author,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: person.name,
          item: siteUrl,
        },
        { "@type": "ListItem", position: 2, name: article.name, item: url },
      ],
    },
  );
}

/** Text for a `<script>`: with `<` escaped, no content can close the tag. */
export function toScriptText(data: JsonLdGraph): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
