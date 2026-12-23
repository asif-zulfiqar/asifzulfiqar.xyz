import type { SectionId, SiteLink } from "./site";
import { arnio, sites, trivia } from "./work";

/** Copy for the services section. */

export type Service = {
  readonly name: string;
  readonly audience: string;
  readonly result: string;
  readonly link: SiteLink;
  /** Labels of keys on the 3D keyboard: the tools it is built with. */
  readonly keys: readonly string[];
};

/**
 * Where each service link goes. The two products point at their panels until
 * their case study pages exist.
 */
const targets = {
  trivia: `#${trivia.id}`,
  arnio: `#${arnio.id}`,
  sites: `#${sites.id}`,
  contact: "#contact",
} as const satisfies Record<
  string,
  `#${SectionId | typeof trivia.id | typeof arnio.id | typeof sites.id}`
>;

export const services = {
  heading: "What you can hire me for",
  lead: "Pick the thing you need. Each one comes finished: designed for phones first, tested, launched, and handed over so you can run it.",
  resultLabel: "What you get",
  keysLabel: "Built with",
} as const;

export const serviceList: readonly Service[] = [
  {
    name: "Web app or SaaS",
    audience:
      "You have an idea or a rough version, and you need a product people can sign up for and use.",
    result:
      "Accounts, database, admin area, emails and hosting set up. Code in your own repository.",
    link: { label: "See Legacy Trivia", href: targets.trivia },
    keys: ["Next.js", "TypeScript", "Node.js", "MongoDB"],
  },
  {
    name: "Dashboard or CRM",
    audience:
      "Your team runs on spreadsheets and chat, or you have a design that needs to become a working tool.",
    result:
      "Tables, charts, filters, roles, exports and live updates, wired to your data.",
    link: { label: "See Arnio", href: targets.arnio },
    keys: ["React", "Zustand", "Tailwind", "Socket.io"],
  },
  {
    name: "Business website",
    audience:
      "People search for what you do, and your current site does not make them call.",
    result:
      "A fast site in Next.js, or in WordPress if you want to edit it yourself, with quote and order buttons where they matter.",
    link: { label: "See the sites", href: targets.sites },
    keys: ["Next.js", "Tailwind", "WordPress", "Elementor"],
  },
  {
    name: "Voice or chat agent",
    audience: "You miss calls, or answer the same questions all day.",
    result:
      "An agent that listens, looks things up in your system and replies, with a handover to a person.",
    link: { label: "Ask me about it", href: targets.contact },
    keys: ["Voice agents", "Speech to text", "LLMs", "Webhooks"],
  },
];
