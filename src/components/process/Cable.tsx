/**
 * The cable behind the steps, in pieces that meet behind the drawings. Every
 * drawing has its centre at 50% of the first row, and a piece goes from one
 * centre to the next: exactly one step. Nothing is measured. The pieces are
 * stretched, the line is not: `non-scaling-stroke` keeps its width, dots and ends.
 */
const PIECE = {
  /** From the left edge of the track, under the heading, to the first drawing. */
  start:
    "right-[calc(50%+var(--step-end)/2)] w-[calc(var(--spacing-gutter)+var(--side-title)+50%-var(--step-end)/2)]",
  up: "left-[calc(50%-var(--step-end)/2)] w-full",
  down: "left-[calc(50%-var(--step-end)/2)] w-full",
} as const;

const PATH = {
  start: "M0 118C25 127 45 50 100 50",
  up: "M0 50C42 50 36 18 50 22S70 50 100 50",
  down: "M0 50C42 50 36 82 50 78S70 50 100 50",
} as const;

export function Cable({ piece }: { piece: keyof typeof PIECE }) {
  const line = {
    d: PATH[piece],
    fill: "none",
    strokeLinecap: "round",
    vectorEffect: "non-scaling-stroke",
  } as const;
  return (
    <svg
      aria-hidden="true"
      data-cable={piece}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute top-0 -z-1 h-full overflow-visible ${PIECE[piece]}`}
    >
      <path {...line} strokeWidth="20" className="stroke-on-hot" />
      <path
        {...line}
        strokeWidth="5"
        strokeDasharray="1 15"
        className="stroke-cable-dot"
      />
    </svg>
  );
}
