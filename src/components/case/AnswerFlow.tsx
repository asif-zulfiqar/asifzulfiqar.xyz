"use client";

import { useEffect, useState } from "react";
import type { CaseFlow } from "@/content/caseStudies";
import { HOT_KEY } from "./styles";

const STEP_MS = 900;

type AnswerFlowProps = Omit<CaseFlow, "heading">;

/**
 * Five steps that look like keycaps, and a button that lights and presses them
 * one after another, once. The list is complete without it. Under reduced
 * motion only the light moves.
 */
export function AnswerFlow({ text, buttonLabel, steps }: AnswerFlowProps) {
  // An object, so that pressing the button during step 0 also starts again.
  const [playing, setPlaying] = useState<{ step: number } | null>(null);

  useEffect(() => {
    if (playing === null) return;
    const next = playing.step + 1;
    const timer = window.setTimeout(
      () => setPlaying(next < steps.length ? { step: next } : null),
      STEP_MS,
    );
    return () => window.clearTimeout(timer);
  }, [playing, steps.length]);

  return (
    <>
      <div className="grid max-w-[40em] content-start justify-items-start gap-[18px]">
        <p>{text}</p>
        <button
          type="button"
          onClick={() => setPlaying({ step: 0 })}
          className={`${HOT_KEY} noscript:hidden`}
        >
          {buttonLabel}
        </button>
      </div>
      <ol
        role="list"
        className="col-span-full mt-6 grid gap-2.5 min-[801px]:grid-cols-5"
      >
        {steps.map((step, index) => (
          <li
            key={step.title}
            data-lit={index === playing?.step || undefined}
            className="rounded-2xl bg-white p-5 shadow-[0_6px_0_var(--edge)] data-lit:bg-(--project) data-lit:text-white motion-safe:transition-[transform,background-color,color,box-shadow] motion-safe:duration-250 motion-safe:data-lit:translate-y-1.5 motion-safe:data-lit:shadow-none"
          >
            <p className="mb-1.5 text-[0.875rem] min-[801px]:mb-[26px]">
              {step.who}
            </p>
            <h3 className="text-[1.25rem] leading-[1.1] tracking-[-0.02em]">
              {step.title}
            </h3>
            <p className="mt-2 text-small">{step.text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
