import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { site } from "../src/content/site";
import {
  CONTACT_SIZES,
  expectFormFits,
  NO_OUTLINE,
  wellLook,
} from "./contactForm";

// The build with a Resend key (playwright.send.config.ts). Emails go to
// e2e/fakeResend.mjs: a name starting "Fail" is refused, "Slow" times out.
const FAKE = "http://localhost:3002/emails";

type Sent = {
  from: string;
  to: string[];
  reply_to: string;
  subject: string;
  text: string;
};

const form = (page: Page) => page.getByRole("form", { name: "Project brief" });
const send = (page: Page) => form(page).getByRole("button", { name: /^Send/ });
const sentNote = (page: Page) =>
  page.getByRole("status").filter({
    hasText: /^Sent\.\s*I read every message myself and will reply by email\.$/,
  });
const failure = (page: Page) => form(page).getByRole("alert");

/** A name no other test or earlier run uses, so the fake's list can be searched for it. */
const RUN = Date.now().toString(36);
const unique = (prefix: string) =>
  `${prefix} ${RUN} ${test.info().project.name} ${test.info().workerIndex}${test.info().retry}`;

async function received(name: string): Promise<Sent[]> {
  const all = (await (await fetch(FAKE)).json()) as Sent[];
  return all.filter((email) => email.text.endsWith(`\n${name}`));
}

async function open(page: Page) {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
}

async function fill(page: Page, name: string, email = "dana@example.com") {
  await form(page).getByText("Business website").click();
  await form(page).getByText("I have a design").click();
  await form(page).getByLabel("Your name").fill(name);
  await form(page).getByLabel("Your email").fill(email);
  await form(page).getByLabel("A link").fill("figma.com/file/abc");
  await form(page)
    .getByLabel("Anything else I should know?")
    .fill("Two pages.\nSoon.");
}

const axe = async (page: Page) =>
  (await new AxeBuilder({ page }).include("section#contact").analyze())
    .violations;

test("a visitor's brief, link included, arrives exactly as previewed", async ({
  page,
}) => {
  // Typed key by key: slow on a busy machine, not in a browser.
  test.slow();
  const name = unique("Dana");
  await open(page);
  expect(await axe(page)).toEqual([]);
  // Typed key by key, as a person (and autofill) would.
  await form(page).getByText("Business website").click();
  await form(page).getByText("I have a design").click();
  await form(page).getByLabel("Your name").pressSequentially(name);
  await form(page)
    .getByLabel("Your email")
    .pressSequentially("dana@example.com");
  await form(page).getByLabel("A link").pressSequentially("figma.com/file/abc");
  await form(page)
    .getByLabel("Anything else I should know?")
    .fill("Two pages.\nSoon.");
  const text = `Hi Asif,\n\nI need a business website.\nI already have a design.\nLink: figma.com/file/abc\n\nTwo pages.\nSoon.\n\n${name}`;
  await expect(page.getByTestId("brief-preview")).toHaveText(
    `Project: business website${text}`,
  );
  await send(page).focus();
  await page.keyboard.press("Enter");
  await expect(sentNote(page)).toBeFocused();
  await expect(form(page)).toHaveCount(0);
  expect(await received(name)).toEqual([
    {
      from: "Website <form@example.com>",
      to: ["owner@example.com"],
      reply_to: "dana@example.com",
      subject: "Project: business website",
      text,
    },
  ]);
  expect(await axe(page)).toEqual([]);
});

test("a refused send keeps every word and offers the other ways", async ({
  page,
}) => {
  const name = unique("Fail");
  await open(page);
  await fill(page, name);
  await send(page).click();
  await expect(failure(page)).toContainText(
    "It did not send. Everything you wrote is still here.",
  );
  await expect(
    failure(page).getByRole("link", { name: "Open it in your email app" }),
  ).toHaveAttribute(
    "href",
    new RegExp(`^mailto:${site.email.replaceAll(".", "\\.")}\\?subject=`),
  );
  await expect(
    failure(page).getByRole("link", { name: site.email }),
  ).toBeVisible();
  await expect(send(page)).toBeFocused();
  await expect(form(page).getByLabel("Your name")).toHaveValue(name);
  await expect(form(page).getByLabel("Your email")).toHaveValue(
    "dana@example.com",
  );
  await expect(form(page).getByLabel("A link")).toHaveValue(
    "figma.com/file/abc",
  );
  await expect(
    form(page).getByLabel("Anything else I should know?"),
  ).toHaveValue("Two pages.\nSoon.");
  await expect(
    form(page).getByRole("radio", { name: "Business website" }),
  ).toBeChecked();
  await expect(
    form(page).getByRole("radio", { name: "I have a design" }),
  ).toBeChecked();
  expect(await received(name)).toEqual([]);
  expect(await axe(page)).toEqual([]);
});

test("while sending: Sending, no second send, then a timeout is a failure", async ({
  page,
}) => {
  test.slow();
  const name = unique("Slow");
  await open(page);
  await fill(page, name);
  // The only key, and no second link to the email app.
  await expect(form(page).getByRole("button")).toHaveCount(1);
  await expect(form(page).getByRole("link")).toHaveCount(1);
  const size = () =>
    send(page).evaluate((el: HTMLElement) => [el.offsetWidth, el.offsetHeight]);
  const before = await size();
  await send(page).click();
  await expect(send(page)).toHaveText("Sending");
  expect(await size()).toEqual(before);
  // Under the pointer, and still it does not sink.
  await expect
    .poll(() => send(page).evaluate((el) => getComputedStyle(el).translate))
    .toMatch(/^(none|0px( 0px)?)$/);
  await expect(send(page)).toHaveAttribute("aria-disabled", "true");
  // Playwright waits for an aria-disabled button; a hurried visitor does not.
  await send(page).click({ force: true });
  await expect(failure(page)).toContainText("It did not send.", {
    timeout: 20_000,
  });
  await expect(send(page)).toHaveText("Send");
  await expect(form(page).getByLabel("Your name")).toHaveValue(name);
});

test("errors in words beside their fields, before anything is sent", async ({
  page,
}) => {
  const name = unique("Bad");
  await open(page);
  await send(page).click();
  const nameField = form(page).getByLabel("Your name");
  await expect(nameField).toBeFocused();
  await expect(nameField).toHaveAttribute("aria-invalid", "true");
  await expect(nameField).toHaveAccessibleDescription("Write your name.");
  await expect(form(page).getByLabel("Your email")).toHaveAccessibleDescription(
    "Write your email, so I can reply.",
  );
  // Both are wrong; the one in focus shows that it has the focus.
  expect(await wellLook(nameField)).toEqual({
    edge: "focus",
    outline: NO_OUTLINE,
  });
  expect((await wellLook(form(page).getByLabel("Your email"))).edge).toBe(
    "error",
  );
  expect(await axe(page)).toEqual([]);

  await nameField.fill(name);
  await expect(nameField).not.toHaveAttribute("aria-invalid");
  await form(page).getByLabel("Your email").fill("dana@example");
  await send(page).click();
  await expect(form(page).getByLabel("Your email")).toBeFocused();
  await expect(form(page).getByLabel("Your email")).toHaveAccessibleDescription(
    "This email address looks incomplete.",
  );
  expect(await received(name)).toEqual([]);
});

for (const [width, height] of CONTACT_SIZES) {
  test(`fits at ${width} x ${height}`, async ({ page }) => {
    await expectFormFits(page, width, height);
  });
}

test("the right mobile keyboard and autofill", async ({ page }) => {
  await open(page);
  await expect(form(page).getByLabel("Your name")).toHaveAttribute(
    "autocomplete",
    "name",
  );
  const email = form(page).getByLabel("Your email");
  await expect(email).toHaveAttribute("type", "email");
  await expect(email).toHaveAttribute("autocomplete", "email");
  await expect(form(page).getByLabel("A link")).toHaveAttribute(
    "inputmode",
    "url",
  );
});

test("the bot field is out of reach and unknown to autofill", async ({
  page,
}) => {
  await open(page);
  const bot = page.locator("form input[name='kb_hp_7f3']");
  await expect(bot).toHaveCount(1);
  await expect(bot).toHaveAttribute("tabindex", "-1");
  await expect(bot).toHaveAttribute("autocomplete", "off");
  await expect(bot).toHaveAttribute("data-1p-ignore", "");
  await expect(bot).toHaveAttribute("data-lpignore", "true");
  await expect(bot).toHaveAttribute("data-bwignore", "");
  await expect(bot).toHaveAttribute("data-form-type", "other");
  const box = await bot.boundingBox();
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThan(0);
  // Tabbing from the message to the end of the form never lands on it.
  await form(page).getByLabel("Anything else I should know?").focus();
  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press("Tab");
    expect(await bot.evaluate((el) => el === document.activeElement)).toBe(
      false,
    );
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the form posts and the result is on the page", async ({ page }) => {
    const name = unique("Plain");
    await open(page);
    await fill(page, name, "plain@example.com");
    await send(page).click();
    await expect(sentNote(page)).toBeVisible();
    expect(await received(name)).toHaveLength(1);
  });

  test("errors and a failure come back with every field filled in", async ({
    page,
  }) => {
    const name = unique("Fail plain");
    await open(page);
    await fill(page, name);
    // The browser's own check would stop a bad address; the server's is tested.
    await form(page)
      .getByLabel("Your email")
      .evaluate((el: HTMLInputElement) => (el.type = "text"));
    await form(page).getByLabel("Your email").fill("dana@");
    await send(page).click();
    await expect(
      form(page).getByText("This email address looks incomplete."),
    ).toBeVisible();
    await expect(form(page).getByLabel("Your name")).toHaveValue(name);
    await expect(
      form(page).getByLabel("Anything else I should know?"),
    ).toHaveValue("Two pages.\nSoon.");
    await form(page).getByLabel("Your email").fill("dana@example.com");
    await send(page).click();
    await expect(failure(page)).toContainText("It did not send.");
    await expect(form(page).getByLabel("A link")).toHaveValue(
      "figma.com/file/abc",
    );
  });
});
