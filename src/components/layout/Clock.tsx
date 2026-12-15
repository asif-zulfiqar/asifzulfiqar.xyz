"use client";

import { useEffect, useRef } from "react";
import {
  CLOCK_INTERVAL_MS,
  CLOCK_PLACEHOLDER,
  formatPakistanTime,
} from "@/lib/clock";

/**
 * Local time in Lahore. Renders a placeholder on the server and fills in after
 * mount, so no Date is read during render. The time has a fixed width, so
 * filling it in never shifts the layout.
 */
export function Clock({ className = "" }: { className?: string }) {
  const timeRef = useRef<HTMLTimeElement>(null);

  useEffect(() => {
    const node = timeRef.current;
    if (node === null) return;
    const tick = () => {
      const time = formatPakistanTime(new Date());
      node.textContent = time;
      node.dateTime = time;
    };
    tick();
    const id = window.setInterval(tick, CLOCK_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <p
      className={`text-right text-sm leading-tight text-muted tabular-nums ${className}`}
    >
      <time ref={timeRef} className="inline-block w-[5ch] text-right">
        {CLOCK_PLACEHOLDER}
      </time>{" "}
      PKT
      <br />
      Lahore
    </p>
  );
}
