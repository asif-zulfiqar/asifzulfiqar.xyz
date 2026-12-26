"use client";

import { Fragment, useState } from "react";
import { useMotionAllowed } from "@/components/motion/useMotionAllowed";
import { site } from "@/content/site";
import { CLOCK_PLACES, formatLahoreTime } from "@/lib/clock";
import { RollingDigit } from "./RollingDigit";
import { useVisibleSecond } from "./useVisibleSecond";

/**
 * Where Asif is and what time it is there, exactly as high as a key beside it.
 * Until the browser knows the time it says the time zone. The digits are one
 * picture with the time as its name, not a live region: screen readers do not
 * announce the ticks. The width is fixed, so nothing moves when the time comes.
 */
export function LahoreTime() {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const now = useVisibleSecond(element);
  const animated = useMotionAllowed();
  const time = now === null ? null : formatLahoreTime(now);
  return (
    <div
      ref={setElement}
      id={site.localTime.id}
      className="flex h-14 w-[225px] flex-col justify-between whitespace-nowrap"
    >
      <span className="text-[9px] leading-none text-muted-on-ink">
        {site.localTime.place}
      </span>{" "}
      {time === null ? (
        <span className="text-[44px] leading-none font-semibold tracking-large">
          {site.localTime.zone}
        </span>
      ) : (
        <div
          role="img"
          aria-label={time}
          className="flex text-[44px] leading-none font-semibold tracking-large select-none"
        >
          {CLOCK_PLACES.map(({ at, size }, index) => (
            <Fragment key={at}>
              {index > 0 && index % 2 === 0 && (
                <span className="w-[0.3em] text-center">:</span>
              )}
              <RollingDigit
                value={Number(time[at])}
                size={size}
                animated={animated}
              />
            </Fragment>
          ))}
          <span className="mb-[5px] ml-[7px] self-end text-base leading-none font-normal tracking-normal">
            {time.slice(-2)}
          </span>
        </div>
      )}
    </div>
  );
}
