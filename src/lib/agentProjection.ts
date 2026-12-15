/**
 * Agent projection: turns the sphere and the current view into screen
 * positions, sizes and colour/opacity buckets, sorted for drawing. Pure and
 * allocation-free (typed arrays allocated once); no DOM or canvas.
 */
import type { AgentParams } from "./agentMachine";
import type { AgentGeometry } from "./agentGeometry";

/** Everything one frame needs. Mutated in place by the controller; never re-created. */
export type AgentView = {
  /** Canvas size in CSS pixels, and device pixel ratio (capped). */
  width: number;
  height: number;
  dpr: number;
  /** Sphere radius in CSS pixels. */
  radius: number;
  /** Seconds since start; drives breathing and waves. */
  time: number;
  yaw: number;
  pitch: number;
  params: AgentParams;
  /** Pointer in canvas CSS pixels; far away when there is none. */
  pointerX: number;
  pointerY: number;
  /** 0..1: how far the hero has scrolled away (eased). Disperses and fades the dots. */
  scatter: number;
  /** Token values, used directly as canvas colours. */
  ink: string;
  accent: string;
};

export const NO_POINTER = -9999;

const PERSPECTIVE = 2.8;
const WAVE_ACCENT_THRESHOLD = 0.84;

/**
 * Dots are drawn grouped by (colour, opacity level) so the canvas changes
 * fillStyle/globalAlpha at most 2 * (ALPHA_LEVELS + 1) times per frame instead
 * of once per dot. Lower levels (further back) draw first.
 */
export const ALPHA_LEVELS = 12;
export const BUCKETS = (ALPHA_LEVELS + 1) * 2;
const SKIP = 255;

/** Per-frame working memory, allocated once per geometry. */
export type AgentScratch = {
  x: Float32Array;
  y: Float32Array;
  size: Float32Array;
  bucket: Uint8Array;
  order: Uint16Array;
  counts: Uint32Array;
  starts: Uint32Array;
};

export function createScratch(count: number): AgentScratch {
  return {
    x: new Float32Array(count),
    y: new Float32Array(count),
    size: new Float32Array(count),
    bucket: new Uint8Array(count),
    order: new Uint16Array(count),
    counts: new Uint32Array(BUCKETS),
    starts: new Uint32Array(BUCKETS),
  };
}

/** Projects every dot into `scratch` (positions, sizes, colour/opacity bucket). */
function projectDots(
  geometry: AgentGeometry,
  view: AgentView,
  scratch: AgentScratch,
): void {
  const { points, jitter, count } = geometry;
  const { width, height, time, params, scatter } = view;
  const cosYaw = Math.cos(view.yaw);
  const sinYaw = Math.sin(view.yaw);
  const cosPitch = Math.cos(view.pitch);
  const sinPitch = Math.sin(view.pitch);
  const cx = width / 2;
  const cy = height / 2;
  const scale = view.radius * (1 - scatter * 0.35);
  const repelRadius = view.radius * 0.34;
  const repelRadius2 = repelRadius * repelRadius;
  const fade = 1 - scatter * 0.9;
  const dotScale = width > 700 ? 1.3 : 1;
  const speaking = params.wave > 0.5;
  const counts = scratch.counts;
  counts.fill(0);

  for (let i = 0; i < count; i += 1) {
    const x = points[i * 3] ?? 0;
    const y = points[i * 3 + 1] ?? 0;
    const z = points[i * 3 + 2] ?? 0;
    const j = jitter[i] ?? 0;

    // Radius: breathing (listening), travelling waves (speaking), scatter (scroll).
    let s =
      1 - params.listen * 0.07 * (0.5 + 0.5 * Math.sin(time * 7 + j * 6.28));
    const wave = Math.sin(y * 6.5 - time * 6.5);
    s += params.wave * 0.075 * wave;
    s += scatter * scatter * j * 1.1;

    // Twist around the vertical axis (thinking).
    const twist = params.swirl * y * 1.5 + (j - 0.5) * params.swirl * 0.12;
    const ct = Math.cos(twist);
    const st = Math.sin(twist);
    const xa = x * ct + z * st;
    const za = -x * st + z * ct;

    // Yaw, then pitch, then perspective.
    const x1 = xa * cosYaw + za * sinYaw;
    const z1 = -xa * sinYaw + za * cosYaw;
    const y1 = y * cosPitch - z1 * sinPitch;
    const z2 = y * sinPitch + z1 * cosPitch;
    const f = PERSPECTIVE / (PERSPECTIVE - z2 * 0.9);
    let px = cx + x1 * s * scale * f;
    let py = cy + y1 * s * scale * f;

    // Pointer repel.
    const dx = px - view.pointerX;
    const dy = py - view.pointerY;
    const d2 = dx * dx + dy * dy;
    if (d2 < repelRadius2) {
      const d = Math.sqrt(d2) + 0.001;
      const u = 1 - d / repelRadius;
      const push = u * u * repelRadius * 0.5;
      px += (dx / d) * push;
      py += (dy / d) * push;
    }

    const depth = (z2 + 1) / 2;
    const alpha = (0.2 + 0.7 * depth) * fade;
    if (alpha < 0.02) {
      scratch.bucket[i] = SKIP;
      continue;
    }
    const isAccent = speaking && wave > WAVE_ACCENT_THRESHOLD;
    const shown = isAccent ? Math.min(1, alpha + 0.35) : alpha;
    const level = Math.max(1, Math.round(shown * ALPHA_LEVELS));
    const bucket = (isAccent ? ALPHA_LEVELS + 1 : 0) + level;
    scratch.bucket[i] = bucket;
    counts[bucket] = (counts[bucket] ?? 0) + 1;
    const size = (1 + 1.7 * depth) * dotScale;
    scratch.size[i] = size;
    scratch.x[i] = px - size / 2;
    scratch.y[i] = py - size / 2;
  }
}

/** Counting sort of dot indices by bucket into `scratch.order`. */
function sortByBucket(count: number, scratch: AgentScratch): void {
  const { counts, starts, bucket, order } = scratch;
  let offset = 0;
  for (let b = 0; b < BUCKETS; b += 1) {
    starts[b] = offset;
    offset += counts[b] ?? 0;
  }
  for (let i = 0; i < count; i += 1) {
    const b = bucket[i] ?? SKIP;
    if (b === SKIP) continue;
    const at = starts[b] ?? 0;
    order[at] = i;
    starts[b] = at + 1;
  }
}

/** True when a bucket holds accent-coloured dots. */
export function isAccentBucket(bucket: number): boolean {
  return bucket > ALPHA_LEVELS;
}

/** Opacity for a bucket, 1/ALPHA_LEVELS to 1. */
export function bucketAlpha(bucket: number): number {
  return (
    (isAccentBucket(bucket) ? bucket - ALPHA_LEVELS - 1 : bucket) / ALPHA_LEVELS
  );
}

/**
 * Projects every dot and sorts indices by bucket. Afterwards `counts[b]` dots of
 * bucket b sit consecutively in `order`, buckets in ascending order.
 */
export function projectAgent(
  geometry: AgentGeometry,
  view: AgentView,
  scratch: AgentScratch,
): void {
  projectDots(geometry, view, scratch);
  sortByBucket(geometry.count, scratch);
}
