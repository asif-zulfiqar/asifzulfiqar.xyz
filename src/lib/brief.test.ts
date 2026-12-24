import { describe, expect, it } from "vitest";
import { kindOptions, nowOptions } from "@/content/contact";
import {
  briefText,
  checkBrief,
  composeBrief,
  emptyBrief,
  firstError,
  LIMITS,
  mailtoHref,
  oneLine,
  readBrief,
  type BriefValues,
} from "./brief";

const brief = (change: Partial<BriefValues> = {}): BriefValues => ({
  ...emptyBrief,
  name: "Dana Smith",
  email: "dana@example.com",
  ...change,
});

describe("composeBrief", () => {
  it("writes the reference's email for every pair of answers", () => {
    for (const kind of kindOptions) {
      for (const now of nowOptions) {
        const { subject, body } = composeBrief(
          brief({ kind: kind.label, now: now.label }),
        );
        expect(subject).toBe(kind.subject);
        const lines = ["Hi Asif,", "", kind.sentence];
        if (kind.role !== true) lines.push(now.sentence);
        lines.push("", "Dana Smith");
        expect(body).toBe(lines.join("\n"));
      }
    }
  });

  it("has the exact texts of the reference", () => {
    expect(composeBrief(brief())).toEqual({
      subject: "Project: web app",
      body: "Hi Asif,\n\nI need a web app.\nRight now it is just an idea.\n\nDana Smith",
    });
    const role = composeBrief(
      brief({ kind: "A role on your team", now: "It is half built" }),
    );
    expect(role.subject).toBe("A role on our team");
    expect(role.body).toBe(
      "Hi Asif,\n\nI would like to talk about a role on our team.\n\nDana Smith",
    );
    const unsure = composeBrief(
      brief({ kind: "Not sure yet", now: "I have a live site" }),
    );
    expect(unsure.subject).toBe("A project");
    expect(unsure.body).toContain(
      "I have a project and I am not sure yet what it needs.\nI have a live site today.",
    );
  });

  it("adds the link and the message, and a placeholder for no name", () => {
    const { body } = composeBrief(
      brief({
        name: "",
        link: " mysite.com ",
        message: "Line one\r\nLine two",
      }),
    );
    expect(body).toBe(
      "Hi Asif,\n\nI need a web app.\nRight now it is just an idea.\nLink: mysite.com\n\nLine one\nLine two\n\n[your name]",
    );
  });

  it("falls back to the first answers for unknown ones", () => {
    expect(composeBrief(brief({ kind: "Spam", now: "Spam" }))).toEqual(
      composeBrief(brief()),
    );
  });
});

describe("mailto and copy", () => {
  it("encodes subject and body", () => {
    const href = mailtoHref(brief({ message: "a & b?" }));
    expect(href.startsWith("mailto:hello@asifzulfiqar.xyz?subject=")).toBe(
      true,
    );
    const url = new URL(href);
    expect(url.searchParams.get("subject")).toBe("Project: web app");
    expect(url.searchParams.get("body")).toContain("a & b?");
  });

  it("copies the whole email with To and Subject", () => {
    expect(briefText(brief())).toBe(
      "To: hello@asifzulfiqar.xyz\nSubject: Project: web app\n\nHi Asif,\n\nI need a web app.\nRight now it is just an idea.\n\nDana Smith",
    );
  });
});

describe("readBrief", () => {
  it("keeps text only, trims, and puts single-line fields on one line", () => {
    const form = new FormData();
    form.set("kind", "Dashboard");
    form.set("now", "I have a design");
    form.set("name", "  Dana\r\nBcc: x@y.z ");
    form.set("email", " dana@example.com\n");
    form.set("link", "a\tb");
    form.set("message", " Hi\u0007\r\nthere ");
    form.set("subject", "Forged subject");
    form.append("extra", new Blob(["file"]));
    expect(readBrief((name) => form.get(name))).toEqual({
      kind: "Dashboard",
      now: "I have a design",
      name: "Dana Bcc: x@y.z",
      email: "dana@example.com",
      link: "a b",
      message: "Hi\nthere",
    });
    expect(readBrief(() => new Blob(["x"])).name).toBe("");
  });

  it("oneLine removes every line break", () => {
    expect(oneLine("a\nb\rc\u2028")).not.toMatch(/[\n\r]/);
  });
});

describe("checkBrief", () => {
  it("accepts a normal brief", () => {
    expect(checkBrief(brief({ link: "https://example.com/a?b=c" }))).toEqual(
      {},
    );
  });

  it("needs a name and an email", () => {
    expect(checkBrief(brief({ name: "", email: "" }))).toEqual({
      name: "missing",
      email: "missing",
    });
  });

  it("rejects addresses that are not addresses", () => {
    for (const email of [
      "dana",
      "dana@",
      "@example.com",
      "dana@example",
      "dana@exa mple.com",
      "da na@example.com",
      "dana@example..com",
      "dana@@example.com",
      "<dana@example.com>",
      "dana@example.com, eve@example.com",
    ]) {
      expect(checkBrief(brief({ email })).email, email).toBe("invalid");
    }
    for (const email of ["d.smith+brief@mail.example.co.uk", "a@b.io"]) {
      expect(checkBrief(brief({ email })).email, email).toBeUndefined();
    }
  });

  it("rejects answers that are not on the list", () => {
    expect(checkBrief(brief({ kind: "Other", now: "" }))).toEqual({
      kind: "invalid",
      now: "invalid",
    });
  });

  it("limits every free field", () => {
    for (const field of ["name", "link", "message"] as const) {
      const at = brief({ [field]: "x".repeat(LIMITS[field]) });
      expect(checkBrief(at)[field]).toBeUndefined();
      const over = brief({ [field]: "x".repeat(LIMITS[field] + 1) });
      expect(checkBrief(over)[field]).toBe("tooLong");
    }
    const long = `${"x".repeat(LIMITS.email)}@example.com`;
    expect(checkBrief(brief({ email: long })).email).toBe("tooLong");
  });

  it("names the first wrong field in form order", () => {
    expect(firstError({ message: "tooLong", email: "missing" })).toBe("email");
    expect(firstError({})).toBeUndefined();
  });
});
