import {
  BOT_FIELD,
  checkBrief,
  composeBrief,
  readBrief,
  type BriefState,
} from "./brief";

/**
 * The server's environment. Read: `RESEND_API_KEY`, `CONTACT_FROM`,
 * `CONTACT_TO`, and `RESEND_API_URL`, which only tests set, to a local fake.
 */
export type SendEnv = Readonly<Record<string, string | undefined>>;

export type SendDeps = {
  readonly fetch: typeof fetch;
  readonly env: SendEnv;
  readonly timeoutMs?: number;
};

const RESEND_URL = "https://api.resend.com/emails";
const TIMEOUT_MS = 10_000;

const filled = (value: string | undefined): value is string =>
  value !== undefined && value.trim() !== "";

/** True when the server has everything it needs to send. */
export function canSendEmail(env: SendEnv): boolean {
  return (
    filled(env.RESEND_API_KEY) &&
    filled(env.CONTACT_FROM) &&
    filled(env.CONTACT_TO)
  );
}

/**
 * Checks a posted brief again, writes the email itself and sends it through
 * Resend's HTTP API. Text that the browser calls the finished email is never
 * read. Logs and stores nothing.
 */
export async function sendBrief(
  form: FormData,
  { fetch: send, env, timeoutMs = TIMEOUT_MS }: SendDeps,
): Promise<BriefState> {
  const values = readBrief((name) => form.get(name));
  const bot = form.get(BOT_FIELD);
  // A bot is told it worked, so it has no reason to try again.
  if (typeof bot === "string" && bot !== "") {
    return { status: "sent", errors: {}, values };
  }
  const errors = checkBrief(values);
  if (Object.keys(errors).length > 0) {
    return { status: "invalid", errors, values };
  }
  const { RESEND_API_KEY, CONTACT_FROM, CONTACT_TO } = env;
  if (!filled(RESEND_API_KEY) || !filled(CONTACT_FROM) || !filled(CONTACT_TO)) {
    return { status: "failed", errors: {}, values };
  }

  const { subject, body } = composeBrief(values);
  try {
    const response = await send(env.RESEND_API_URL || RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [CONTACT_TO],
        reply_to: values.email,
        subject,
        text: body,
      }),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
    return { status: response.ok ? "sent" : "failed", errors: {}, values };
  } catch {
    return { status: "failed", errors: {}, values };
  }
}
