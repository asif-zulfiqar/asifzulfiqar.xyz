"use client";

import { useCallback, useSyncExternalStore } from "react";
import { untilNextSecond } from "@/lib/clock";

let now: number | null = null;

/**
 * The time in milliseconds, renewed at every full second while the element is
 * on screen and the page is visible. Null at any other time, on the server and
 * during hydration, so an old time is never shown. Pass the element from a
 * state ref: `ref={setElement}`.
 */
export function useVisibleSecond(element: HTMLElement | null): number | null {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (element === null) return () => {};
      let timer = 0;
      let onScreen = false;

      const tick = () => {
        now = Date.now();
        // Counted again every time: an interval would drift off the second.
        timer = window.setTimeout(tick, untilNextSecond(now));
        onChange();
      };
      const stop = () => {
        window.clearTimeout(timer);
        now = null;
      };
      const sync = () => {
        stop();
        if (onScreen && !document.hidden) tick();
        else onChange();
      };

      const observer = new IntersectionObserver((entries) => {
        onScreen = entries.at(-1)?.isIntersecting ?? false;
        sync();
      });
      observer.observe(element);
      document.addEventListener("visibilitychange", sync);
      return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", sync);
        stop();
      };
    },
    [element],
  );
  return useSyncExternalStore(
    subscribe,
    () => now,
    () => null,
  );
}
