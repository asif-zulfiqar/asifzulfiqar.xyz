"use client";

import { useCallback, useLayoutEffect, useState } from "react";
import { scrollToPosition } from "@/components/motion/sectionJump";
import { subscribeToScroll } from "@/components/motion/windowScroll";
import {
  panelAt,
  panelShift,
  scrollFor,
  trackShift,
} from "@/lib/sidewaysLayout";

/** Everything is read from the page when it is needed, so nothing can be out of date (ADR-032). */
function measure(track: HTMLElement) {
  const stage = track.parentElement;
  const section = stage?.parentElement;
  const list = track.querySelector("ul, ol");
  if (!stage || !section || !list) return null;
  const { top, height } = section.getBoundingClientRect();
  const width = stage.clientWidth;
  const box = track.getBoundingClientRect();
  const distance = box.width - width;
  // The stage, not the window: a phone's address bar changes the window only.
  const travel = height - stage.offsetHeight;
  return {
    top,
    travel,
    distance,
    shift: trackShift(-top, travel, distance),
    places: [...list.children].map((panel) => {
      const { left, width: own } = panel.getBoundingClientRect();
      return panelShift(left - box.left + own / 2, width, distance);
    }),
  };
}

function move(track: HTMLElement, transform: string) {
  track.style.transform = transform;
}

/**
 * Moves the track with the page while the section is pinned. Returns the current
 * panel, -1 for the heading, and a function that scrolls to one.
 */
export function useSideways(
  track: HTMLElement | null,
  pinned: boolean,
): [current: number, scrollToPanel: (index: number) => void] {
  const [current, setCurrent] = useState(-1);

  // One measurement for both, before the track moves: a page this long must not
  // be laid out twice for each scroll step.
  useLayoutEffect(() => {
    if (track === null || !pinned) return;
    const draw = () => {
      const now = measure(track);
      if (!now) return;
      move(track, `translate3d(${-now.shift}px, 0, 0)`);
      setCurrent(panelAt(now.shift, now.places));
    };
    draw();
    const stop = subscribeToScroll(draw);
    return () => {
      stop();
      move(track, "");
    };
  }, [track, pinned]);

  const scrollToPanel = useCallback(
    (index: number) => {
      const now = track && measure(track);
      if (!now) return;
      const { top, travel, distance, places } = now;
      scrollToPosition(
        window.scrollY + top + scrollFor(places[index] ?? 0, travel, distance),
      );
    },
    [track],
  );
  return [current, scrollToPanel];
}
