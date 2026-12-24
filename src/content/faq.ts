import type { SiteLink } from "./site";
import { targets } from "./targets";

/** Copy for the questions section. */

export type FaqEntry = {
  readonly question: string;
  /** The answer in a few words, set large. */
  readonly answer: string;
  readonly detail: string;
  readonly link: SiteLink;
};

export const faq = {
  heading: "Before you hire me",
  lead: "The eight things clients ask first.",
  /** Ends the lead when the questions are buttons. */
  leadAction: "Press one.",
} as const;

export const faqEntries: readonly FaqEntry[] = [
  {
    question: "How much will it cost?",
    answer: "You see the price before I start.",
    detail:
      "It depends on what you need, so I look at the scope first. The number comes in writing, and it only changes if the scope does.",
    link: { label: "Describe your project", href: targets.contact },
  },
  {
    question: "Will I own the code?",
    answer: "Yes, all of it.",
    detail:
      "It goes in your repository and on your hosting, with your logins. If you hire someone else later, they can pick it up.",
    link: { label: "See how a project ends", href: targets.process },
  },
  {
    question: "I have a design. Can you build it?",
    answer: "Yes. Send the Figma link.",
    detail:
      "Arnio started the same way: a finished design that had to become a working product.",
    link: { label: "See Arnio", href: targets.arnio },
  },
  {
    question: "Can you fix the site I already have?",
    answer: "Usually, yes.",
    detail:
      "Send the link and tell me what bothers you. I will say honestly whether a repair makes sense or a rebuild would cost you less.",
    link: { label: "Send me the link", href: targets.contact },
  },
  {
    question: "Can I edit the site myself?",
    answer: "On WordPress, yes.",
    detail:
      "I show you how before I hand it over. For a custom app, we agree at the start which parts you want to edit.",
    link: { label: "See the sites", href: targets.sites },
  },
  {
    question: "Who will I be talking to?",
    answer: "Me. Only me.",
    detail:
      "I write the code and I answer the messages, so nothing gets lost between a salesperson and a developer.",
    link: { label: "Read about me", href: targets.about },
  },
  {
    question: "What about the time difference?",
    answer: "I am at UTC+5.",
    detail:
      "Mornings in Europe and early mornings on the US East Coast overlap with my day. The rest works well over email.",
    link: { label: "See my local time", href: targets.localTime },
  },
  {
    question: "Are you open to a job?",
    answer: "Yes, if it is the right team.",
    detail:
      "Pick “A role on your team” in the form and tell me what you are building.",
    link: { label: "Tell me about the role", href: targets.contact },
  },
];
