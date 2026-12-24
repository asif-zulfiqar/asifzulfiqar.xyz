/** Local time in Lahore, and how it compares with the visitor's, for About. */
export const CLOCK_TIME_ZONE = "Asia/Karachi";

/** Shown before the first tick (server render, JavaScript off). */
export const CLOCK_PLACEHOLDER = "--:--";

export const CLOCK_INTERVAL_MS = 20_000;

/** Lahore is at UTC+5 all year: Pakistan has no summer time. */
const LAHORE_MINUTES = 300;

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

export type TimeComparison =
  | { readonly relation: "same" }
  | {
      /** Where Lahore is, seen from the visitor. */
      readonly relation: "ahead" | "behind";
      /** In words, for example "4 hours 30 minutes". */
      readonly difference: string;
    };

function inWords(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? "" : "s"}`;
}

/**
 * Compares Lahore with a visitor. `timezoneOffset` is what
 * `Date.getTimezoneOffset()` gives for the instant: minutes, positive west of
 * UTC, with the visitor's summer time included.
 */
export function compareWithLahore(timezoneOffset: number): TimeComparison {
  const minutes = LAHORE_MINUTES + timezoneOffset;
  if (minutes === 0) return { relation: "same" };
  const total = Math.abs(minutes);
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return {
    relation: minutes > 0 ? "ahead" : "behind",
    difference: [
      ...(hours > 0 ? [inWords(hours, "hour")] : []),
      ...(rest > 0 ? [inWords(rest, "minute")] : []),
    ].join(" "),
  };
}
