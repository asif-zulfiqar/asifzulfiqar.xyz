"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { screenAt } from "@/lib/screenProgress";
import { refreshAfterFonts } from "./refreshAfterFonts";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type ArnioMotionProps = {
  /** State, not a ref: a ref is still empty when React shows the page again (ADR-031). */
  frames: HTMLDivElement | null;
  count: number;
  /** Must keep its identity between renders. */
  onScreen: (index: number) => void;
};

/** Chooses the screen from the scroll while the panel is pinned. */
export function ArnioMotion({ frames, count, onScreen }: ArnioMotionProps) {
  useGSAP(
    () => {
      const panel = frames?.closest("article");
      if (!panel) return;
      const show = ({ progress }: ScrollTrigger) =>
        onScreen(screenAt(progress, count));
      ScrollTrigger.create({
        trigger: panel,
        start: "top top",
        end: "bottom bottom",
        onUpdate: show,
        onRefresh: show,
      });
      return refreshAfterFonts();
    },
    {
      dependencies: [frames, count, onScreen],
      revertOnUpdate: true,
    },
  );
  return null;
}
