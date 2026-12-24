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

/** How long to wait until the next full second. */
export function untilNextSecond(milliseconds: number): number {
  return 1000 - (milliseconds % 1000);
}
