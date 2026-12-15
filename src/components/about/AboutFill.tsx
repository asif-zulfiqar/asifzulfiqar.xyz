"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DIM_OPACITY } from "@/lib/scrollSteps";
import { useClosestSection } from "../motion/useClosestSection";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Scroll fill for the about statement. Words are full ink by default; only
 * when motion is allowed does this dim them and fill them in, scrubbed.
 * Everything is reverted on unmount or when reduced motion turns on.
 */
export function AboutFill() {
  const [sectionRef, markerRef] = useClosestSection();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (section === null) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          q("[data-fill-word]"),
          { opacity: DIM_OPACITY },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.5,
            scrollTrigger: {
              trigger: q("[data-fill-heading]")[0] ?? section,
              start: "top 82%",
              end: "bottom 45%",
              scrub: 0.8,
            },
          },
        );
      });
    },
    { scope: sectionRef },
  );

  return <span ref={markerRef} hidden />;
}
