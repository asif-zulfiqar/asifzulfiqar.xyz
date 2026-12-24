import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CLOCK_SENTENCE,
  clockSentence,
  learningPath,
  LONGEST_CLOCK_SENTENCE,
  portrait,
  projectCounts,
} from "./about";

const END = "and I reply by email, so nothing waits for a call.";

describe("clockSentence", () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each([
    ["ahead", 300, "I am 10 hours ahead of you"],
    ["behind", -540, "I am 4 hours behind you"],
    ["one hour", -240, "I am 1 hour ahead of you"],
    ["half an hour", -330, "I am 30 minutes behind you"],
    ["hours and a half", -30, "I am 4 hours 30 minutes ahead of you"],
    ["the same time", -300, "It is the same time where you are"],
  ])("%s", (_name, offset, comparison) => {
    expect(clockSentence(offset)).toBe(
      `That is the time in Lahore. ${comparison}, ${END}`,
    );
  });

  it.each([
    ["Europe/London", "2026-01-15", "5 hours"],
    ["Europe/London", "2026-07-15", "4 hours"],
    ["America/New_York", "2026-01-15", "10 hours"],
    ["America/New_York", "2026-07-15", "9 hours"],
  ])("follows summer time: %s on %s", (zone, day, difference) => {
    vi.stubEnv("TZ", zone);
    const offset = new Date(`${day}T12:00:00Z`).getTimezoneOffset();
    expect(clockSentence(offset)).toContain(`I am ${difference} ahead of you`);
  });

  it("is never longer than the one that reserves the height", () => {
    // Every zone from UTC-12 to UTC+14, in quarters of an hour from India on
    // and halves before it, as in the real world.
    for (let offset = 720; offset >= -840; offset -= 15) {
      if (offset > -330 && offset % 30 !== 0) continue;
      expect(clockSentence(offset).length).toBeLessThanOrEqual(
        LONGEST_CLOCK_SENTENCE.length,
      );
    }
    expect(CLOCK_SENTENCE.length).toBeLessThan(LONGEST_CLOCK_SENTENCE.length);
  });
});

describe("about content", () => {
  it("has his own two counts and the five steps in order", () => {
    expect(projectCounts.map(({ count }) => count)).toEqual(["25+", "70+"]);
    expect(learningPath.map(({ name }) => name)).toEqual([
      "HTML, CSS, JS",
      "WordPress",
      "React and Next.js",
      "Node and databases",
      "Voice agents",
    ]);
  });

  it("names a portrait that exists, with its real size", () => {
    const file = readFileSync(`public${portrait.src}`);
    // The size in the extended WebP header, which every transparent file has.
    expect(file.toString("latin1", 12, 16)).toBe("VP8X");
    expect(file.readUIntLE(24, 3) + 1).toBe(portrait.width);
    expect(file.readUIntLE(27, 3) + 1).toBe(portrait.height);
  });
});
