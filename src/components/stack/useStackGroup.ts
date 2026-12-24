"use client";

import { useCallback, useSyncExternalStore } from "react";
import { scrollToPosition } from "@/components/motion/sectionJump";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import { screenAt, screenMiddle } from "@/lib/screenProgress";
import { STACK_PINNED_QUERY } from "@/lib/stackLayout";

/** The way the window travels through a section while its stage is pinned. */
function travel(section: HTMLElement) {
  const { top, height } = section.getBoundingClientRect();
  return { top, length: height - window.innerHeight };
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

/**
 * The group the scroll position chooses, and a function that scrolls to a
 * group. The position is the only source, and it is read when it is needed, so
 * fonts, a resize or Back cannot leave it out of date.
 */
export function useStackGroup(
  section: HTMLElement | null,
  count: number,
): [current: number, scrollToGroup: (index: number) => void] {
  const pinned = useMediaQuery(STACK_PINNED_QUERY);
  const read = () => {
    if (section === null || !pinned) return 0;
    const { top, length } = travel(section);
    return length > 0 ? screenAt(-top / length, count) : 0;
  };
  const current = useSyncExternalStore(subscribe, read, () => 0);

  const scrollToGroup = useCallback(
    (index: number) => {
      if (section === null) return;
      const { top, length } = travel(section);
      scrollToPosition(
        window.scrollY + top + length * screenMiddle(index, count),
      );
    },
    [section, count],
  );
  return [current, scrollToGroup];
}
