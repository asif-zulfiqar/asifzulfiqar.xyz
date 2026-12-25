/** Copy, links and pictures for the work section. */

export type WorkPicture = {
  readonly src: `/work/${string}.webp`;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
};

export type Product = {
  /** The panel's id: a link target. */
  readonly id: string;
  readonly ground: "trivia" | "arnio" | "nimbu";
  readonly name: string;
  readonly summary: string;
  readonly needed: string;
  readonly built: string;
  readonly tools: readonly string[];
  readonly live?: { readonly label: string; readonly href: string };
  /** The case study page. Without one there is no button. */
  readonly caseStudy?: string;
};

export type ProductScreen = {
  readonly name: string;
  readonly text: string;
  readonly picture: WorkPicture;
};

/** A long page in a browser and on a phone. */
export type LongPages = {
  readonly frameLabel: string;
  readonly page: WorkPicture;
  readonly phone: WorkPicture;
};

export const work = {
  heading: "Selected work",
  lead: "Three projects. For each one: what was needed, what I built, and which part was mine.",
  neededLabel: "What was needed",
  builtLabel: "What I built",
  toolsLabel: "Built with",
  caseStudyLabel: "Read the case study",
} as const;

export const trivia = {
  id: "work-legacy-trivia",
  ground: "trivia",
  name: "Legacy Trivia",
  summary:
    "A timed trivia game on the web, with sign-in, a waitlist and scores checked on the server. Live as Pairpel.",
  needed:
    "A public site and a secure game server around a game built by another developer.",
  built:
    "Landing page, waitlist, accounts, onboarding, admin approval and the server that runs every round.",
  tools: ["Next.js", "React", "TypeScript", "Node.js", "Express", "MongoDB"],
  caseStudy: "/work/legacy-trivia",
  live: { label: "Visit pairpel.com", href: "https://pairpel.com" },
} as const satisfies Product;

export const triviaScreens = {
  frameLabel: "Landing page",
  page: {
    src: "/work/lt-home.webp",
    alt: "The live Pairpel site, home of Legacy Trivia, from the sunset hero to the How to play section",
    width: 1300,
    height: 2511,
  },
  phone: {
    src: "/work/lt-m-home.webp",
    alt: "The same page on a phone",
    width: 485,
    height: 2864,
  },
} as const satisfies LongPages;

export const arnio = {
  id: "work-arnio",
  ground: "arnio",
  name: "Arnio",
  summary:
    "One place for a business to text its customers, run campaigns and see what sold.",
  needed: "A Figma design turned into a full product interface.",
  built:
    "The front end: live inbox, campaign builder, analytics, contacts, team roles and the admin area.",
  tools: ["Next.js", "React", "Tailwind", "Zustand", "Socket.io", "Recharts"],
  caseStudy: "/work/arnio",
} as const satisfies Product;

function arnioPicture(file: string, name: string): WorkPicture {
  return {
    src: `/work/${file}.webp`,
    alt: `Arnio ${name} screen`,
    width: 1500,
    height: 937,
  };
}

export const arnioScreens: {
  readonly frameLabel: string;
  readonly groupLabel: string;
  readonly note: string;
  readonly list: readonly ProductScreen[];
} = {
  frameLabel: "Dashboard",
  groupLabel: "Arnio screens",
  note: "Screens show demo data.",
  list: [
    {
      name: "Inbox",
      text: "Every customer conversation in one list, with replies arriving live.",
      picture: arnioPicture("ar-chat", "Inbox"),
    },
    {
      name: "Analytics",
      text: "Messages sent, read and answered, over any date range, ready to export.",
      picture: arnioPicture("ar-analytics", "Analytics"),
    },
    {
      name: "Campaigns",
      text: "Each campaign shows its progress, reply rate and revenue in one row.",
      picture: arnioPicture("ar-campaigns", "Campaigns"),
    },
    {
      name: "Admin",
      text: "The platform team sees companies, phone lines and server health.",
      picture: arnioPicture("ar-admin", "Admin"),
    },
  ],
};

export const nimbu = {
  id: "work-nimbu",
  ground: "nimbu",
  name: "Nimbu",
  summary:
    "A website for a studio that builds mobile apps for local businesses. One clear offer, two plans and a short form.",
  needed:
    "First built for a startup that sells apps by subscription. Shown here with a new brand.",
  built:
    "The whole front end: home, industries, pricing and contact, from phone to desktop, with checked forms.",
  tools: ["Next.js", "React", "Tailwind", "GSAP"],
  live: { label: "Visit Nimbu", href: "https://nimbu-web.vercel.app" },
} as const satisfies Product;

export const nimbuScreens = {
  frameLabel: "Home page",
  page: {
    src: "/work/nb-home.webp",
    alt: "The Nimbu home page, from the hero to the app screens",
    width: 1300,
    height: 3650,
  },
  phone: {
    src: "/work/nb-m-home.webp",
    alt: "The same page on a phone",
    width: 485,
    height: 3079,
  },
} as const satisfies LongPages;
