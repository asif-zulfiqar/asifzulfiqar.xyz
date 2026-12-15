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

/** A number or claim the owner supplied himself (content.md, facts rule). */
export type OwnerFact = { text: string; source: "owner" };

export type AboutContent = {
  /** The statement, as plain text pieces and owner-supplied facts, in reading order. */
  statement: readonly (string | OwnerFact)[];
  /** Decorative pills beside the statement. */
  pills: readonly string[];
};

export const about: AboutContent = {
  statement: [
    "I'm a self-taught full-stack developer. I build web apps in Next.js and Node, and voice agents that hold a conversation. So far that is ",
    { text: "25+ MERN projects", source: "owner" },
    " and ",
    { text: "75+ WordPress sites", source: "owner" },
    ".",
  ],
  pills: ["Self-taught", "Based in Lahore"],
};

/** The about statement as one string. */
export function statementText(content: AboutContent = about): string {
  return content.statement
    .map((piece) => (typeof piece === "string" ? piece : piece.text))
    .join("");
}

export type CallStep = { label: string };
export type CallLine = {
  speaker: "Caller" | "Agent";
  text: string;
  step: number;
};

export type CallContent = {
  heading: string;
  /** Voice pipeline steps, in order; lines refer to them by index. */
  steps: readonly CallStep[];
  /** Invented dialogue, marked as such by the caption. */
  lines: readonly CallLine[];
  caption: string;
};

export const call: CallContent = {
  heading: "A call, step by step",
  steps: [
    { label: "Speech to text" },
    { label: "Language model" },
    { label: "Text to speech" },
  ],
  lines: [
    {
      speaker: "Caller",
      text: "Hi, I need to move my appointment to Thursday.",
      step: 0,
    },
    { speaker: "Agent", text: "Checking Thursday for you.", step: 1 },
    {
      speaker: "Agent",
      text: "I have 10:30 or 2:15. Which works better?",
      step: 2,
    },
  ],
  caption:
    "Sample call with invented dialogue. It shows how a voice agent turns speech into text, decides what to say, then speaks.",
};
