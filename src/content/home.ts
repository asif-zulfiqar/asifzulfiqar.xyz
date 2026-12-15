import type { AgentPhase } from "@/lib/agentMachine";

/** A piece of a headline line: plain text, or a word that lights up with a phase. */
export type HeadlineSegment =
  | { kind: "text"; text: string }
  | { kind: "phase"; phase: AgentPhase; text: string };

export type HeroContent = {
  /**
   * Display lines of the h1, in order. Together they read as one sentence.
   * Four lines so that none wraps on desktop at display size.
   */
  headline: readonly (readonly HeadlineSegment[])[];
  /** Pills that follow the agent, one per phase. */
  pills: readonly { phase: AgentPhase; label: string }[];
  sub: { lead: string; rest: string };
  hint: string;
  pause: { pause: string; play: string; off: string };
};

const text = (value: string): HeadlineSegment => ({
  kind: "text",
  text: value,
});
const word = (phase: AgentPhase, value: string): HeadlineSegment => ({
  kind: "phase",
  phase,
  text: value,
});

export const hero: HeroContent = {
  headline: [
    [text("Asif Zulfiqar")],
    [text("builds software")],
    [text("that "), word("listening", "listens,")],
    [word("thinking", "thinks"), text(" and "), word("speaking", "speaks.")],
  ],
  pills: [
    { phase: "listening", label: "Listening" },
    { phase: "thinking", label: "Thinking" },
    { phase: "speaking", label: "Speaking" },
  ],
  sub: {
    lead: "Full-stack developer in Lahore.",
    rest: "Next.js, Node and voice AI agents, built to run in production.",
  },
  hint: "Move your cursor over the agent.",
  pause: {
    pause: "Pause animation",
    play: "Play animation",
    off: "Animation off",
  },
};

/** The headline as one sentence, as a screen reader should read it. */
export function headlineText(content: HeroContent = hero): string {
  return content.headline
    .map((line) => line.map((segment) => segment.text).join(""))
    .join(" ");
}
