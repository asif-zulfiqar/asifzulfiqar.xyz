/** Copy for the process section. */

export type ProcessStep = {
  readonly name: string;
  readonly text: string;
  /** Shown after `process.resultLabel`. */
  readonly result: string;
};

export const process = {
  id: "process",
  heading: "How it goes",
  resultLabel: "You get:",
} as const;

export const processSteps: readonly ProcessStep[] = [
  {
    name: "Talk",
    text: "You send a short note. I ask what the business needs, who will use it and what exists already.",
    result: "straight answers, including if I am not the right fit.",
  },
  {
    name: "Scope",
    text: "I write down what will be built, in what order, and what it costs.",
    result: "a plan in plain words before any work starts.",
  },
  {
    name: "Build",
    text: "I work in small pieces on a private link that you can open at any time.",
    result: "something to click early, not a surprise at the end.",
  },
  {
    name: "Launch",
    text: "I put it on your domain, check it on real phones and walk you through it.",
    result: "the code, the logins and a handover.",
  },
];
