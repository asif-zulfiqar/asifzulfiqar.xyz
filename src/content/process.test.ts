import { describe, expect, it } from "vitest";
import { processSteps } from "./process";

describe("processSteps", () => {
  it("are the four approved ones, in order", () => {
    expect(processSteps.map((step) => step.name)).toEqual([
      "Talk",
      "Scope",
      "Build",
      "Launch",
    ]);
  });

  it("say what happens and what the client gets", () => {
    for (const { text, result } of processSteps) {
      expect(text).toMatch(/^[A-Z].+\.$/);
      // Goes on after "You get:".
      expect(result).toMatch(/^[a-z].+\.$/);
    }
  });
});
