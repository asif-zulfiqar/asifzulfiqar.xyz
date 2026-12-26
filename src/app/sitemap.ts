import type { MetadataRoute } from "next";
import { portrait } from "@/content/about";
import { casePath, caseSlugs, caseStudies } from "@/content/caseStudies";
import { serviceList } from "@/content/services";
import { site } from "@/content/site";
import { arnioScreens, nimbuScreens, triviaScreens } from "@/content/work";
import { absoluteUrl } from "@/lib/structuredData";

function addresses(pictures: readonly { readonly src: string }[]): string[] {
  return pictures.map(({ src }) => absoluteUrl(site.url, src));
}

/** Every page with the pictures on it. The homepage has no date, because no true one is kept. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl(site.url, "/"),
      images: addresses([
        portrait,
        ...serviceList.map(({ picture }) => picture),
        triviaScreens.page,
        triviaScreens.phone,
        ...arnioScreens.list.map(({ picture }) => picture),
        nimbuScreens.page,
        nimbuScreens.phone,
      ]),
    },
    ...caseSlugs.map((slug) => {
      const { hero, gallery, updated } = caseStudies[slug];
      return {
        url: absoluteUrl(site.url, casePath(slug)),
        lastModified: updated,
        images: addresses([hero, ...gallery.map(({ picture }) => picture)]),
      };
    }),
  ];
}
