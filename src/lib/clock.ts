/** The time in Lahore, for the footer. Pakistan has no summer time. */
const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Karachi",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h12",
});

/** `HH:MM:SS AM`, always 11 characters, so that no digit changes its place. */
export function formatLahoreTime(milliseconds: number): string {
  // Some engines put a narrow no-break space before AM and PM.
  return formatter.format(milliseconds).replace(/\s/g, " ");
}

/** Where the digits are in that text, and how many each counts through. */
export const CLOCK_PLACES = [
  { at: 0, size: 2 },
  { at: 1, size: 10 },
  { at: 3, size: 6 },
  { at: 4, size: 10 },
  { at: 6, size: 6 },
  { at: 7, size: 10 },
] as const;

/**
 * The rows between which a strip of digits rolls. From the last digit to 0 it
 * goes on to the second 0 below it, as a counter does.
 */
export function rollPath(
  from: number,
  to: number,
  size: number,
): readonly [from: number, to: number] {
  return to === 0 && from === size - 1 ? [from, size] : [from, to];
}

/** How long to wait until the next full second. */
export function untilNextSecond(milliseconds: number): number {
  return 1000 - (milliseconds % 1000);
}
