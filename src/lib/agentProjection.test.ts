import { describe, expect, it } from "vitest";
import { createSphere } from "./agentGeometry";
import { PHASE_TARGETS, type AgentPhase } from "./agentMachine";
import {
  ALPHA_LEVELS,
  BUCKETS,
  NO_POINTER,
  bucketAlpha,
  createScratch,
  isAccentBucket,
  projectAgent,
  type AgentView,
} from "./agentProjection";

const geometry = createSphere(2000);

function view(
  phase: AgentPhase,
  overrides: Partial<AgentView> = {},
): AgentView {
  return {
    width: 800,
    height: 800,
    dpr: 1,
    radius: 288,
    time: 1.1,
    yaw: 0.6,
    pitch: 0,
    params: { ...PHASE_TARGETS[phase] },
    pointerX: NO_POINTER,
    pointerY: NO_POINTER,
    scatter: 0,
    ink: "ink",
    accent: "accent",
    ...overrides,
  };
}

function project(v: AgentView) {
  const scratch = createScratch(geometry.count);
  projectAgent(geometry, v, scratch);
  const total = scratch.counts.reduce((sum, n) => sum + n, 0);
  const drawn = Array.from(scratch.order.subarray(0, total));
  return { scratch, total, drawn };
}

function countAccent(counts: Uint32Array): number {
  let n = 0;
  counts.forEach((c, b) => {
    if (isAccentBucket(b)) n += c;
  });
  return n;
}

describe("bucket helpers", () => {
  it("maps buckets to opacities in (0, 1] and splits ink from accent", () => {
    expect(BUCKETS).toBe((ALPHA_LEVELS + 1) * 2);
    expect(bucketAlpha(ALPHA_LEVELS)).toBe(1);
    expect(bucketAlpha(1)).toBeCloseTo(1 / ALPHA_LEVELS, 10);
    expect(isAccentBucket(ALPHA_LEVELS)).toBe(false);
    expect(isAccentBucket(ALPHA_LEVELS + 2)).toBe(true);
    expect(bucketAlpha(ALPHA_LEVELS + 1 + 6)).toBeCloseTo(0.5, 10);
  });
});

describe("projectAgent", () => {
  it("draws every visible dot exactly once, grouped in bucket order", () => {
    const { scratch, total, drawn } = project(view("listening"));
    expect(total).toBe(geometry.count);
    expect(new Set(drawn).size).toBe(total);
    const buckets = drawn.map((i) => scratch.bucket[i] ?? 0);
    expect(buckets).toEqual([...buckets].sort((a, b) => a - b));
  });

  it("keeps dots within the canvas around the centre", () => {
    const { scratch, drawn } = project(view("thinking"));
    for (const i of drawn) {
      expect(scratch.x[i]).toBeGreaterThan(0);
      expect(scratch.x[i]).toBeLessThan(800);
      expect(scratch.y[i]).toBeGreaterThan(0);
      expect(scratch.y[i]).toBeLessThan(800);
    }
  });

  it("uses the accent only while speaking", () => {
    expect(countAccent(project(view("listening")).scratch.counts)).toBe(0);
    expect(countAccent(project(view("thinking")).scratch.counts)).toBe(0);
    const speaking = countAccent(project(view("speaking")).scratch.counts);
    expect(speaking).toBeGreaterThan(0);
    expect(speaking).toBeLessThan(geometry.count / 2);
  });

  it("pushes dots away from the pointer", () => {
    const nearest = (v: AgentView) => {
      const { scratch, drawn } = project(v);
      let min = Infinity;
      for (const i of drawn) {
        const s = scratch.size[i] ?? 0;
        const dx = (scratch.x[i] ?? 0) + s / 2 - 400;
        const dy = (scratch.y[i] ?? 0) + s / 2 - 400;
        min = Math.min(min, Math.hypot(dx, dy));
      }
      return min;
    };
    const free = nearest(view("listening"));
    const repelled = nearest(
      view("listening", { pointerX: 400, pointerY: 400 }),
    );
    expect(repelled).toBeGreaterThan(free + 20);
  });

  it("fades and thins the dots as the hero scrolls away", () => {
    const opacity = (scatter: number) => {
      const { scratch, total } = project(view("listening", { scatter }));
      let sum = 0;
      scratch.counts.forEach((c, b) => {
        sum += c * bucketAlpha(b);
      });
      return { total, sum };
    };
    const still = opacity(0);
    const gone = opacity(1);
    expect(gone.sum).toBeLessThan(still.sum * 0.2);
    expect(gone.total).toBeLessThanOrEqual(still.total);
  });
});
