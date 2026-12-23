"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";
import { passingRange } from "@/lib/screenProgress";
import { refreshAfterFonts } from "./refreshAfterFonts";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type TriviaMotionProps = {
  framesRef: RefObject<HTMLDivElement | null>;
  pinned: boolean;
};

/** How far a long page can move up before its end reaches the frame's edge. */
function travel(page: HTMLElement): number {
  return page.offsetHeight - (page.parentElement?.clientHeight ?? 0);
}

/**
 * Ties the long pages to the scroll: over the whole pinned stretch, or while
 * the frames pass through the window. Loaded on demand, because it brings GSAP.
 */
export function TriviaMotion({ framesRef, pinned }: TriviaMotionProps) {
  useGSAP(
    () => {
      const frames = framesRef.current;
      const panel = frames?.closest("article");
      if (!frames || !panel) return;

      const passing = () =>
        passingRange(frames.offsetHeight, window.innerHeight);
      const range = pinned
        ? { trigger: panel, start: "top top", end: "bottom bottom" }
        : {
            trigger: frames,
            start: () => `top ${passing().start}px`,
            end: () => `top ${passing().end}px`,
          };
      const pages = gsap.utils.toArray<HTMLElement>("[data-long-page]", frames);
      gsap.to(pages, {
        y: (_index: number, page: HTMLElement) => -travel(page),
        ease: "none",
        scrollTrigger: { ...range, scrub: true, invalidateOnRefresh: true },
      });
      return refreshAfterFonts();
    },
    { scope: framesRef, dependencies: [pinned], revertOnUpdate: true },
  );
  return null;
}
