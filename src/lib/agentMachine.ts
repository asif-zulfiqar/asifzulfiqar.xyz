/**
 * Agent phase machine. Mirrors a voice-agent pipeline: listening (speech to
 * text) → thinking (language model) → speaking (text to speech) → listening.
 * Pure: no React, no DOM, no timers. The frame loop passes elapsed seconds.
 */
export const AGENT_PHASES = ["listening", "thinking", "speaking"] as const;

export type AgentPhase = (typeof AGENT_PHASES)[number];

const NEXT_PHASE: Readonly<Record<AgentPhase, AgentPhase>> = {
  listening: "thinking",
  thinking: "speaking",
  speaking: "listening",
};

export function nextPhase(phase: AgentPhase): AgentPhase {
  return NEXT_PHASE[phase];
}

/** Seconds spent in each phase. */
export const PHASE_DURATIONS: Readonly<Record<AgentPhase, number>> = {
  listening: 2.6,
  thinking: 1.7,
  speaking: 3.2,
};

/**
 * Shape parameters, each roughly 0..1:
 * spin = rotation speed, listen = breathing contraction,
 * swirl = twist around the vertical axis, wave = travelling waves.
 */
export type AgentParams = {
  spin: number;
  listen: number;
  swirl: number;
  wave: number;
};

export const PHASE_TARGETS: Readonly<
  Record<AgentPhase, Readonly<AgentParams>>
> = {
  listening: { spin: 0.1, listen: 1, swirl: 0, wave: 0 },
  thinking: { spin: 0.7, listen: 0, swirl: 1, wave: 0 },
  speaking: { spin: 0.14, listen: 0, swirl: 0, wave: 1 },
};

/** How fast parameters ease toward their target (per second). */
const EASE_RATE = 4;

/**
 * Eases `current` toward `target` over `dt` seconds. Writes into `out`
 * (a new object by default; pass a reused one to avoid allocation per frame).
 */
export function stepParams(
  current: Readonly<AgentParams>,
  target: Readonly<AgentParams>,
  dt: number,
  out: AgentParams = { spin: 0, listen: 0, swirl: 0, wave: 0 },
): AgentParams {
  const k = Math.min(1, Math.max(0, dt) * EASE_RATE);
  out.spin = current.spin + (target.spin - current.spin) * k;
  out.listen = current.listen + (target.listen - current.listen) * k;
  out.swirl = current.swirl + (target.swirl - current.swirl) * k;
  out.wave = current.wave + (target.wave - current.wave) * k;
  return out;
}

export type AgentClock = {
  phase: AgentPhase;
  /** Seconds spent in the current phase. */
  elapsed: number;
};

/**
 * Moves the clock forward by `dt` seconds and switches phase when its time is
 * up (carrying over the remainder). Writes into `out`, which may be `state`.
 */
export function advance(
  state: Readonly<AgentClock>,
  dt: number,
  out: AgentClock = { phase: "listening", elapsed: 0 },
): AgentClock {
  let phase = state.phase;
  let elapsed = state.elapsed + Math.max(0, dt);
  while (elapsed >= PHASE_DURATIONS[phase]) {
    elapsed -= PHASE_DURATIONS[phase];
    phase = nextPhase(phase);
  }
  out.phase = phase;
  out.elapsed = elapsed;
  return out;
}

/** Longest motion step per frame, in seconds: a slow frame slows the animation instead of jumping it. */
export const MAX_MOTION_STEP = 0.05;
/** Longest phase-clock step per frame, in seconds: a long stall cannot skip a phase. */
export const MAX_CLOCK_STEP = 0.5;

function frameSeconds(nowMs: number, lastMs: number): number {
  const seconds = (nowMs - lastMs) / 1000;
  return Number.isFinite(seconds) && seconds > 0 ? seconds : 1 / 60;
}

/** Seconds to advance the drawing for a frame at `nowMs` after `lastMs`. */
export function motionStep(nowMs: number, lastMs: number): number {
  return Math.min(MAX_MOTION_STEP, frameSeconds(nowMs, lastMs));
}

/**
 * Seconds to advance the phase clock. It follows real time, so phases keep
 * their length when frames are slow (ADR-014).
 */
export function clockStep(nowMs: number, lastMs: number): number {
  return Math.min(MAX_CLOCK_STEP, frameSeconds(nowMs, lastMs));
}
