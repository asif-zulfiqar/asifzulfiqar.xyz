"use client";

import { useState } from "react";
import { site } from "@/content/site";
import { formatLahoreTime } from "@/lib/clock";
import { useVisibleSecond } from "./useVisibleSecond";

/**
 * Where Asif is and what time it is there. Until the browser knows the time it
 * says the time zone. Plain text, not a live region: screen readers do not
 * announce the ticks. The width is reserved for the widest time, measured in
 * Chromium.
 */
export function LahoreTime() {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const now = useVisibleSecond(element);
  return (
    <span ref={setElement} className="whitespace-nowrap text-muted-on-ink">
      {site.localTime.place}{" "}
      <span className="inline-block w-[5.85em] tabular-nums">
        {now === null ? site.localTime.zone : formatLahoreTime(now)}
      </span>
    </span>
  );
}
