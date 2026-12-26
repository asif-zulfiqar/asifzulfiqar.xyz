/** Copy and picture for the about section. */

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
  { count: "40+", label: "Web apps, dashboards and CRMs" },
  { count: "50+", label: "WordPress sites" },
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
