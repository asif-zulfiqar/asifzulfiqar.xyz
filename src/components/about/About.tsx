import { Fragment } from "react";
import { about, statementText } from "@/content/home";
import { splitWords } from "@/lib/scrollSteps";
import { AboutFillLoader } from "./AboutFillLoader";

const PILL =
  "absolute hidden items-center gap-2 rounded-full bg-ink px-4 py-[9px] text-[0.9375rem] font-medium text-paper before:size-2 before:rounded-full before:bg-current before:opacity-50 before:content-[''] min-[1024px]:inline-flex";

/** Pill places, in order of `about.pills`. Decorative, so only from 1024px, where they clear the text. */
const PILL_PLACES = [
  "top-[22%] right-[9%] rotate-6",
  "top-[48%] right-[22%] -rotate-[5deg]",
];

/**
 * Section 2: the about statement. Split into word spans on the server so the
 * scroll fill can work on them; every word is full ink until JS opts in.
 */
export function About() {
  const words = splitWords(statementText());

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative mx-auto max-w-[1440px] px-[clamp(16px,2vw,28px)] pt-[clamp(96px,16vh,200px)] pb-[clamp(80px,14vh,160px)]"
    >
      <h2
        id="about-title"
        data-fill-heading=""
        className="max-w-[21ch] font-display text-[clamp(2rem,5.6vw,5.4rem)] leading-[0.98] font-bold tracking-[-0.01em] text-pretty [font-stretch:80%]"
      >
        {words.map((word, index) => (
          <Fragment key={`${index}-${word}`}>
            {index > 0 ? " " : null}
            <span data-fill-word="">{word}</span>
          </Fragment>
        ))}
      </h2>
      {about.pills.map((label, index) => (
        <span
          key={label}
          aria-hidden="true"
          className={`${PILL} ${PILL_PLACES[index] ?? ""}`}
        >
          {label}
        </span>
      ))}
      <AboutFillLoader />
    </section>
  );
}
