import { compareWithLahore } from "@/lib/clock";

/** Copy, picture and clock sentences for the about section. */

export const about = {
  heading: "I taught myself this",
  lead: "I started with plain HTML and CSS, built WordPress sites for small businesses, then learned to build the whole product: the interface, the server and the database behind it.",
  text: "That order helps clients. I know what a shop owner needs from a five-page site, and I know what breaks when a real app gets real users. These days I also work on voice agents, software that answers a call and holds a conversation.",
} as const;

export const portrait = {
  src: "/about/asif.webp",
  alt: "Portrait of Asif Zulfiqar",
  width: 1200,
  height: 1675,
} as const;

/** His own counts (docs/content.md). */
export const projectCounts = [
  { count: "25+", label: "React and Node projects" },
  { count: "70+", label: "WordPress sites" },
] as const;

/** What he learned, in order. */
export const learningPath = [
  {
    name: "HTML, CSS, JS",
    text: "Self-taught, by building pages and fixing what broke",
  },
  {
    name: "WordPress",
    text: "Business sites and landing pages in Elementor",
  },
  {
    name: "React and Next.js",
    text: "Product interfaces, dashboards and multi-step flows",
  },
  {
    name: "Node and databases",
    text: "APIs, sign-in, permissions and data models",
  },
  {
    name: "Voice agents",
    text: "Speech in, a language model in the middle, speech out",
  },
] as const;

/** In the HTML, before the browser knows the visitor's time zone. */
export const CLOCK_SENTENCE = "That is the time in Lahore, UTC+5.";

/** Compares both clocks. For the argument see `compareWithLahore`. */
export function clockSentence(timezoneOffset: number): string {
  const result = compareWithLahore(timezoneOffset);
  const comparison =
    result.relation === "same"
      ? "It is the same time where you are"
      : `I am ${result.difference} ${result.relation === "ahead" ? "ahead of" : "behind"} you`;
  return `That is the time in Lahore. ${comparison}, and I reply by email, so nothing waits for a call.`;
}

/** The longest one a real time zone gives (UTC-9:30). It reserves the height. */
export const LONGEST_CLOCK_SENTENCE = clockSentence(570);
