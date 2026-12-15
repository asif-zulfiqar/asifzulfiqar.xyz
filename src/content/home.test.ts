import { describe, expect, it } from "vitest";
import { AGENT_PHASES } from "@/lib/agentMachine";
import { about, call, headlineText, hero, statementText } from "./home";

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

describe("about content", () => {
  it("reads as the approved statement", () => {
    expect(statementText()).toBe(
      "I'm a self-taught full-stack developer. I build web apps in Next.js and Node, and voice agents that hold a conversation. So far that is 25+ MERN projects and 75+ WordPress sites.",
    );
  });

  it("marks every count as supplied by the owner", () => {
    const facts = about.statement.filter((piece) => typeof piece !== "string");
    expect(facts.map((fact) => fact.text)).toEqual([
      "25+ MERN projects",
      "75+ WordPress sites",
    ]);
    for (const fact of facts) expect(fact.source).toBe("owner");
  });
});

describe("call content", () => {
  it("ties each line to a pipeline step, in order", () => {
    expect(call.steps.map((step) => step.label)).toEqual([
      "Speech to text",
      "Language model",
      "Text to speech",
    ]);
    expect(call.lines.map((line) => line.step)).toEqual([0, 1, 2]);
  });

  it("keeps the invented-dialogue caption", () => {
    expect(call.caption).toMatch(/^Sample call with invented dialogue\./);
  });
});
