import { describe, expect, it } from "vitest";
import {
  AGENT_PHASES,
  MAX_CLOCK_STEP,
  MAX_MOTION_STEP,
  PHASE_DURATIONS,
  PHASE_TARGETS,
  advance,
  clockStep,
  motionStep,
  nextPhase,
  stepParams,
  type AgentClock,
  type AgentPhase,
} from "./agentMachine";

describe("phase order", () => {
  it("cycles listening → thinking → speaking → listening", () => {
    const visited: AgentPhase[] = [];
    let phase: AgentPhase = "listening";
    for (let step = 0; step < AGENT_PHASES.length + 1; step += 1) {
      visited.push(phase);
      phase = nextPhase(phase);
    }
    expect(visited).toEqual(["listening", "thinking", "speaking", "listening"]);
  });

  it("uses the design's durations and targets", () => {
    expect(PHASE_DURATIONS).toEqual({
      listening: 2.6,
      thinking: 1.7,
      speaking: 3.2,
    });
    expect(PHASE_TARGETS.listening).toEqual({
      spin: 0.1,
      listen: 1,
      swirl: 0,
      wave: 0,
    });
    expect(PHASE_TARGETS.thinking).toEqual({
      spin: 0.7,
      listen: 0,
      swirl: 1,
      wave: 0,
    });
    expect(PHASE_TARGETS.speaking).toEqual({
      spin: 0.14,
      listen: 0,
      swirl: 0,
      wave: 1,
    });
  });
});

describe("stepParams", () => {
  const from = PHASE_TARGETS.listening;
  const to = PHASE_TARGETS.thinking;

  it("moves part of the way for a small step", () => {
    const next = stepParams(from, to, 0.05);
    expect(next.spin).toBeCloseTo(0.1 + (0.7 - 0.1) * 0.2, 10);
    expect(next.listen).toBeCloseTo(0.8, 10);
    expect(next.swirl).toBeCloseTo(0.2, 10);
  });

  it("never overshoots, and lands on the target for a long step", () => {
    expect(stepParams(from, to, 10)).toEqual(to);
  });

  it("does not move for a zero or negative step", () => {
    expect(stepParams(from, to, 0)).toEqual(from);
    expect(stepParams(from, to, -1)).toEqual(from);
  });

  it("converges frame by frame and can write in place", () => {
    const params = { ...from };
    for (let i = 0; i < 120; i += 1) stepParams(params, to, 1 / 60, params);
    expect(params.spin).toBeCloseTo(to.spin, 3);
    expect(params.swirl).toBeCloseTo(to.swirl, 3);
  });
});

describe("advance", () => {
  it("stays in the phase until its time is up", () => {
    expect(advance({ phase: "listening", elapsed: 0 }, 2.5)).toEqual({
      phase: "listening",
      elapsed: 2.5,
    });
  });

  it("switches phase and carries the remainder", () => {
    const next = advance({ phase: "listening", elapsed: 2.5 }, 0.2);
    expect(next.phase).toBe("thinking");
    expect(next.elapsed).toBeCloseTo(0.1, 10);
  });

  it("follows the full cycle at 60 fps, in place", () => {
    const clock: AgentClock = { phase: "listening", elapsed: 0 };
    const changes: AgentPhase[] = [];
    const total = 2.6 + 1.7 + 3.2 + 0.5;
    for (let t = 0; t < total; t += 1 / 60) {
      const before = clock.phase;
      advance(clock, 1 / 60, clock);
      if (clock.phase !== before) changes.push(clock.phase);
    }
    expect(changes).toEqual(["thinking", "speaking", "listening"]);
  });

  it("ignores negative time", () => {
    expect(advance({ phase: "speaking", elapsed: 1 }, -5)).toEqual({
      phase: "speaking",
      elapsed: 1,
    });
  });
});

describe("frame steps", () => {
  it("uses the real frame time when frames are quick", () => {
    expect(motionStep(1016, 1000)).toBeCloseTo(0.016, 10);
    expect(clockStep(1016, 1000)).toBeCloseTo(0.016, 10);
  });

  it("caps motion at 0.05 s but lets the clock follow slow frames", () => {
    expect(motionStep(1300, 1000)).toBe(MAX_MOTION_STEP);
    expect(clockStep(1300, 1000)).toBeCloseTo(0.3, 10);
  });

  it("caps the clock so a long stall cannot skip a phase", () => {
    expect(clockStep(9000, 1000)).toBe(MAX_CLOCK_STEP);
    expect(MAX_CLOCK_STEP).toBeLessThan(
      Math.min(...Object.values(PHASE_DURATIONS)),
    );
  });

  it("falls back to one 60 Hz frame for zero, negative or broken times", () => {
    expect(motionStep(1000, 1000)).toBeCloseTo(1 / 60, 10);
    expect(clockStep(900, 1000)).toBeCloseTo(1 / 60, 10);
    expect(clockStep(Number.NaN, 1000)).toBeCloseTo(1 / 60, 10);
  });

  it("keeps phase length in real time at 5 frames a second", () => {
    let clock: AgentClock = { phase: "listening", elapsed: 0 };
    let now = 0;
    for (let i = 0; i < 14; i++) {
      const last = now;
      now += 200;
      clock = advance(clock, clockStep(now, last));
    }
    // 2.8 s of real time: past the 2.6 s listening phase.
    expect(clock.phase).toBe("thinking");
  });
});
