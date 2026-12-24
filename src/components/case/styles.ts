import type { CaseStudy } from "@/content/caseStudies";

/** Sets `--project`, the one colour of a case study. */
export const PROJECT: Readonly<Record<CaseStudy["ground"], string>> = {
  trivia: "[--project:var(--trivia)]",
  arnio: "[--project:var(--arnio)]",
};

/** The orange key of a case study: a link or a button. */
export const HOT_KEY =
  "keycap inline-flex min-h-[50px] cursor-pointer items-center rounded-xl bg-hot px-6 font-bold text-on-hot no-underline [--key-edge:var(--hot-edge)] focus-visible:outline-ink";
