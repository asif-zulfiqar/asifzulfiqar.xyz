import { process } from "./process";
import { site, type SectionId } from "./site";
import { arnio, nimbu, trivia } from "./work";

/** Where links in the copy go: a case study page or a place on the homepage. */
export const targets = {
  trivia: trivia.caseStudy,
  arnio: arnio.caseStudy,
  nimbu: `#${nimbu.id}`,
  process: `#${process.id}`,
  about: "#about",
  localTime: `#${site.localTime.id}`,
  contact: "#contact",
} as const satisfies Record<
  string,
  | `#${SectionId | typeof nimbu.id | typeof process.id | typeof site.localTime.id}`
  | `/work/${string}`
>;
