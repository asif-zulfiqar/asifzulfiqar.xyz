import { mulberry32 } from "./prng";

/** Below this viewport width the agent uses fewer points. */
export const SMALL_SCREEN_WIDTH = 700;
export const POINTS_WIDE = 5400;
export const POINTS_SMALL = 3000;

/** Number of dots for a viewport width. */
export function pointCount(viewportWidth: number): number {
  return viewportWidth < SMALL_SCREEN_WIDTH ? POINTS_SMALL : POINTS_WIDE;
}

export type AgentGeometry = {
  count: number;
  /** x, y, z per point on the unit sphere. Length `count * 3`. */
  points: Float32Array;
  /** One value in [0, 1) per point, for per-dot variation. */
  jitter: Float32Array;
};

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/**
 * Evenly spread points on a unit sphere (Fibonacci lattice), plus a seeded
 * jitter value per point. Deterministic for the same count and seed.
 */
export function createSphere(count: number, seed = 7): AgentGeometry {
  const n = Math.max(2, Math.floor(count));
  const points = new Float32Array(n * 3);
  const jitter = new Float32Array(n);
  const random = mulberry32(seed);

  for (let i = 0; i < n; i += 1) {
    const y = 1 - (i / (n - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = GOLDEN_ANGLE * i;
    points[i * 3] = Math.cos(theta) * radius;
    points[i * 3 + 1] = y;
    points[i * 3 + 2] = Math.sin(theta) * radius;
    jitter[i] = random();
  }
  return { count: n, points, jitter };
}
