import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { hideKeyWalls } from "./keyWalls";

// The default build has no Resend key: the visitor's email app sends (K09).
// The section is a keyboard stage; 3D is off here (ADR-024), so the still key shows.
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const SIZES = [
  [1440, 900],
  [1366, 640],
  [820, 1180],
  [390, 844],
  [320, 640],
] as const;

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
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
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
  await expect(form(page).getByLabel("A link, if you have one")).toBeFocused();
  await page.keyboard.type("dana.example.com");
  await page.keyboard.press("Tab");
  await page.keyboard.type("Spring launch.");

  const body =
    "Hi Asif,\n\nI need a dashboard.\nI have a live site today.\nLink: dana.example.com\n\nSpring launch.\n\nDana Smith";
  await expect(preview(page)).toHaveText(`Project: dashboard${body}`);
  expect(await mailBody(page)).toEqual({
    to: "hello@asifzulfiqar.xyz",
    subject: "Project: dashboard",
    body,
  });

  await page.keyboard.press("Tab");
  await expect(mailApp(page)).toBeFocused();
  await page.keyboard.press("Tab");
  // Its name changes when it copies.
  const copy = form(page).getByRole("button", {
    name: /^(Copy the email|Copied|Select the text above to copy)$/,
  });
  await expect(copy).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(copy).toHaveText("Copied");
  // Windows hands back \r\n.
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.replace(/\r\n/g, "\n")).toBe(
    `To: hello@asifzulfiqar.xyz\nSubject: Project: dashboard\n\n${body}`,
  );
  await expect(copy).toHaveText("Copy the email", { timeout: 5_000 });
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

test("without JavaScript: the fields and a plain email link, no preview or copy", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(form(page).getByRole("radio")).toHaveCount(10);
  await expect(form(page).getByLabel("Your name")).toBeVisible();
  await expect(preview(page)).toBeHidden();
  await expect(form(page).getByText("Copy the email")).toBeHidden();
  await expect(mailApp(page)).toBeVisible();
  expect((await mailBody(page)).to).toBe("hello@asifzulfiqar.xyz");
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
  await form(page).getByLabel("A link, if you have one").fill("x.com");
  expect(await violations()).toEqual([]);
});

for (const [width, height] of SIZES) {
  test(`fits at ${width}px: no overflow, 44 px controls, the key clear of title and form`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const totals = window as Window & { shift?: number };
      totals.shift = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const { value } = entry as PerformanceEntry & { value: number };
          totals.shift = (totals.shift ?? 0) + value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.setViewportSize({ width, height });
    await page.goto("/#contact");
    await page.waitForLoadState("networkidle");
    expect(
      await page.evaluate(() => (window as Window & { shift?: number }).shift),
    ).toBeLessThan(0.05);
    await hideKeyWalls(page);
    const layout = await section(page).evaluate((el) => {
      const box = (selector: string) =>
        el.querySelector(selector)?.getBoundingClientRect();
      const visible = [
        ...el.querySelectorAll<HTMLElement>(
          "label, input, textarea, a, button",
        ),
      ].filter(
        (part) =>
          part.offsetParent !== null &&
          !part.closest("[aria-hidden]") &&
          !(part instanceof HTMLInputElement && part.type === "radio") &&
          // A field's label is text; a radio's label is the keycap.
          (!(part instanceof HTMLLabelElement) ||
            part.querySelector("input[type=radio]") !== null),
      );
      return {
        page: document.documentElement.scrollWidth - window.innerWidth,
        cut: [...el.querySelectorAll("h2, p, label, a, button, legend")]
          .filter((part) => part.scrollWidth > part.clientWidth + 1)
          .map((part) => part.textContent),
        low: visible
          .filter((part) => !part.closest("p"))
          .filter((part) => part.getBoundingClientRect().height < 44)
          .map((part) => part.outerHTML.slice(0, 80)),
        title: box("h2")?.bottom ?? 0,
        lead: box("p")?.bottom ?? 0,
        room: box("[data-contact-room]")?.toJSON() as DOMRect,
        form: box("form")?.toJSON() as DOMRect,
      };
    });
    expect(layout.page).toBeLessThanOrEqual(0);
    expect(layout.cut).toEqual([]);
    expect(layout.low).toEqual([]);
    // The key's room is below the title and lead, and beside or above the form.
    expect(layout.room.top).toBeGreaterThanOrEqual(layout.lead);
    const apart =
      layout.room.right <= layout.form.left ||
      layout.room.bottom <= layout.form.top;
    expect(apart).toBe(true);
  });
}

test("heading order and one form landmark", async ({ page }) => {
  await page.goto("/");
  const levels = await section(page)
    .locator(":is(h1, h2, h3, h4, h5, h6)")
    .evaluateAll((all) => all.map((el) => el.tagName));
  expect(levels).toEqual(["H2"]);
  await expect(page.getByRole("form")).toHaveCount(1);
});
