import Image from "next/image";
import Link from "next/link";
import { caseLabels, type CaseStudy } from "@/content/caseStudies";
import { site } from "@/content/site";
import { CaseName } from "./CaseName";

/** The coloured top: back link, name, intro, facts and the hero picture. */
export function CaseHeader({ study }: { study: CaseStudy }) {
  return (
    <header className="bg-(--project) px-gutter pt-[110px] text-white">
      <Link
        href={caseLabels.back.href}
        className="mb-6 inline-flex min-h-11 items-center font-bold underline underline-offset-[5px]"
      >
        {caseLabels.back.label}
      </Link>
      <CaseName study={study} as="h1" />
      <p className="mt-[clamp(26px,3.6vw,56px)] mb-[34px] max-w-[31em] text-lead">
        {study.intro}
      </p>
      <dl className="grid grid-cols-2 gap-5 border-t border-white/50 pt-[18px] pb-[clamp(36px,5vw,70px)] text-base min-[801px]:grid-cols-4">
        {study.facts.map(({ label, text, href }) => (
          <div key={label}>
            <dt className="font-bold">{label}</dt>
            <dd>
              {href === undefined ? (
                text
              ) : (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener"
                  // 44 px to press, one line of space.
                  className="-my-2.5 inline-flex min-h-11 items-center underline underline-offset-[3px]"
                >
                  {text}
                  <span className="sr-only"> {site.newTabHint}</span>
                </a>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <Image
        {...study.hero}
        alt={study.hero.alt}
        preload
        fetchPriority="high"
        sizes="(min-width: 1600px) calc(100vw - 128px), 92vw"
        className="h-auto w-full rounded-t-2xl shadow-[0_-10px_60px_var(--shadow-frame)]"
      />
    </header>
  );
}
