/** A page section that lets the fixed keyboard canvas show through. */
export type StageSection<Stage extends string> = {
  readonly stage: Stage;
  /** Viewport edges, as `getBoundingClientRect` gives them. */
  readonly top: number;
  readonly bottom: number;
};

export type StageChoice<Stage extends string> = {
  readonly stage: Stage;
  /** 0 when the section's top is at or below the viewport top, 1 one canvas height later. */
  readonly progress: number;
};

/**
 * The first section in page order that is in view, or null when opaque
 * sections cover the whole viewport. Progress is measured against the canvas
 * height, which stays the same while a phone's address bar comes and goes.
 */
export function chooseStage<Stage extends string>(
  sections: readonly StageSection<Stage>[],
  viewportHeight: number,
  canvasHeight: number,
): StageChoice<Stage> | null {
  const section = sections.find(
    ({ top, bottom }) => top < viewportHeight && bottom > 0,
  );
  if (section === undefined) return null;
  const progress =
    canvasHeight > 0
      ? Math.min(1, Math.max(0, -section.top / canvasHeight))
      : 0;
  return { stage: section.stage, progress };
}
