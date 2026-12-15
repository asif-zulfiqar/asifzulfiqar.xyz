"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DIM_OPACITY, stepForProgress } from "@/lib/scrollSteps";
import { useClosestSection } from "../motion/useClosestSection";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type CallStepsProps = {
  /** CSS module class that turns on the tall section and sticky panel. */
  enhancedClass: string;
};

/**
 * Pinned scroll story for the call section, wide screens with motion only.
 * Adds the enhancing class, then maps scroll progress through the section to
 * the active step (data-active-step). Everything is undone on cleanup.
 */
export function CallSteps({ enhancedClass }: CallStepsProps) {
  const [sectionRef, markerRef] = useClosestSection();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (section === null || enhancedClass === "") return;
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
        () => {
          section.classList.add(enhancedClass);
          section.style.setProperty("--dim", String(DIM_OPACITY));
          const setStep = (self: ScrollTrigger) => {
            section.dataset.activeStep = String(stepForProgress(self.progress));
          };
          ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            onUpdate: setStep,
            onRefresh: setStep,
          });
          ScrollTrigger.refresh();
          return () => {
            section.classList.remove(enhancedClass);
            section.style.removeProperty("--dim");
            delete section.dataset.activeStep;
          };
        },
      );
    },
    { scope: sectionRef, dependencies: [enhancedClass] },
  );

  return <span ref={markerRef} hidden />;
}
