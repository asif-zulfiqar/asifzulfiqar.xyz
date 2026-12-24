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
  readonly ground: "trivia" | "arnio";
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

export type BusinessSite = {
  readonly name: string;
  readonly text: string;
  readonly tools: string;
  readonly href: string;
  readonly ground: "ufm" | "fence" | "wappr";
  readonly picture: WorkPicture;
  readonly phone?: WorkPicture;
};

export const work = {
  heading: "Selected work",
  lead: "Two products and three business sites. For each one: what was needed, what I built, and which part was mine.",
  neededLabel: "What was needed",
  builtLabel: "What I built",
  toolsLabel: "Built with",
  caseStudyLabel: "Read the case study",
} as const;

export const sites = {
  id: "work-sites",
  heading: "Sites for real businesses",
  lead: "Local businesses and startups need a page that explains the offer fast and makes the next step obvious.",
  linkLabel: "Visit the site",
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
} as const satisfies {
  frameLabel: string;
  page: WorkPicture;
  phone: WorkPicture;
};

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

export const siteList: readonly BusinessSite[] = [
  {
    name: "Ultra Fit Mealz",
    text: "A meal prep company near Toronto. The page answers the questions people have before a first order: what is in it, where it is delivered and what it costs to try.",
    tools: "WordPress, Elementor",
    href: "https://ultrafitmealz.com",
    ground: "ufm",
    picture: {
      src: "/work/ufm.webp",
      alt: "Ultra Fit Mealz home page",
      width: 1280,
      height: 800,
    },
    phone: {
      src: "/work/ufm-m.webp",
      alt: "Ultra Fit Mealz on a phone",
      width: 485,
      height: 992,
    },
  },
  {
    name: "Xtreme Fence",
    text: "A fence installer in South Florida. Services, areas served and financing are one click away, and the quote button stays in reach.",
    tools: "WordPress",
    href: "https://xtremefencefl.com",
    ground: "fence",
    picture: {
      src: "/work/fence.webp",
      alt: "Xtreme Fence home page",
      width: 1280,
      height: 800,
    },
  },
  {
    name: "Wappr",
    text: "A startup selling mobile apps by subscription. One offer in large type, then how it works, then the form.",
    tools: "Next.js landing page",
    href: "https://wappr-landing-page.vercel.app",
    ground: "wappr",
    picture: {
      src: "/work/wappr.webp",
      alt: "Wappr home page",
      width: 1290,
      height: 806,
    },
  },
];
