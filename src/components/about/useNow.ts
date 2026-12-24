"use client";

import { useSyncExternalStore } from "react";
import { CLOCK_INTERVAL_MS } from "@/lib/clock";

let now: number | null = null;

/**
 * Reads the time at once and then at every tick, but only while the page is
 * visible. React ends the subscription when it hides the homepage behind a
 * case study, and starts it again after Back (ADR-031).
 */
function subscribe(onChange: () => void): () => void {
  let timer = 0;
  const tick = () => {
    now = Date.now();
    onChange();
  };
  const sync = () => {
    window.clearInterval(timer);
    if (document.hidden) return;
    tick();
    timer = window.setInterval(tick, CLOCK_INTERVAL_MS);
  };
  sync();
  document.addEventListener("visibilitychange", sync);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", sync);
  };
}

/** The current time in milliseconds. Null on the server and during hydration. */
export function useNow(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => now,
    () => null,
  );
}
