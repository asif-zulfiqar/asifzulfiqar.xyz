import Link from "next/link";
import {
  caseLabels,
  casePath,
  caseStudies,
  type CaseStudy,
} from "@/content/caseStudies";
import { AnswerFlow } from "./AnswerFlow";
import { CaseGallery } from "./CaseGallery";
import { CaseHeader } from "./CaseHeader";
import { CaseName } from "./CaseName";
import { CaseSection, CaseTextSection } from "./CaseSection";
import { HOT_KEY, PROJECT } from "./styles";

/** One case study, from the back link to the next case. */
export function CaseStudyPage({ study }: { study: CaseStudy }) {
  const { flow, decisions } = study;
  const next = caseStudies[study.next];
  return (
    <article className={PROJECT[study.ground]}>
      <CaseHeader study={study} />
      <CaseTextSection content={study.problem} />
      {flow && (
        <CaseSection heading={flow.heading} ground="bg-ground">
          <AnswerFlow
            text={flow.text}
            buttonLabel={flow.buttonLabel}
            steps={flow.steps}
          />
        </CaseSection>
      )}
      {/* White and grey take turns, with or without a flow above. */}
      <CaseSection
        heading={caseLabels.decisions}
        ground={flow ? "bg-white" : "bg-ground"}
      >
        <ul role="list">
          {decisions.map(({ title, text }) => (
            <li
              key={title}
              className="border-t-2 border-ink pt-[18px] pb-[30px]"
            >
              <h3 className="mb-2 text-[clamp(1.4375rem,2.2vw,2rem)] leading-[1.12] tracking-[-0.025em]">
                {title}
              </h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </CaseSection>
      <CaseGallery pictures={study.gallery} />
      <CaseTextSection content={study.result}>
        <div>
          <Link href={caseLabels.contact.href} className={HOT_KEY}>
            {caseLabels.contact.label}
          </Link>
        </div>
      </CaseTextSection>
      {/* The link ends above the place of the "Back to top" key. */}
      <div className="bg-ink pb-[clamp(84px,calc(8vw-12px),108px)] text-white">
        <Link
          href={casePath(next.slug)}
          className="block px-gutter pt-[clamp(50px,8vw,120px)] pb-3 no-underline focus-visible:-outline-offset-8"
        >
          <span className="mb-3.5 block text-[1.125rem]">
            {caseLabels.next}
          </span>{" "}
          <CaseName study={next} as="span" />
        </Link>
      </div>
    </article>
  );
}
