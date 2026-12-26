"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type WithFooterProps = { className: string; children: ReactNode };

/** Sets `data-shown` while the footer around it is on the screen. */
export function WithFooter({ className, children }: WithFooterProps) {
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const footer = box.current?.closest("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(
      (entries) => setShown(entries.at(-1)?.isIntersecting ?? false),
      { threshold: 0.4 },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} data-shown={shown} className={className}>
      {children}
    </div>
  );
}
