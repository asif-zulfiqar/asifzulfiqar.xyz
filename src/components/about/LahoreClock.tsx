"use client";

import {
  CLOCK_SENTENCE,
  clockSentence,
  LONGEST_CLOCK_SENTENCE,
} from "@/content/about";
import { CLOCK_PLACEHOLDER, formatPakistanTime } from "@/lib/clock";
import { useNow } from "./useNow";

/**
 * The time in Lahore and how it compares with the visitor's. Nothing moves when
 * the browser fills it in. The time has a fixed width: its digits take 2.758em
 * in Inter Tight 700 with `tracking-large` (measured in Chromium). The longest
 * sentence, invisible in the same grid cell, keeps the height. It is plain text,
 * not a live region, so screen readers do not announce every tick.
 */
export function LahoreClock() {
  const now = useNow();
  const instant = now === null ? null : new Date(now);
  return (
    <>
      <p className="w-[2.77em] text-[length:clamp(60px,9.4vw,150px)] leading-[0.85] font-bold tracking-large whitespace-nowrap tabular-nums">
        {instant ? formatPakistanTime(instant) : CLOCK_PLACEHOLDER}
      </p>
      <p
        data-longest={LONGEST_CLOCK_SENTENCE}
        className="grid max-w-[26em] text-[length:clamp(18px,1.6vw,23px)] leading-[1.34] after:invisible after:col-start-1 after:row-start-1 after:content-[attr(data-longest)]"
      >
        <span className="col-start-1 row-start-1">
          {instant
            ? clockSentence(instant.getTimezoneOffset())
            : CLOCK_SENTENCE}
        </span>
      </p>
    </>
  );
}
