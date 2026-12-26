/** Copy for the process section. */

export type ProcessStep = {
  readonly name: string;
  /** Its drawing. */
  readonly art: "talk" | "scope" | "build" | "launch";
  readonly text: string;
  /** Shown after `process.resultLabel`. */
  readonly result: string;
};

export const process = {
  id: "process",
  heading: "How it goes",
  resultLabel: "You get:",
  /** Names the row of steps and its keys. */
  rowLabel: "Steps",
} as const;

export const processSteps: readonly ProcessStep[] = [
  {
    name: "Talk",
    art: "talk",
    text: "You send a short note. I ask what the business needs, who will use it and what exists already.",
    result: "straight answers, including if I am not the right fit.",
  },
  {
    name: "Scope",
    art: "scope",
    text: "I write down what will be built, in what order, and what it costs.",
    result: "a plan in plain words before any work starts.",
  },
  {
    name: "Build",
    art: "build",
    text: "I work in small pieces on a private link that you can open at any time.",
    result: "something to click early, not a surprise at the end.",
  },
  {
    name: "Launch",
    art: "launch",
    text: "I put it on your domain, check it on real phones and walk you through it.",
    result: "the code, the logins and a handover.",
  },
];
