"use client";

import { useMediaQuery } from "./useMediaQuery";

/** False on the server, during hydration and under reduced motion. */
export function useMotionAllowed(): boolean {
  return useMediaQuery("(prefers-reduced-motion: no-preference)");
}
