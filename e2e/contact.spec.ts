import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { site } from "../src/content/site";
import {
  CONTACT_SIZES,
  countShifts,
  expectFormFits,
  NO_OUTLINE,
  wellLook,
} from "./contactForm";

// The default build has no Resend key: the visitor's email app sends (K09).
// The section is a keyboard stage; 3D is off here (ADR-024), so the still key shows.
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const section = (page: Page) => page.locator("section#contact");
const form = (page: Page) => page.getByRole("form", { name: "Project brief" });
const preview = (page: Page) => page.getByTestId("brief-preview");
const mailApp = (page: Page) =>
  form(page).getByRole("link", { name: "Open in your email app" });

async function open(page: Page, size = { width: 1440, height: 900 }) {
  await page.setViewportSize(size);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}

/** The body of the mailto link, decoded. */
async function mailBody(page: Page) {
  const href = (await mailApp(page).getAttribute("href")) ?? "";
  const url = new URL(href);
  return {
    to: url.pathname,
    subject: url.searchParams.get("subject"),
    body: url.searchParams.get("body"),
  };
}

test("the header link lands on the title", async ({ page }) => {
  await open(page);
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Start a project" })
    .click();
  await expect(page).toHaveURL(/#contact$/);
  await expect
    .poll(() => section(page).evaluate((el) => el.getBoundingClientRect().top))
    .toBeCloseTo(72, -0.5);
  await expect(
    page.getByRole("heading", { level: 2, name: "Tell me what you need" }),
  ).toBeInViewport({ ratio: 1 });
});

test("the whole form by keyboard, with the email app as the main button", async ({
  page,
}) => {
  await open(page);
  await expect(form(page).getByRole("button", { name: "Send" })).toHaveCount(0);
  await expect(form(page).getByLabel("Your email")).toHaveCount(0);

  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Start a project" })
    .focus();
  await page.keyboard.press("Enter");
  await expect(section(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    form(page).getByRole("radio", { name: "Web app" }),
  ).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(
    form(page).getByRole("radio", { name: "Dashboard" }),
  ).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(
    form(page).getByRole("radio", { name: "Just an idea" }),
  ).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(
    form(page).getByRole("radio", { name: "I have a live site" }),
  ).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(form(page).getByLabel("Your name")).toBeFocused();
  await page.keyboard.type("Dana Smith");
  await page.keyboard.press("Tab");
  await expect(form(page).getByLabel("A link")).toBeFocused();
  await page.keyboard.type("dana.example.com");
  await page.keyboard.press("Tab");
  await page.keyboard.type("Spring launch.");

  const body =
    "Hi Asif,\n\nI need a dashboard.\nI have a live site today.\nLink: dana.example.com\n\nSpring launch.\n\nDana Smith";
  await expect(preview(page)).toHaveText(`Project: dashboard${body}`);
  expect(await mailBody(page)).toEqual({
    to: site.email,
    subject: "Project: dashboard",
    body,
  });

  await page.keyboard.press("Tab");
  await expect(mailApp(page)).toBeFocused();
  // One key, then the plain address.
  await expect(form(page).getByRole("button")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(
    form(page).getByRole("link", { name: site.email }),
  ).toBeFocused();
});

test("a role leaves out the second answer", async ({ page }) => {
  await open(page);
  await form(page).getByText("A role on your team").click();
  await form(page).getByText("It is half built").click();
  await form(page).getByLabel("Your name").fill("Lee");
  expect(await mailBody(page)).toMatchObject({
    subject: "A role on our team",
    body: "Hi Asif,\n\nI would like to talk about a role on our team.\n\nLee",
  });
});

test("what was typed survives Back from a case study", async ({ page }) => {
  await open(page);
  await form(page).getByText("Voice agent").click();
  await form(page).getByLabel("Your name").fill("Back Test");
  await form(page)
    .getByLabel("Anything else I should know?")
    .fill("Still here");
  await page
    .getByRole("link", { name: "See Arnio" })
    .first()
    .evaluate((el: HTMLElement) => el.click());
  await expect(page).toHaveURL("/work/arnio");
  await page.goBack();
  await expect(page).toHaveURL("/");
  await expect(form(page).getByLabel("Your name")).toHaveValue("Back Test");
  await expect(
    form(page).getByLabel("Anything else I should know?"),
  ).toHaveValue("Still here");
  await expect(
    form(page).getByRole("radio", { name: "Voice agent" }),
  ).toBeChecked();
});

test("without JavaScript: the fields and a plain email link, no preview", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(form(page).getByRole("radio")).toHaveCount(10);
  await expect(form(page).getByLabel("Your name")).toBeVisible();
  await expect(preview(page)).toBeHidden();
  await expect(mailApp(page)).toBeVisible();
  expect((await mailBody(page)).to).toBe(site.email);
  await expect(page.getByTestId("static-contact-key")).toBeVisible();
  await context.close();
});

test("without 3D a still key stands in the key's place", async ({ page }) => {
  await open(page);
  await expect(page.locator("main > [data-status]")).toHaveAttribute(
    "data-status",
    "failed",
  );
  const key = page.getByTestId("static-contact-key");
  await expect(key).toBeVisible();
  const [room, still] = await Promise.all([
    page.locator("[data-contact-room]").boundingBox(),
    key.locator("span").boundingBox(),
  ]);
  expect(still?.width).toBeLessThanOrEqual(room?.width ?? 0);
  expect(still?.height).toBeLessThanOrEqual(room?.height ?? 0);
});

test("axe finds nothing, empty and filled", async ({ page }) => {
  await open(page);
  const violations = async () =>
    (await new AxeBuilder({ page }).include("section#contact").analyze())
      .violations;
  expect(await violations()).toEqual([]);
  await form(page).getByLabel("Your name").fill("Dana");
  await form(page).getByLabel("A link").fill("x.com");
  expect(await violations()).toEqual([]);
});

for (const [width, height] of CONTACT_SIZES) {
  test(`fits at ${width} x ${height}`, async ({ page }) => {
    await expectFormFits(page, width, height);
  });
}

test("a field in focus shows the orange edge and no ring", async ({ page }) => {
  await open(page);
  const name = form(page).getByLabel("Your name");
  expect((await wellLook(name)).edge).toBe("rest");
  await name.focus();
  expect(await wellLook(name)).toEqual({ edge: "focus", outline: NO_OUTLINE });
});

test("typing moves nothing above the display", async ({ page }) => {
  await countShifts(page);
  await open(page);
  const places = () =>
    form(page).evaluate((el) => {
      const top = el.getBoundingClientRect().top;
      return [...el.querySelectorAll("legend, label, .well")].map((part) => {
        const box = part.getBoundingClientRect();
        return [box.top - top, box.left, box.width, box.height].map(Math.round);
      });
    });
  const before = await places();
  await form(page).getByLabel("Your name").fill("Dana Smith");
  await form(page).getByLabel("A link").fill("dana.example.com");
  await form(page).getByLabel("Anything else I should know?").fill("Hello.");
  await page.mouse.move(0, 0);
  // The chosen keys sink, the rest stands still.
  expect(await places()).toEqual(before);
});

test("the text cursor blinks three times after a change, then stands still", async ({
  page,
}) => {
  await open(page);
  const cursor = preview(page).locator("[aria-hidden]");
  const running = () =>
    cursor.evaluate(
      (el) =>
        el.getAnimations().filter(({ playState }) => playState === "running")
          .length,
    );
  await expect.poll(running).toBe(0);
  await form(page).getByLabel("Your name").fill("D");
  expect(await running()).toBe(1);
  await expect(cursor).toHaveCSS("animation-iteration-count", "3");
  await expect.poll(running).toBe(0);
  await expect(cursor).toHaveCSS("opacity", "1");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await form(page).getByLabel("Your name").fill("Dana");
  await expect(cursor).toHaveCSS("animation-name", "none");
});

test("heading order and one form landmark", async ({ page }) => {
  await page.goto("/");
  const levels = await section(page)
    .locator(":is(h1, h2, h3, h4, h5, h6)")
    .evaluateAll((all) => all.map((el) => el.tagName));
  expect(levels).toEqual(["H2"]);
  await expect(page.getByRole("form")).toHaveCount(1);
});
