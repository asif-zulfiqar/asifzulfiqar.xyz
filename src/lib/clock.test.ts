import { describe, expect, it } from "vitest";
import { CLOCK_PLACEHOLDER, formatPakistanTime } from "./clock";

describe("formatPakistanTime", () => {
  it("formats in Pakistan time (UTC+5, no daylight saving)", () => {
    expect(formatPakistanTime(new Date("2026-06-15T18:00:00Z"))).toBe("23:00");
    expect(formatPakistanTime(new Date("2026-12-15T00:05:00Z"))).toBe("05:05");
  });

  it("uses 24-hour time, midnight as 00", () => {
    expect(formatPakistanTime(new Date("2026-01-01T19:00:00Z"))).toBe("00:00");
  });

  it("has the same length as the placeholder, so nothing shifts", () => {
    expect(formatPakistanTime(new Date("2026-06-15T08:09:00Z"))).toHaveLength(
      CLOCK_PLACEHOLDER.length,
    );
  });
});
