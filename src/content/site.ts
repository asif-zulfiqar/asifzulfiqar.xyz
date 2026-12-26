/** Site-wide copy: name, metadata, navigation and contact details. */

/** Every homepage section the navigation can jump to, in page order. */
export const sectionIds = [
  "services",
  "work",
  "stack",
  "about",
  "faq",
  "contact",
] as const;

export type SectionId = (typeof sectionIds)[number];

export type SiteLink = {
  readonly label: string;
  readonly href: string;
};

/** `/#id` rather than `#id`, so the links also work from case study pages. */
function sectionHref(id: SectionId | "top"): string {
  return `/#${id}`;
}

export const site = {
  name: "Asif Zulfiqar",
  title: "Asif Zulfiqar, full-stack developer",
  description:
    "I design and build web apps, dashboards, websites and voice agents. Full-stack developer in Lahore, working with clients anywhere.",
  url: "https://asifzulfiqar.vercel.app",
  homeHref: sectionHref("top"),
  nav: [
    { label: "Services", href: sectionHref("services") },
    { label: "Work", href: sectionHref("work") },
    { label: "Stack", href: sectionHref("stack") },
    { label: "About", href: sectionHref("about") },
    { label: "Questions", href: sectionHref("faq") },
  ],
  cta: { label: "Start a project", href: sectionHref("contact") },
  menuLabel: "Menu",
  email: "asifzulfiqar43@gmail.com",
  emailLabel: "Email me",
  profiles: [
    {
      label: "Upwork",
      href: "https://www.upwork.com/freelancers/~01d9d098817326de17",
    },
    { label: "LinkedIn", href: "https://linkedin.com/in/asif-zulfiqar" },
    { label: "GitHub", href: "https://github.com/asif-zulfiqar" },
  ],
  backToTop: { label: "Back to top", href: "#top" },
  localTime: { id: "local-time", place: "Lahore, PK", zone: "(UTC+5)" },
  newTabHint: "(opens in a new tab)",
} as const satisfies {
  nav: readonly SiteLink[];
  cta: SiteLink;
  profiles: readonly SiteLink[];
  backToTop: SiteLink;
  [key: string]: unknown;
};
