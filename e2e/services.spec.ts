import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The section covers the keyboard, so 3D is off (ADR-024).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const SERVICES = [
  {
    name: "Web app or SaaS",
    text: /^You have an idea or a rough version/,
    result: /Accounts, database, admin area/,
    keys: ["Next.js", "TypeScript", "Node.js", "MongoDB"],
    link: "See Legacy Trivia",
    href: "/work/legacy-trivia",
  },
  {
    name: "Dashboard or CRM",
    text: /^Your team runs on spreadsheets and chat/,
    result: /Tables, charts, filters/,
    keys: ["React", "Zustand", "Tailwind", "Socket.io"],
    link: "See Arnio",
    href: "/work/arnio",
  },
  {
    name: "Business website",
    text: /^People search for what you do/,
    result: /A fast site in Next\.js/,
    keys: ["Next.js", "Tailwind", "WordPress", "Elementor"],
    link: "See Nimbu",
    href: "#work-nimbu",
  },
  {
    name: "Voice or chat agent",
    text: /^You miss calls/,
    result: /An agent that listens/,
    keys: ["Voice agents", "Speech to text", "LLMs", "Webhooks"],
    link: "Ask me about it",
    href: "#contact",
  },
];

const section = (page: Page) => page.locator("section#services");
const rows = (page: Page) =>
  section(page)
    .getByRole("listitem")
    .filter({ has: page.getByRole("heading", { level: 3 }) });

async function expectComplete(page: Page) {
  await expect(
    section(page).getByRole("heading", {
      level: 2,
      name: "What you can hire me for",
    }),
  ).toBeVisible();
  await expect(section(page).getByText(/^Pick the thing/)).toBeVisible();
  await expect(rows(page)).toHaveCount(SERVICES.length);
  for (const [index, service] of SERVICES.entries()) {
    const row = rows(page).nth(index);
    await expect(row.getByRole("heading", { level: 3 })).toHaveText(
      service.name,
    );
    await expect(
      row.getByRole("list", { name: "Built with" }).getByRole("listitem"),
    ).toHaveText(service.keys);
    await expect(row.getByText(service.text)).toBeVisible();
    await expect(row.getByText(service.result)).toBeVisible();
    const link = row.getByRole("link", { name: service.link });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", service.href);
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
}

test("four rows with name, keys, text and link", async ({ page }) => {
  await page.goto("/");
  await expectComplete(page);
});

test("complete with JavaScript off", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expectComplete(page);
  await context.close();
});

test("links land on their targets", async ({ page, isMobile }) => {
  for (const { link, href } of SERVICES) {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // Scrolled into view and pressed in one go: Lenis has not heard of the scroll yet.
    await section(page)
      .getByRole("link", { name: link })
      .evaluate((el: HTMLElement) => {
        el.scrollIntoView({ block: "center", behavior: "instant" });
        el.click();
      });
    if (href.startsWith("/")) {
      await expect(page).toHaveURL(href);
      await expect(page.locator("h1:visible")).toHaveCount(1);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      continue;
    }
    await expect(page).toHaveURL(`/${href}`);
    const goal = page.locator(href);
    // It rests under the header bar (scroll-padding-top is 72 px). A pinned
    // panel starts at the very top, and phones do not pin it.
    const place = href === "#work-nimbu" && !isMobile ? 0 : 72;
    await expect
      .poll(() => goal.evaluate((el) => el.getBoundingClientRect().top))
      .toBeCloseTo(place, -0.5);
    if (href !== "#contact") {
      const name = await goal.getByRole("heading").first().boundingBox();
      expect(name?.y).toBeGreaterThan(72);
      await expect(goal.getByRole("heading").first()).toBeInViewport({
        ratio: 1,
      });
    }
  }
});

test("headings go h1, h2, h3", async ({ page }) => {
  await page.goto("/");
  const levels = await page
    .locator("main :is(h1, h2, h3, h4, h5, h6)")
    .evaluateAll((all) => all.slice(0, 6).map((el) => el.tagName));
  expect(levels).toEqual(["H1", "H2", "H3", "H3", "H3", "H3"]);
});

for (const width of [1440, 1024, 800, 390, 320]) {
  test(`fits at ${width}px, in the right number of columns`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const layout = await section(page).evaluate((el) => ({
      page: document.documentElement.scrollWidth - window.innerWidth,
      // Text wider than its own box: a word that does not fit.
      cut: [...el.querySelectorAll("h2, h3, p, a, li")]
        .filter((part) => part.scrollWidth > part.clientWidth + 1)
        .map((part) => part.textContent),
    }));
    expect(layout.page).toBeLessThanOrEqual(0);
    expect(layout.cut.filter((text) => text !== "")).toEqual([]);

    const row = rows(page).first();
    const name = await row.getByRole("heading").boundingBox();
    const text = await row.getByText(SERVICES[0]?.text ?? "").boundingBox();
    if (name === null || text === null) throw new Error("Row is not drawn");
    if (width > 800) expect(text.x).toBeGreaterThan(name.x + name.width);
    else expect(text.x).toBe(name.x);
  });
}

test("axe: no violations", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page })
    .include("section#services")
    .analyze();
  expect(results.violations).toEqual([]);
});
