import type { SiteLink } from "./site";
import { targets } from "./targets";

/** Copy for the services section. */

export type Service = {
  readonly name: string;
  /** On its key below the row. */
  readonly shortName: string;
  readonly audience: string;
  readonly result: string;
  readonly link: SiteLink;
  /** Labels of keys on the 3D keyboard: the tools it is built with. */
  readonly keys: readonly string[];
  /** Shows those keys. Its alt text is made from `keys`. */
  readonly picture: {
    readonly src: `/services/${string}.webp`;
    readonly width: number;
    readonly height: number;
  };
};

export const services = {
  heading: "What you can hire me for",
  lead: "Pick the thing you need. Each one comes finished: designed for phones first, tested, launched, and handed over so you can run it.",
  resultLabel: "What you get",
  keysLabel: "Built with",
  /** Names the row of cards and its keys. */
  rowLabel: "Services",
} as const;

export const serviceList: readonly Service[] = [
  {
    name: "Web app or SaaS",
    shortName: "Web app",
    audience:
      "You have an idea or a rough version, and you need a product people can sign up for and use.",
    result:
      "Accounts, database, admin area, emails and hosting set up. Code in your own repository.",
    link: { label: "See Legacy Trivia", href: targets.trivia },
    keys: ["Next.js", "TypeScript", "Node.js", "MongoDB"],
    picture: { src: "/services/web.webp", width: 1000, height: 608 },
  },
  {
    name: "Dashboard or CRM",
    shortName: "Dashboard",
    audience:
      "Your team runs on spreadsheets and chat, or you have a design that needs to become a working tool.",
    result:
      "Tables, charts, filters, roles, exports and live updates, wired to your data.",
    link: { label: "See Arnio", href: targets.arnio },
    keys: ["React", "Zustand", "Tailwind", "Socket.io"],
    picture: { src: "/services/dashboard.webp", width: 1000, height: 623 },
  },
  {
    name: "Business website",
    shortName: "Website",
    audience:
      "People search for what you do, and your current site does not make them call.",
    result:
      "A fast site in Next.js, or in WordPress if you want to edit it yourself, with quote and order buttons where they matter.",
    link: { label: "See Nimbu", href: targets.nimbu },
    keys: ["Next.js", "Tailwind", "WordPress", "Elementor"],
    picture: { src: "/services/website.webp", width: 1000, height: 623 },
  },
  {
    name: "Voice or chat agent",
    shortName: "Voice",
    audience: "You miss calls, or answer the same questions all day.",
    result:
      "An agent that listens, looks things up in your system and replies, with a handover to a person.",
    link: { label: "Ask me about it", href: targets.contact },
    keys: ["Voice agents", "Speech to text", "LLMs", "Webhooks"],
    picture: { src: "/services/voice.webp", width: 1000, height: 608 },
  },
];
