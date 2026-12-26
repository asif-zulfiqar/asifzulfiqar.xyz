"use client";

import {
  useId,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { keepInPlace } from "@/components/motion/sectionJump";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import {
  FAQ_START,
  FAQ_WIDE_QUERY,
  isOpen,
  pressQuestion,
} from "@/lib/faqState";

/** Wide, the questions are the left column. The last row takes what a long answer needs more. */
const LIST =
  "grid gap-y-10 scripted:max-[861px]:gap-y-2.5 scripted:min-[861px]:grid-cols-[41%_55%] scripted:min-[861px]:grid-rows-[repeat(var(--questions),auto)_1fr] scripted:min-[861px]:justify-between scripted:min-[861px]:gap-y-0";

const ITEM =
  "group grid gap-x-[4%] gap-y-4 border-t-2 border-ink pt-5 min-[861px]:grid-cols-[41%_55%] scripted:block scripted:border-0 scripted:pt-0 scripted:min-[861px]:contents";

/** A grid, so that the key fills the width its walls leave. */
const QUESTION =
  "text-lead scripted:grid scripted:grid-cols-[minmax(0,1fr)] scripted:min-[861px]:col-start-1 scripted:min-[861px]:mb-2 scripted:min-[861px]:group-last:mb-0";

const BUTTON =
  "keycap hidden min-h-[58px] cursor-pointer bg-ground px-[22px] py-[17px] text-left text-[1.1875rem] leading-tight font-medium tracking-[-0.015em] text-wrap [--key-radius:14px] focus-visible:outline-ink aria-expanded:keycap-hot scripted:block";

/** Wide, all answers share one cell, so the panel has the height of the longest at any time. */
const PANEL =
  "grid content-start gap-3 scripted:flex scripted:flex-col scripted:justify-between scripted:bg-ink scripted:text-white scripted:max-[861px]:mt-2.5 scripted:max-[861px]:gap-4 scripted:max-[861px]:rounded-[18px] scripted:max-[861px]:px-[22px] scripted:max-[861px]:py-6 scripted:max-[861px]:not-data-open:hidden scripted:min-[861px]:col-start-2 scripted:min-[861px]:row-start-1 scripted:min-[861px]:-row-end-1 scripted:min-[861px]:gap-[30px] scripted:min-[861px]:rounded-[26px] scripted:min-[861px]:p-[clamp(28px,3.6vw,58px)] scripted:min-[861px]:not-data-open:invisible";

type FaqListProps = {
  items: ReadonlyArray<{ question: string; answer: ReactNode }>;
};

/**
 * Questions as keycaps, one answer open at a time. CSS chooses the layout, and
 * without scripting it is a plain list of questions and answers.
 */
export function FaqList({ items }: FaqListProps) {
  const id = useId();
  const wide = useMediaQuery(FAQ_WIDE_QUERY);
  const [state, setState] = useState(FAQ_START);

  const press = (event: MouseEvent<HTMLButtonElement>, index: number) => {
    // The heading, because the face of the key moves when it is pressed.
    const heading = event.currentTarget.parentElement ?? event.currentTarget;
    keepInPlace(heading, () =>
      flushSync(() => setState(pressQuestion(state, index, wide))),
    );
  };

  return (
    <div
      className={LIST}
      style={{ "--questions": items.length } as CSSProperties}
    >
      {items.map(({ question, answer }, index) => {
        const open = isOpen(state, index, wide);
        return (
          <div key={question} className={ITEM}>
            <h3 className={QUESTION}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`${id}-${index}`}
                onClick={(event) => press(event, index)}
                className={BUTTON}
              >
                {question}
              </button>
              <span className="scripted:hidden">{question}</span>
            </h3>
            <div
              id={`${id}-${index}`}
              data-open={open || undefined}
              className={PANEL}
            >
              {answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
