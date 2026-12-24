/** Copy for the stack section. */

export type StackTool = {
  /** Label of its key on the 3D keyboard. */
  readonly name: string;
  readonly text: string;
};

export type StackGroup = {
  readonly name: string;
  readonly summary: string;
  readonly tools: readonly StackTool[];
};

export const stack = {
  heading: "The stack, and what each part does for you",
  buttonsLabel: "Parts of the stack",
} as const;

/** In the order of `keyRows`: group 0 is the back row of the keyboard. */
export const stackGroups: readonly StackGroup[] = [
  {
    name: "Front end",
    summary:
      "What people see and touch. Fast on a phone, clear on a big screen.",
    tools: [
      { name: "Next.js", text: "Pages load quickly and show up in search" },
      { name: "React", text: "Screens that update without a reload" },
      {
        name: "TypeScript",
        text: "Mistakes caught before your users find them",
      },
      { name: "Tailwind", text: "One consistent look across every page" },
      { name: "Zustand", text: "Keeps complex screens in order" },
    ],
  },
  {
    name: "Back end",
    summary: "Where your data lives and the rules are enforced.",
    tools: [
      { name: "Node.js", text: "Runs the server" },
      { name: "Express", text: "The API your site and apps talk to" },
      { name: "MongoDB", text: "Flexible data that changes shape as you grow" },
      { name: "MySQL", text: "Structured data such as orders and invoices" },
      { name: "Socket.io", text: "Live chat, typing and notifications" },
    ],
  },
  {
    name: "Voice",
    summary: "Software that picks up the phone and holds a conversation.",
    tools: [
      { name: "Voice agents", text: "Answer calls and book or look things up" },
      { name: "Speech to text", text: "Turns what the caller says into words" },
      { name: "LLMs", text: "Understand the request and write the reply" },
      { name: "Webhooks", text: "Pass the result to your other tools" },
    ],
  },
  {
    name: "Websites",
    summary: "For businesses that want to edit their own pages.",
    tools: [
      { name: "WordPress", text: "A site you can run without a developer" },
      {
        name: "Elementor",
        text: "Change text and pictures by clicking on them",
      },
      {
        name: "Responsive",
        text: "Built for the phone first, then larger screens",
      },
    ],
  },
];
