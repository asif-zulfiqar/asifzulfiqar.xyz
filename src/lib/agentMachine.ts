/**
 * Agent Core phase machine (placeholder, expanded in T04).
 *
 * Mirrors a voice-agent pipeline: listening (STT) → thinking (LLM) →
 * speaking (TTS) → listening. Pure: no React, no DOM, no timers.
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
