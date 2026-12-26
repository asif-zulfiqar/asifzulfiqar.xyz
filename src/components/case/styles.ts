import type { CaseStudy } from "@/content/caseStudies";

/** Sets `--project`, the one colour of a case study. */
export const PROJECT: Readonly<Record<CaseStudy["ground"], string>> = {
  trivia: "[--project:var(--trivia)]",
  arnio: "[--project:var(--arnio)]",
};

/** The orange key of a case study: a link or a button. */
export const HOT_KEY =
  "keycap inline-flex min-h-[50px] cursor-pointer items-center keycap-hot px-6 font-bold no-underline focus-visible:outline-ink";
