import type { Metadata } from "next";

export type PageSearch = {
  readonly siteName: string;
  readonly path: string;
  readonly type: "website" | "article";
  readonly title: NonNullable<Metadata["title"]>;
  readonly description: string;
  readonly shareTitle: string;
  readonly shareDescription: string;
  readonly picture: {
    readonly src: string;
    readonly alt: string;
    readonly width: number;
    readonly height: number;
  };
};

/**
 * Everything a page tells search engines and link previews. It belongs to the
 * page and not to the layout, where a 404 would inherit "index" (ADR-042).
 */
export function pageMetadata(page: PageSearch): Metadata {
  const { src, alt, width, height } = page.picture;
  const share = { title: page.shareTitle, description: page.shareDescription };
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      ...share,
      type: page.type,
      url: page.path,
      siteName: page.siteName,
      locale: "en_US",
      images: [{ url: src, alt, width, height, type: "image/jpeg" }],
    },
    twitter: {
      ...share,
      card: "summary_large_image",
      images: [{ url: src, alt, width, height }],
    },
  };
}
