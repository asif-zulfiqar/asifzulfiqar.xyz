"use client";

import dynamic from "next/dynamic";

/** Loads the scroll fill (and GSAP) after hydration, outside initial JS (ADR-011). */
export const AboutFillLoader = dynamic(
  () => import("./AboutFill").then((module) => module.AboutFill),
  { ssr: false },
);
