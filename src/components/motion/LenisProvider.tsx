"use client";

import { useEffect, type ReactNode } from "react";
import type * as SmoothScroll from "./smoothScroll";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

type SmoothScrollModule = typeof SmoothScroll;

/**
 * Smooth scroll for the whole page. Off under reduced motion, and switches on
 * or off live when that setting changes. GSAP and Lenis load after hydration
 * (ADR-011), so they stay out of the initial bundle. Renders children unchanged.
 */
export function LenisProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
    let stop: (() => void) | null = null;
    let disposed = false;
    let loading: Promise<SmoothScrollModule> | null = null;

    const start = ({ startSmoothScroll }: SmoothScrollModule) => {
      // Re-check: the effect may have been torn down, or the setting changed, while loading.
      if (disposed || stop !== null || reducedMotion.matches) return;
      stop = startSmoothScroll();
    };

    const sync = () => {
      if (reducedMotion.matches) {
        stop?.();
        stop = null;
        return;
      }
      loading ??= import("./smoothScroll");
      loading.then(start).catch(() => {
        // Chunk failed to load: native scrolling stays, which is a complete experience.
      });
    };

    sync();
    reducedMotion.addEventListener("change", sync);
    return () => {
      disposed = true;
      reducedMotion.removeEventListener("change", sync);
      stop?.();
      stop = null;
    };
  }, []);

  return children;
}
