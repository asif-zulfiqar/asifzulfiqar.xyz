import { describe, expect, it } from "vitest";
import { AGENT_PHASES } from "@/lib/agentMachine";
import { headlineText, hero } from "./home";

describe("hero content", () => {
  it("reads as one sentence", () => {
    expect(headlineText()).toBe(
      "Asif Zulfiqar builds software that listens, thinks and speaks.",
    );
  });

  it("has exactly one headline word and one pill per phase, in order", () => {
    const words = hero.headline
      .flat()
      .flatMap((segment) => (segment.kind === "phase" ? [segment.phase] : []));
    expect(words).toEqual([...AGENT_PHASES]);
    expect(hero.pills.map((pill) => pill.phase)).toEqual([...AGENT_PHASES]);
  });

  it("uses the approved sub line", () => {
    expect(`${hero.sub.lead} ${hero.sub.rest}`).toBe(
      "Full-stack developer in Lahore. Next.js, Node and voice AI agents, built to run in production.",
    );
  });
});
