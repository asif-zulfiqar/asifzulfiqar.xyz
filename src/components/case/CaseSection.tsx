import type { ReactNode } from "react";
import type { CaseText } from "@/content/caseStudies";

type CaseSectionProps = {
  heading: string;
  ground?: "bg-white" | "bg-ground";
  children: ReactNode;
};

/** Heading left, content right; one column up to 800 px. */
export function CaseSection({
  heading,
  ground = "bg-white",
  children,
}: CaseSectionProps) {
  return (
    <section
      className={`grid gap-x-[clamp(28px,6vw,110px)] gap-y-5 px-gutter py-[clamp(60px,9vw,140px)] min-[801px]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] ${ground}`}
    >
      <h2 className="text-heading">{heading}</h2>
      {children}
    </section>
  );
}

type CaseTextSectionProps = {
  content: CaseText;
  /** What follows the text, such as a button. */
  children?: ReactNode;
};

/** A section with one leading sentence and some paragraphs. */
export function CaseTextSection({ content, children }: CaseTextSectionProps) {
  return (
    <CaseSection heading={content.heading}>
      <div className="grid max-w-[40em] content-start gap-[18px]">
        <p className="text-lead">{content.lead}</p>
        {content.paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
        {children}
      </div>
    </CaseSection>
  );
}
