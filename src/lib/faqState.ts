/** From this width the open answer stands beside the questions, not below its own. */
export const FAQ_WIDE_QUERY = "(min-width: 861px)";

export type FaqState = {
  /** The question pressed last. */
  readonly current: number;
  /** Pressed again to close it. Counts only where answers open below. */
  readonly folded: boolean;
};

export const FAQ_START: FaqState = { current: 0, folded: false };

/** Beside the questions there is always one answer; below them there may be none. */
export function isOpen(state: FaqState, index: number, wide: boolean): boolean {
  return index === state.current && (wide || !state.folded);
}

export function pressQuestion(
  state: FaqState,
  index: number,
  wide: boolean,
): FaqState {
  if (index !== state.current) return { current: index, folded: false };
  return wide ? state : { current: index, folded: !state.folded };
}
