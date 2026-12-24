import { process } from "./process";
import { site, type SectionId } from "./site";
import { arnio, sites, trivia } from "./work";

/** Where links in the copy go: a case study page or a place on the homepage. */
export const targets = {
  trivia: trivia.caseStudy,
  arnio: arnio.caseStudy,
  sites: `#${sites.id}`,
  process: `#${process.id}`,
  about: "#about",
  localTime: `#${site.localTime.id}`,
  contact: "#contact",
} as const satisfies Record<
  string,
  | `#${SectionId | typeof sites.id | typeof process.id | typeof site.localTime.id}`
  | `/work/${string}`
>;
