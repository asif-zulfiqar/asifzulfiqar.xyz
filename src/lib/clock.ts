/** Local time in Lahore for the header clock. */
export const CLOCK_TIME_ZONE = "Asia/Karachi";

/** Shown before the first tick (server render, JavaScript off). Same width as a time. */
export const CLOCK_PLACEHOLDER = "--:--";

export const CLOCK_INTERVAL_MS = 20_000;

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: CLOCK_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Formats an instant as `HH:MM` (24-hour) in Pakistan time. */
export function formatPakistanTime(instant: Date): string {
  return formatter.format(instant);
}
