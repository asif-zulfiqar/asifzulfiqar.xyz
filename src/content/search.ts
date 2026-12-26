import { projectCounts } from "./about";
import { site } from "./site";
import { stackGroups } from "./stack";

/**
 * Copy for search results, shared links and structured data. Not in `site.ts`,
 * which Client Components import: these texts would be sent as JavaScript.
 */

export type SharePicture = {
  readonly src: `/${string}.jpg`;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
};

const jobTitle = "Full-stack developer";
const nameAndRole = `${site.name}, full-stack developer`;
const [apps, websites] = projectCounts;

export const homeSearch = {
  title: `${nameAndRole} | Next.js, React, Node.js`,
  description:
    "Full-stack developer in Lahore, working with clients worldwide. I build web apps, dashboards, websites and AI voice agents in Next.js, React and Node.js.",
  shareTitle: nameAndRole,
  shareDescription: `I design and build web apps, dashboards and AI voice agents. ${apps.count} web apps and ${websites.count} WordPress sites so far. Tell me what you need.`,
} as const;

/** `src/app/opengraph-image.jpg`, which Next serves at this address. */
export const homeSharePicture: SharePicture = {
  src: "/opengraph-image.jpg",
  alt: "Asif Zulfiqar, full-stack developer, beside keys that read Next.js, Voice agents and Node.js. Web apps, dashboards and AI voice agents.",
  width: 1200,
  height: 630,
};

/** The portrait without text, for structured data only. */
export const widePortrait = {
  src: "/share/asif-16x9.jpg",
  width: 1600,
  height: 900,
} as const;

export const portraits = [
  { src: "/share/asif-1x1.jpg", width: 1200, height: 1200 },
  { src: "/share/asif-4x3.jpg", width: 1200, height: 900 },
  widePortrait,
] as const;

/** A quality of a website, not something to know about. */
const NOT_A_TOPIC = "Responsive";

export const person = {
  name: site.name,
  nameAndRole,
  jobTitle,
  description: homeSearch.description,
  city: "Lahore",
  country: "PK",
  profiles: site.profiles.map(({ href }) => href),
  knowsAbout: stackGroups
    .flatMap(({ tools }) => tools.map(({ name }) => name))
    .filter((name) => name !== NOT_A_TOPIC),
} as const;
