"use client";

import { useCallback, useRef, type RefObject } from "react";

/**
 * Lets a small client enhancer, rendered inside a server-rendered section,
 * scope itself to that section. Put the returned callback ref on an element
 * the enhancer renders; the section ref is set during commit, before
 * `useGSAP` (a layout effect) runs.
 */
export function useClosestSection(): [
  RefObject<HTMLElement | null>,
  (node: HTMLElement | null) => void,
] {
  const sectionRef = useRef<HTMLElement | null>(null);
  const markerRef = useCallback((node: HTMLElement | null) => {
    sectionRef.current = node?.closest("section") ?? null;
  }, []);
  return [sectionRef, markerRef];
}
