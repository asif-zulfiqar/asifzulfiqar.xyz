"use client";

import { useMediaQuery } from "@/components/motion/useMediaQuery";

/** The same condition as the `pinned` variant in globals.css. */
export const PINNED_QUERY =
  "(min-width: 901px) and (min-height: 640px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";

/** Whether the product panels are pinned: tall, with a sticky stage. */
export function usePinned(): boolean {
  return useMediaQuery(PINNED_QUERY);
}
