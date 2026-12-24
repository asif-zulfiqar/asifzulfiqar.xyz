import { describe, expect, it } from "vitest";
import {
  CLOCK_PLACEHOLDER,
  compareWithLahore,
  formatPakistanTime,
} from "./clock";

describe("formatPakistanTime", () => {
  it("formats in Pakistan time (UTC+5, no daylight saving)", () => {
    expect(formatPakistanTime(new Date("2026-06-15T18:00:00Z"))).toBe("23:00");
    expect(formatPakistanTime(new Date("2026-12-15T00:05:00Z"))).toBe("05:05");
  });

  it("uses 24-hour time, midnight as 00", () => {
    expect(formatPakistanTime(new Date("2026-01-01T19:00:00Z"))).toBe("00:00");
  });

  it("has the same length as the placeholder, so the box fits both", () => {
    expect(formatPakistanTime(new Date("2026-06-15T08:09:00Z"))).toHaveLength(
      CLOCK_PLACEHOLDER.length,
    );
  });
});

describe("compareWithLahore", () => {
  it.each([
    ["same zone", -300, { relation: "same" }],
    ["UTC", 0, { relation: "ahead", difference: "5 hours" }],
    ["one hour west", -240, { relation: "ahead", difference: "1 hour" }],
    ["one hour east", -360, { relation: "behind", difference: "1 hour" }],
    ["Tokyo", -540, { relation: "behind", difference: "4 hours" }],
    ["India", -330, { relation: "behind", difference: "30 minutes" }],
    ["Nepal", -345, { relation: "behind", difference: "45 minutes" }],
    ["UTC+0:30", -30, { relation: "ahead", difference: "4 hours 30 minutes" }],
    ["UTC+3:30", -210, { relation: "ahead", difference: "1 hour 30 minutes" }],
  ])("%s", (_zone, offset, expected) => {
    expect(compareWithLahore(offset)).toEqual(expected);
  });
});
