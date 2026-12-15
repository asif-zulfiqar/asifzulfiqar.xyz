import type { AgentGeometry } from "@/lib/agentGeometry";
import {
  BUCKETS,
  bucketAlpha,
  isAccentBucket,
  projectAgent,
  type AgentScratch,
  type AgentView,
} from "@/lib/agentProjection";

/**
 * Draws the agent. Allocation-free: typed arrays only, no objects per dot or
 * per frame, and canvas state changes once per bucket, not per dot.
 */
export function drawAgent(
  ctx: CanvasRenderingContext2D,
  geometry: AgentGeometry,
  view: AgentView,
  scratch: AgentScratch,
): void {
  projectAgent(geometry, view, scratch);

  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.clearRect(0, 0, view.width, view.height);
  const { counts, order, x, y, size } = scratch;
  let cursor = 0;
  for (let b = 0; b < BUCKETS; b += 1) {
    const n = counts[b] ?? 0;
    if (n === 0) continue;
    ctx.fillStyle = isAccentBucket(b) ? view.accent : view.ink;
    ctx.globalAlpha = bucketAlpha(b);
    const end = cursor + n;
    for (; cursor < end; cursor += 1) {
      const i = order[cursor] ?? 0;
      const s = size[i] ?? 0;
      ctx.fillRect(x[i] ?? 0, y[i] ?? 0, s, s);
    }
  }
  ctx.globalAlpha = 1;
}
