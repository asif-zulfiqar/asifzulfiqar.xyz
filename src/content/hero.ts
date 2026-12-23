/** Copy for the first screen. */

export type HeroWord = {
  readonly text: string;
  /** Labels of the keys that press when the word appears. */
  readonly keys: readonly string[];
};

export const hero = {
  /** The page's h1, for search engines and screen readers. */
  heading:
    "Asif Zulfiqar, full-stack developer. I design and build web apps, dashboards, websites and voice agents.",
  lineAbove: "I design and build",
  aside:
    "Full-stack developer in Lahore, Pakistan, working with clients anywhere",
  sentence:
    "Front end, back end and launch, from one person. You talk to the developer who writes the code.",
  primary: { label: "Start a project", href: "#contact" },
  secondary: { label: "See the work", href: "#work" },
  contactKeyHref: "#contact",
  rotation: { pause: "Pause", play: "Play", what: "the changing word" },
} as const;

/** In the order they appear. The first is the one in the HTML. */
export const heroWords: readonly [HeroWord, ...HeroWord[]] = [
  {
    text: "web apps",
    keys: ["Next.js", "React", "TypeScript", "Node.js", "MongoDB"],
  },
  {
    text: "dashboards",
    keys: ["React", "Tailwind", "Zustand", "Express", "MySQL"],
  },
  {
    text: "voice agents",
    keys: ["Voice agents", "Speech to text", "LLMs", "Webhooks"],
  },
  {
    text: "websites",
    keys: ["Next.js", "Tailwind", "WordPress", "Elementor"],
  },
];

/** The word at a running count, starting again after the last. */
export function heroWordAt(count: number): HeroWord {
  return heroWords[count % heroWords.length] ?? heroWords[0];
}
