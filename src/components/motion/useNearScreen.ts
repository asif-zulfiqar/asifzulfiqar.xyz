"use client";

import { useEffect, useState } from "react";

/**
 * True from the moment an element is within one screen height of the window.
 * Pass the element from a state ref: `ref={setElement}`.
 */
export function useNearScreen(element: HTMLElement | null): boolean {
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (near || element === null) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [near, element]);

  return near;
}
