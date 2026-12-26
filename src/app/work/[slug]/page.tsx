import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyPage } from "@/components/case/CaseStudyPage";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  caseHeadline,
  casePath,
  caseSlugs,
  findCaseStudy,
} from "@/content/caseStudies";
import { person } from "@/content/search";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/pageMetadata";
import { caseStructuredData } from "@/lib/structuredData";

/**
 * Any other slug waits for its complete result, so it is a real 404. Without
 * this the first visit to one gets an empty shell with status 200 (ADR-029).
 */
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return caseSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const study = findCaseStudy((await params).slug);
  if (study === undefined) return { title: "Page not found" };
  const { searchTitle, description, slug, sharePicture } = study;
  return pageMetadata({
    siteName: site.name,
    path: casePath(slug),
    type: "article",
    title: searchTitle,
    description,
    shareTitle: `${searchTitle} | ${site.name}`,
    shareDescription: description,
    picture: sharePicture,
  });
}

export default async function CasePage({ params }: PageProps<"/work/[slug]">) {
  const study = findCaseStudy((await params).slug);
  if (study === undefined) notFound();
  const data = caseStructuredData(site.url, person, {
    path: casePath(study.slug),
    name: study.name,
    headline: caseHeadline(study),
    description: study.intro,
    picture: study.hero,
    published: study.published,
  });
  return (
    // The same target for the skip link and "Back to top" as on the homepage.
    <main
      id="top"
      tabIndex={-1}
      className="relative z-1 bg-white focus:outline-none"
    >
      <JsonLd data={data} />
      <CaseStudyPage study={study} />
    </main>
  );
}
