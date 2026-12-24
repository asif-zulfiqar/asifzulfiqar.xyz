import {
  email,
  kindOptions,
  nowOptions,
  type FieldError,
} from "@/content/contact";

/**
 * The brief: what the form holds, how it is checked, and the email it becomes.
 * The browser and the server both use these functions, so the preview is the
 * email that is sent.
 */

export type BriefValues = {
  readonly kind: string;
  readonly now: string;
  readonly name: string;
  readonly email: string;
  readonly link: string;
  readonly message: string;
};

export type BriefField = keyof BriefValues;
export type BriefErrors = Partial<Record<BriefField, FieldError>>;

export type BriefStatus = "idle" | "invalid" | "sent" | "failed";

/** What the Server Action returns, and what the form starts with. */
export type BriefState = {
  readonly status: BriefStatus;
  readonly errors: BriefErrors;
  readonly values: BriefValues;
};

/**
 * Hidden from people, filled in by bots. A name that no autofill or password
 * manager knows, so a real visitor never fills it by accident.
 */
export const BOT_FIELD = "kb_hp_7f3";

export const LIMITS = {
  name: 80,
  email: 254,
  link: 300,
  message: 3000,
} as const satisfies Partial<Record<BriefField, number>>;

/** In the order the form shows them, so the first error is the first field. */
export const FIELD_ORDER: readonly BriefField[] = [
  "kind",
  "now",
  "name",
  "email",
  "link",
  "message",
];

export const emptyBrief: BriefValues = {
  kind: kindOptions[0].label,
  now: nowOptions[0].label,
  name: "",
  email: "",
  link: "",
  message: "",
};

export const initialBriefState: BriefState = {
  status: "idle",
  errors: {},
  values: emptyBrief,
};

// Control characters, built from code points so the source stays plain text.
const CONTROL = new RegExp("[\\u0000-\\u001f\\u007f]", "g");
const CONTROL_EXCEPT_NEWLINE = new RegExp(
  "[\\u0000-\\u0008\\u000b-\\u001f\\u007f]",
  "g",
);
const EMAIL =
  /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:".]+(\.[^\s@<>()[\]\\,;:".]+)+$/;

/** One line: line breaks and other control characters become spaces. */
export function oneLine(text: string): string {
  return text.replace(CONTROL, " ").replace(/ {2,}/g, " ").trim();
}

function manyLines(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, " ")
    .replace(CONTROL_EXCEPT_NEWLINE, "")
    .trim();
}

/** Reads the fields from a form, as plain text, and nothing else. */
export function readBrief(get: (name: BriefField) => unknown): BriefValues {
  const text = (name: BriefField) => {
    const value = get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    kind: oneLine(text("kind")),
    now: oneLine(text("now")),
    name: oneLine(text("name")),
    email: oneLine(text("email")),
    link: oneLine(text("link")),
    message: manyLines(text("message")),
  };
}

/** Every rule the server applies. Empty when the brief can be sent. */
export function checkBrief(values: BriefValues): BriefErrors {
  const errors: BriefErrors = {};
  if (!kindOptions.some(({ label }) => label === values.kind)) {
    errors.kind = "invalid";
  }
  if (!nowOptions.some(({ label }) => label === values.now)) {
    errors.now = "invalid";
  }
  if (values.name === "") errors.name = "missing";
  if (values.email === "") errors.email = "missing";
  else if (!EMAIL.test(values.email)) errors.email = "invalid";
  for (const field of ["name", "email", "link", "message"] as const) {
    if (values[field].length > LIMITS[field]) errors[field] = "tooLong";
  }
  return errors;
}

export function firstError(errors: BriefErrors): BriefField | undefined {
  return FIELD_ORDER.find((field) => errors[field] !== undefined);
}

/** Subject and body of the email. Unknown answers fall back to the first. */
export function composeBrief(values: BriefValues): {
  subject: string;
  body: string;
} {
  const kind =
    kindOptions.find(({ label }) => label === values.kind) ?? kindOptions[0];
  const now =
    nowOptions.find(({ label }) => label === values.now) ?? nowOptions[0];
  const lines = [email.greeting, "", kind.sentence];
  if (kind.role !== true) lines.push(now.sentence);
  const link = oneLine(values.link);
  const message = manyLines(values.message);
  if (link !== "") lines.push(email.linkPrefix + link);
  if (message !== "") lines.push("", message);
  lines.push("", oneLine(values.name) || email.namePlaceholder);
  return { subject: kind.subject, body: lines.join("\n") };
}

export function mailtoHref(values: BriefValues): string {
  const { subject, body } = composeBrief(values);
  return `mailto:${email.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** The whole email as text, for the clipboard. */
export function briefText(values: BriefValues): string {
  const { subject, body } = composeBrief(values);
  return `${email.toPrefix}${email.to}\n${email.subjectPrefix}${subject}\n\n${body}`;
}
