"use client";

import { useLayoutEffect, useRef } from "react";
import { rollPath } from "@/lib/clock";

const ROLL = { duration: 350, easing: "cubic-bezier(.3,1.3,.5,1)" } as const;

const place = (row: number) => `translateY(${-row}em)`;

type RollingDigitProps = {
  value: number;
  /** How many digits this place counts through: 6 for tens of seconds. */
  size: number;
  animated: boolean;
};

/**
 * One digit of the clock: a strip of digits behind a window of one line. Only
 * the transform of the strip changes, so a tick costs no layout. After the last
 * digit stands a second 0, so that the strip always rolls on, never back.
 */
export function RollingDigit({ value, size, animated }: RollingDigitProps) {
  const strip = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);

  useLayoutEffect(() => {
    const before = shown.current;
    shown.current = value;
    if (!animated || before === value) return;
    const [from, to] = rollPath(before, value, size);
    const animation = strip.current?.animate(
      [{ transform: place(from) }, { transform: place(to) }],
      ROLL,
    );
    return () => animation?.cancel();
  }, [value, size, animated]);

  return (
    <span className="block h-[1em] w-[0.62em] overflow-hidden text-center">
      <span
        ref={strip}
        className="block whitespace-pre-line"
        style={{ transform: place(value) }}
      >
        {Array.from({ length: size + 1 }, (_, row) => row % size).join("\n")}
      </span>
    </span>
  );
}
