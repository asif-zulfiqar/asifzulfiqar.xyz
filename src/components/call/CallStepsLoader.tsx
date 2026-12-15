"use client";

import dynamic from "next/dynamic";

/** Loads the scroll story (and GSAP) after hydration, outside initial JS (ADR-011). */
export const CallStepsLoader = dynamic(
  () => import("./CallSteps").then((module) => module.CallSteps),
  { ssr: false },
);
