import { site } from "./site";

/** Copy for the contact section and the email it writes. */

export type KindOption = {
  /** The answer as the visitor sees it, and the value the form posts. */
  readonly label: string;
  readonly subject: string;
  /** The first sentence of the email. */
  readonly sentence: string;
  /** A job, not a project: the email leaves out "Where are you now?". */
  readonly role?: true;
};

export type NowOption = {
  readonly label: string;
  readonly sentence: string;
};

export const kindOptions: readonly [KindOption, ...KindOption[]] = [
  {
    label: "Web app",
    subject: "Project: web app",
    sentence: "I need a web app.",
  },
  {
    label: "Dashboard",
    subject: "Project: dashboard",
    sentence: "I need a dashboard.",
  },
  {
    label: "Business website",
    subject: "Project: business website",
    sentence: "I need a business website.",
  },
  {
    label: "Voice agent",
    subject: "Project: voice agent",
    sentence: "I need a voice agent.",
  },
  {
    label: "A role on your team",
    subject: "A role on our team",
    sentence: "I would like to talk about a role on our team.",
    role: true,
  },
  {
    label: "Not sure yet",
    subject: "A project",
    sentence: "I have a project and I am not sure yet what it needs.",
  },
];

export const nowOptions: readonly [NowOption, ...NowOption[]] = [
  { label: "Just an idea", sentence: "Right now it is just an idea." },
  { label: "I have a design", sentence: "I already have a design." },
  { label: "I have a live site", sentence: "I have a live site today." },
  { label: "It is half built", sentence: "It is half built." },
];

export const email = {
  to: site.email,
  greeting: "Hi Asif,",
  linkPrefix: "Link: ",
  /** Stands in for the name in the preview until one is typed. */
  namePlaceholder: "[your name]",
} as const;

export type FieldError = "missing" | "invalid" | "tooLong";

export const contact = {
  heading: "Tell me what you need",
  lead: "Pick a few answers and your email writes itself. It comes straight to me.",
  formLabel: "Project brief",
  kindQuestion: "What are we building?",
  nowQuestion: "Where are you now?",
  nameLabel: "Your name",
  emailLabel: "Your email",
  linkLabel: "A link",
  messageLabel: "Anything else I should know?",
  /** Stands beside the label of a field that may stay empty. */
  optional: "optional",
  placeholders: {
    name: "First name is fine",
    email: "you@company.com",
    link: "Your site or a Figma file",
    message: "What is not working today, a date you have in mind, a budget",
  },
  /** Names the live preview for screen readers. */
  previewLabel: "The email",
  send: "Send",
  sending: "Sending",
  openApp: "Open in your email app",
  writeTo: "Or write to",
  sent: {
    title: "Sent.",
    text: "I read every message myself and will reply by email.",
  },
  failed: {
    before: "It did not send. Everything you wrote is still here.",
    openApp: "Open it in your email app",
    middle: ", or write to ",
    after: ".",
  },
  errors: {
    name: { missing: "Write your name." },
    email: {
      missing: "Write your email, so I can reply.",
      invalid: "This email address looks incomplete.",
    },
    tooLong: (limit: number) =>
      `Make this shorter: at most ${limit} characters.`,
  },
} as const;
