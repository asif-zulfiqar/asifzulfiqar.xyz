import { describe, expect, it, vi } from "vitest";
import { BOT_FIELD } from "./brief";
import { canSendEmail, sendBrief, type SendEnv } from "./sendBrief";

const ENV: SendEnv = {
  RESEND_API_KEY: "re_test",
  CONTACT_FROM: "Website <form@asifzulfiqar.xyz>",
  CONTACT_TO: "owner@example.com",
};

/** What a visitor's browser posts, link and message included. */
function visitorForm(change: Record<string, string> = {}): FormData {
  const form = new FormData();
  const fields: Record<string, string> = {
    kind: "Dashboard",
    now: "I have a live site",
    name: "Dana Smith",
    email: "dana@example.com",
    link: "https://dana.example.com",
    message: "We need it before spring.",
    [BOT_FIELD]: "",
    ...change,
  };
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
}

const answer = (status: number) =>
  vi.fn<typeof globalThis.fetch>(async () => new Response("{}", { status }));

describe("sendBrief", () => {
  it("sends a normal visitor's brief, link included, as Resend expects", async () => {
    const fetch = answer(200);
    const result = await sendBrief(visitorForm(), { fetch, env: ENV });
    expect(result.status).toBe("sent");
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init?.method).toBe("POST");
    expect(init?.headers).toEqual({
      Authorization: "Bearer re_test",
      "Content-Type": "application/json",
    });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(String(init?.body))).toEqual({
      from: "Website <form@asifzulfiqar.xyz>",
      to: ["owner@example.com"],
      reply_to: "dana@example.com",
      subject: "Project: dashboard",
      text: "Hi Asif,\n\nI need a dashboard.\nI have a live site today.\nLink: https://dana.example.com\n\nWe need it before spring.\n\nDana Smith",
    });
  });

  it("writes the email itself and ignores what the browser calls the email", async () => {
    const fetch = answer(200);
    const form = visitorForm({
      subject: "Forged",
      body: "Forged body",
      text: "Forged text",
      from: "eve@example.com",
      to: "eve@example.com",
    });
    await sendBrief(form, { fetch, env: ENV });
    const [, init] = fetch.mock.calls[0] ?? [];
    const sent = JSON.parse(String(init?.body)) as Record<string, unknown>;
    expect(JSON.stringify(sent)).not.toContain("Forged");
    expect(sent["from"]).toBe(ENV["CONTACT_FROM"]);
    expect(sent["to"]).toEqual([ENV["CONTACT_TO"]]);
  });

  it("uses the test address only when one is set", async () => {
    const fetch = answer(200);
    await sendBrief(visitorForm(), {
      fetch,
      env: { ...ENV, RESEND_API_URL: "http://localhost:3002/emails" },
    });
    expect(fetch.mock.calls[0]?.[0]).toBe("http://localhost:3002/emails");
  });

  it("reports a refusal as failed and keeps the values", async () => {
    for (const status of [401, 422, 429, 500]) {
      const result = await sendBrief(visitorForm(), {
        fetch: answer(status),
        env: ENV,
      });
      expect(result.status).toBe("failed");
      expect(result.values.message).toBe("We need it before spring.");
    }
  });

  it("gives up after the timeout", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(
      (_url, init) =>
        new Promise<Response>((_done, fail) => {
          init?.signal?.addEventListener("abort", () =>
            fail(init.signal?.reason),
          );
        }),
    );
    const started = Date.now();
    const result = await sendBrief(visitorForm(), {
      fetch,
      env: ENV,
      timeoutMs: 50,
    });
    expect(result.status).toBe("failed");
    expect(Date.now() - started).toBeLessThan(2000);
  });

  it("reports a network error as failed", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () => {
      throw new TypeError("fetch failed");
    });
    expect((await sendBrief(visitorForm(), { fetch, env: ENV })).status).toBe(
      "failed",
    );
  });

  it("tells a bot it worked and sends nothing", async () => {
    const fetch = answer(200);
    const result = await sendBrief(
      visitorForm({ [BOT_FIELD]: "https://spam.example" }),
      { fetch, env: ENV },
    );
    expect(result.status).toBe("sent");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("refuses a bad address and sends nothing", async () => {
    const fetch = answer(200);
    const result = await sendBrief(
      visitorForm({ email: "dana@example\nBcc: eve@example.com" }),
      { fetch, env: ENV },
    );
    expect(result).toMatchObject({
      status: "invalid",
      errors: { email: "invalid" },
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("refuses a missing name and too long a message", async () => {
    const fetch = answer(200);
    const result = await sendBrief(
      visitorForm({ name: " ", message: "x".repeat(3001) }),
      { fetch, env: ENV },
    );
    expect(result.errors).toEqual({ name: "missing", message: "tooLong" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("fails without sending when the key is missing at run time", async () => {
    const fetch = answer(200);
    const result = await sendBrief(visitorForm(), {
      fetch,
      env: { ...ENV, RESEND_API_KEY: "" },
    });
    expect(result.status).toBe("failed");
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("canSendEmail", () => {
  it("needs the key, the sender and the recipient", () => {
    expect(canSendEmail(ENV)).toBe(true);
    expect(canSendEmail({})).toBe(false);
    expect(canSendEmail({ ...ENV, CONTACT_TO: " " })).toBe(false);
    expect(canSendEmail({ ...ENV, CONTACT_FROM: undefined })).toBe(false);
  });
});
