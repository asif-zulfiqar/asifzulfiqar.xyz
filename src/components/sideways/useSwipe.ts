"use client";

import { useRef, type PointerEvent } from "react";
import { swipeStep } from "@/lib/sidewaysLayout";

/**
 * Handlers for a clear sideways swipe of one finger. The element needs
 * `touch-action: pan-y`: the browser then keeps vertical and slanted swipes and
 * cancels the pointer, so they never end here. A tap stays a tap.
 */
export function useSwipe(onSwipe: ((step: -1 | 1) => void) | null) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  if (onSwipe === null) return {};
  return {
    onPointerDown: (event: PointerEvent) => {
      // A second finger is a zoom, not a swipe.
      start.current =
        event.pointerType === "touch" && event.isPrimary
          ? { id: event.pointerId, x: event.clientX, y: event.clientY }
          : null;
    },
    onPointerUp: (event: PointerEvent) => {
      const from = start.current;
      start.current = null;
      if (from === null || from.id !== event.pointerId) return;
      const step = swipeStep(event.clientX - from.x, event.clientY - from.y);
      // Lenis ends every glide on `touchend`, which comes right after this event.
      if (step !== 0) requestAnimationFrame(() => onSwipe(step));
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };
}
