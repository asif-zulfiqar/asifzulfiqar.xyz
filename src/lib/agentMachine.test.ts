import { describe, expect, it } from "vitest";
import { AGENT_PHASES, nextPhase, type AgentPhase } from "./agentMachine";

describe("agentMachine", () => {
  it("cycles listening → thinking → speaking → listening", () => {
    const visited: AgentPhase[] = [];
    let phase: AgentPhase = "listening";
    for (let step = 0; step < AGENT_PHASES.length + 1; step += 1) {
      visited.push(phase);
      phase = nextPhase(phase);
    }
    expect(visited).toEqual(["listening", "thinking", "speaking", "listening"]);
  });

  it("maps every phase to a valid phase", () => {
    for (const phase of AGENT_PHASES) {
      expect(AGENT_PHASES).toContain(nextPhase(phase));
    }
  });
});
