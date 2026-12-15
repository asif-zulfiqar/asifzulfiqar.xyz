import { NO_POINTER } from "@/lib/agentProjection";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

export type AgentInputs = {
  /** Pointer in canvas CSS pixels, or NO_POINTER. */
  readonly pointerX: number;
  readonly pointerY: number;
  /** Eased tilt from the pointer's place in the viewport, -1..1. */
  readonly tiltX: number;
  readonly tiltY: number;
  /** Eases the tilt toward the pointer; call once per frame. */
  step(dt: number): void;
  destroy(): void;
};

/**
 * Tracks the pointer for repel and tilt. Fine pointers only: on touch the
 * agent ignores the finger, so scrolling never pushes dots around.
 */
export function watchAgentInputs(canvas: HTMLCanvasElement): AgentInputs {
  const fine = window.matchMedia(FINE_POINTER);
  let targetX = 0;
  let targetY = 0;

  const state = {
    pointerX: NO_POINTER,
    pointerY: NO_POINTER,
    tiltX: 0,
    tiltY: 0,
    step(dt: number) {
      const k = Math.min(1, dt * 3);
      state.tiltX += (targetX - state.tiltX) * k;
      state.tiltY += (targetY - state.tiltY) * k;
    },
    destroy() {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    },
  };

  const onMove = (event: PointerEvent) => {
    if (!fine.matches || event.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    state.pointerX = event.clientX - rect.left;
    state.pointerY = event.clientY - rect.top;
    targetX = Math.max(
      -1,
      Math.min(1, (event.clientX / window.innerWidth - 0.5) * 2),
    );
    targetY = Math.max(
      -1,
      Math.min(1, (event.clientY / window.innerHeight - 0.5) * 2),
    );
  };
  const onLeave = () => {
    state.pointerX = NO_POINTER;
    state.pointerY = NO_POINTER;
    targetX = 0;
    targetY = 0;
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  return state;
}
