"use client";

import { useSyncExternalStore } from "react";
import {
  isAgentPaused,
  setAgentPaused,
  subscribeAgentPlayback,
} from "./agent/agentPlayback";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION).matches;
}

/** Unknown on the server and without JavaScript: the button stays disabled. */
function getServerReducedMotion(): boolean | null {
  return null;
}

type Labels = { pause: string; play: string; off: string };

/** Pauses and resumes the agent. Disabled under reduced motion (no animation runs). */
export function PauseButton({
  labels,
  className = "",
}: {
  labels: Labels;
  className?: string;
}) {
  const paused = useSyncExternalStore(
    subscribeAgentPlayback,
    isAgentPaused,
    () => false,
  );
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
  const available = reduced === false;

  return (
    <button
      type="button"
      className={className}
      disabled={!available}
      aria-pressed={available ? paused : undefined}
      onClick={() => setAgentPaused(!paused)}
    >
      {reduced === true ? labels.off : paused ? labels.play : labels.pause}
    </button>
  );
}
