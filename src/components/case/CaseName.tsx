import type { CSSProperties } from "react";
import type { CaseStudy } from "@/content/caseStudies";

type CaseNameProps = {
  study: CaseStudy;
  /** The page name, or the smaller role it has in the link to the next case. */
  as: "h1" | "span";
};

/**
 * A project name across the whole row, sized in CSS (ADR-020). A short name
 * would be taller than the window, so the window height limits it.
 */
export function CaseName({ study, as: Tag }: CaseNameProps) {
  const style: CSSProperties & Record<"--name-width", number> = {
    "--name-width": study.nameWidth,
  };
  return (
    <span className="@container block">
      <Tag
        style={style}
        className={`block leading-[0.86] font-semibold tracking-[-0.052em] whitespace-nowrap ${
          Tag === "h1"
            ? "text-[length:min(calc(100cqi/var(--name-width)),38svh)]"
            : "text-[length:min(calc(100cqi/var(--name-width)),44svh)]"
        }`}
      >
        {study.name}
      </Tag>
    </span>
  );
}
