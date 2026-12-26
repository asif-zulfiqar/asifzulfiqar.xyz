"use client";

import { useCallback, useSyncExternalStore } from "react";
import { scrollToPosition } from "@/components/motion/sectionJump";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import { subscribeToScroll } from "@/components/motion/windowScroll";
import { screenAt, screenMiddle } from "@/lib/screenProgress";
import { STACK_PINNED_QUERY } from "@/lib/stackLayout";

/**
 * The way the stage travels through its section. The stage, not the window: a
 * phone's address bar changes the window only, and must not change the group.
 */
function travel(section: HTMLElement) {
  const { top, height } = section.getBoundingClientRect();
  const stage = section.firstElementChild?.clientHeight ?? 0;
  return { top, length: height - stage };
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
  const current = useSyncExternalStore(subscribeToScroll, read, () => 0);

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
