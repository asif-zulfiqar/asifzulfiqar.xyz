import type { SharePicture } from "./search";
import type { WorkPicture } from "./work";

/** Copy and pictures for the case study pages, `/work/[slug]`. */

export type CaseFact = {
  readonly label: string;
  readonly text: string;
  /** Turns the text into a link to a live site. */
  readonly href?: string;
};

export type CaseText = {
  readonly heading: string;
  readonly lead: string;
  readonly paragraphs: readonly string[];
};

export type FlowStep = {
  readonly who: string;
  readonly title: string;
  readonly text: string;
};

export type CaseFlow = {
  readonly heading: string;
  readonly text: string;
  readonly buttonLabel: string;
  readonly steps: readonly FlowStep[];
};

export type CasePicture = {
  readonly picture: WorkPicture;
  readonly caption?: string;
  /** Its place in the gallery. `phone` also draws a phone around it. */
  readonly place: "wide" | "phone" | "left" | "right" | "middle";
};

export type CaseStudy = {
  readonly slug: CaseSlug;
  readonly name: string;
  /**
   * How many em the name takes across its row: the measured width in Inter
   * Tight 600 with `tracking-large`, divided by 0.985 (as in ADR-020).
   */
  readonly nameWidth: number;
  readonly ground: "trivia" | "arnio";
  /** The page title, without the name of the site. */
  readonly searchTitle: string;
  /** For link previews. A finished picture: a new name means drawing it again. */
  readonly sharePicture: SharePicture;
  /** Dates as YYYY-MM-DD. Change `updated` when the page says something new. */
  readonly published: string;
  readonly updated: string;
  /** For search results and shared links. At most 160 characters. */
  readonly description: string;
  readonly intro: string;
  readonly facts: readonly CaseFact[];
  readonly hero: WorkPicture;
  readonly problem: CaseText;
  readonly flow?: CaseFlow;
  readonly decisions: readonly {
    readonly title: string;
    readonly text: string;
  }[];
  readonly gallery: readonly CasePicture[];
  readonly result: CaseText;
  readonly next: CaseSlug;
};

export const caseSlugs = ["legacy-trivia", "arnio"] as const;
export type CaseSlug = (typeof caseSlugs)[number];

export const caseLabels = {
  back: { label: "Back to all work", href: "/#work" },
  decisions: "What I decided, and why",
  contact: { label: "Start a project like this", href: "/#contact" },
  next: "Next case study",
} as const;

export function casePath(slug: CaseSlug): `/work/${CaseSlug}` {
  return `/work/${slug}`;
}

export function caseHeadline({ name }: Pick<CaseStudy, "name">): string {
  return `${name} case study`;
}

const legacyTrivia: CaseStudy = {
  slug: "legacy-trivia",
  name: "Legacy Trivia",
  nameWidth: 5.757,
  ground: "trivia",
  searchTitle: "Legacy Trivia case study: Next.js and Node.js",
  sharePicture: {
    src: "/share/legacy-trivia.jpg",
    alt: "Case study: Legacy Trivia. Next.js, Node.js, MongoDB. Front end and back end. Beside it, the landing page of the live site, Pairpel.",
    width: 1200,
    height: 630,
  },
  published: "2026-12-24",
  updated: "2026-12-24",
  description:
    "A trivia game people play in the browser. I built the site that sells it, the accounts, and the server that decides who really won.",
  intro:
    "A trivia game people play in the browser. I built everything around the game: the site that sells it, the accounts, and the server that decides who really won. It is live under the name Pairpel.",
  facts: [
    { label: "My part", text: "Landing page, front end, back end" },
    {
      label: "Not my part",
      text: "The game itself, a Unity build by another developer",
    },
    {
      label: "Built with",
      text: "Next.js, React, TypeScript, Node.js, Express, MongoDB",
    },
    { label: "Live", text: "pairpel.com", href: "https://pairpel.com" },
  ],
  hero: {
    src: "/work/lt-hero.webp",
    alt: "Legacy Trivia landing page hero",
    width: 1300,
    height: 744,
  },
  problem: {
    heading: "The problem",
    lead: "Anything that runs in a player’s browser can be changed by that player.",
    paragraphs: [
      'Timers, answers and scores all sit on their machine. If the game simply told the server "I scored 15", anyone could send that message, and a prize would mean nothing.',
      "The game also opens in seasons. New players join a queue, an admin lets them in, and they need a clean path from the first visit to the first question.",
    ],
  },
  flow: {
    heading: "How one answer travels",
    text: "The game only draws the question. Every decision happens on the server.",
    buttonLabel: "Play one answer",
    steps: [
      {
        who: "Server",
        title: "Deals a question",
        text: "Picked and shuffled for this player, and the clock starts.",
      },
      {
        who: "Game",
        title: "Shows it",
        text: "The player sees the question and the options, not the answer.",
      },
      {
        who: "Player",
        title: "Answers",
        text: "Only the chosen option is sent back.",
      },
      {
        who: "Server",
        title: "Checks it",
        text: "Right option, right question, inside the time limit.",
      },
      {
        who: "Server",
        title: "Moves the score",
        text: "The result is saved, then the next question is dealt.",
      },
    ],
  },
  decisions: [
    {
      title: "Each round is dealt fresh",
      text: "Questions and answer order are shuffled per session, so sharing answers in a group chat gives no advantage.",
    },
    {
      title: "The clock lives on the server",
      text: "The server records when a question was sent and rejects a late reply, with a small allowance for slow connections. Changing the clock on a phone does nothing.",
    },
    {
      title: "A stolen login stops working",
      text: "Sign-in tokens are short-lived and replaced on every refresh. If an old one is used again, every session on that account is closed.",
    },
    {
      title: "Sign-up that does not leak",
      text: "Google sign-in, or email and password with a code sent by email. Attempts are limited, and the reset form gives the same answer whether or not an account exists.",
    },
    {
      title: "One clear bridge to the game",
      text: "The Unity game sits in a frame and exchanges a few named messages with the page: who is playing, ready, score. Either side can change without breaking the other.",
    },
  ],
  gallery: [
    {
      picture: {
        src: "/work/lt-access.webp",
        alt: "Join the Queue page: one email field and a button in front of a castle door",
        width: 1300,
        height: 812,
      },
      caption:
        "The queue: one field, one button, and a way in for people with an access code",
      place: "wide",
    },
    {
      picture: {
        src: "/work/lt-m-access.webp",
        alt: "The queue on a phone",
        width: 500,
        height: 992,
      },
      place: "phone",
    },
  ],
  result: {
    heading: "What was delivered",
    lead: "A live site and a working game server, with the landing page, queue, access codes, accounts, tutorial, two game levels, lifelines, admin approval and emails.",
    paragraphs: [
      "If you need accounts, scores, or anything else people have a reason to cheat, this is the kind of back end I would build for you.",
    ],
  },
  next: "arnio",
};

const arnio: CaseStudy = {
  slug: "arnio",
  name: "Arnio",
  nameWidth: 2.348,
  ground: "arnio",
  searchTitle: "Arnio case study: Next.js dashboard",
  sharePicture: {
    src: "/share/arnio.jpg",
    alt: "Case study: Arnio. Next.js, React, Socket.io. The complete front end. Beside it, the inbox with demo conversations.",
    width: 1200,
    height: 630,
  },
  published: "2026-12-24",
  updated: "2026-12-24",
  description:
    "A messaging platform for businesses: talk to customers, send campaigns, and see which ones led to sales. I built the front end from a Figma design.",
  intro:
    "A messaging platform for businesses: talk to customers, send campaigns, and see which ones led to sales. I built the front end from a Figma design.",
  facts: [
    { label: "My part", text: "The complete front end" },
    { label: "Started from", text: "Figma screens and an API" },
    {
      label: "Built with",
      text: "Next.js, React, Tailwind, Socket.io, TanStack Query, Zustand",
    },
    { label: "Screens here", text: "Real interface, demo data" },
  ],
  hero: {
    src: "/work/ar-chat.webp",
    alt: "Arnio inbox with a customer conversation",
    width: 1500,
    height: 937,
  },
  problem: {
    heading: "The problem",
    lead: "A message inbox, a campaign tool and a sales report are three different products. Here they had to feel like one.",
    paragraphs: [
      "A support person lives in the inbox all day. A marketer builds a campaign once a week. An owner opens the numbers for two minutes. Each needs the same app to be simple in a different way.",
    ],
  },
  decisions: [
    {
      title: "Messages arrive without a refresh",
      text: "New messages and typing indicators come over a live connection, so a reply appears while you are still reading.",
    },
    {
      title: "Server data and screen state are kept apart",
      text: "Lists, contacts and campaigns are cached and refreshed on their own. Which panel is open or which chat is selected lives separately, so one can change without breaking the other.",
    },
    {
      title: "Campaigns are built in steps",
      text: "Contacts, schedule, agent and tone are separate steps, with a summary at the end. Imported phone numbers are checked before they are used.",
    },
    {
      title: "Numbers can leave the app",
      text: "Charts for reading on screen, and an export for the people who need the report somewhere else.",
    },
    {
      title: "One app, different roles",
      text: "A team has admins, managers and users, and the platform team has its own area for companies, phone lines and servers.",
    },
  ],
  gallery: [
    {
      picture: {
        src: "/work/ar-analytics.webp",
        alt: "Analytics screen",
        width: 1500,
        height: 937,
      },
      caption: "Analytics: engagement first, then sent, read and reply rates",
      place: "left",
    },
    {
      picture: {
        src: "/work/ar-campaigns.webp",
        alt: "Campaign list",
        width: 1500,
        height: 937,
      },
      caption: "Campaigns: progress and revenue in one row",
      place: "right",
    },
    {
      picture: {
        src: "/work/ar-admin.webp",
        alt: "Admin dashboard",
        width: 1500,
        height: 937,
      },
      caption: "Admin: companies, phone lines and server health",
      place: "middle",
    },
  ],
  result: {
    heading: "What was delivered",
    lead: "Inbox, campaigns, analytics, contacts import, FAQ manager, team roles, phone lines, API keys, onboarding and the admin area.",
    paragraphs: [
      "If you have a design and need it turned into a working product, this is the closest example.",
    ],
  },
  next: "legacy-trivia",
};

export const caseStudies: Readonly<Record<CaseSlug, CaseStudy>> = {
  "legacy-trivia": legacyTrivia,
  arnio,
};

/** The case study at an address, or `undefined` for any other slug. */
export function findCaseStudy(slug: string): CaseStudy | undefined {
  const known = caseSlugs.find((name) => name === slug);
  return known === undefined ? undefined : caseStudies[known];
}
