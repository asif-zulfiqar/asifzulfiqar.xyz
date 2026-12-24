import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyPage } from "@/components/case/CaseStudyPage";
import { casePath, caseSlugs, findCaseStudy } from "@/content/caseStudies";
import { site } from "@/content/site";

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
  const { name, description, slug } = study;
  const title = `${name} case study`;
  const fullTitle = `${title} | ${site.name}`;
  // The share image comes from opengraph-image.tsx in this folder.
  return {
    title,
    description,
    alternates: { canonical: casePath(slug) },
    openGraph: {
      type: "article",
      url: casePath(slug),
      siteName: site.name,
      title: fullTitle,
      description,
    },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}

export default async function CasePage({ params }: PageProps<"/work/[slug]">) {
  const study = findCaseStudy((await params).slug);
  if (study === undefined) notFound();
  return (
    // The same target for the skip link and "Back to top" as on the homepage.
    <main
      id="top"
      tabIndex={-1}
      className="relative z-1 bg-white focus:outline-none"
    >
      <CaseStudyPage study={study} />
    </main>
  );
}
