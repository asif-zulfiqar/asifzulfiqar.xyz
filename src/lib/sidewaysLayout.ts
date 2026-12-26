/** The sideways sections: when they are pinned, and where their track is. */

/**
 * The `pinned-side` variant in globals.css is the same condition; a test compares
 * them. A phone is judged by its device height as well (ADR-032).
 */
export const SIDE_PINNED_QUERY =
  "(min-height: 560px) and (prefers-reduced-motion: no-preference) and (scripting: enabled) and ((min-width: 821px) or ((min-width: 360px) and (max-width: 820px) and (min-device-height: 640px)))";

const clamp = (value: number, max: number) =>
  Math.min(Math.max(0, max), Math.max(0, value));

/** How far the track has moved to the left when the page is `scrolled` px into the section. */
export function trackShift(
  scrolled: number,
  travel: number,
  distance: number,
): number {
  if (travel <= 0) return 0;
  return (clamp(scrolled, travel) / travel) * Math.max(0, distance);
}

/** The scroll distance into the section at which the track has moved by `shift`. */
export function scrollFor(
  shift: number,
  travel: number,
  distance: number,
): number {
  return distance <= 0 ? 0 : (clamp(shift, distance) / distance) * travel;
}

/** The shift that puts a panel in the middle, as far as the track goes. */
export function panelShift(
  centre: number,
  windowWidth: number,
  distance: number,
): number {
  return clamp(centre - windowWidth / 2, distance);
}

/** The panel nearest to its place, or -1 while the heading at the start is nearer. */
export function panelAt(shift: number, panelShifts: readonly number[]): number {
  let nearest = -1;
  let least = shift;
  panelShifts.forEach((place, index) => {
    const away = Math.abs(place - shift);
    // On a tie the later one: at the end of the track that is the last panel.
    if (away <= least) {
      least = away;
      nearest = index;
    }
  });
  return nearest;
}

const SWIPE_MIN = 48;

/** 1 for a clear swipe to the next panel, -1 to the one before, 0 for anything else. */
export function swipeStep(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy) * 2) return 0;
  return dx < 0 ? 1 : -1;
}
