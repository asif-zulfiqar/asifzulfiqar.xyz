import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The section covers the keyboard, so 3D is off (ADR-024).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const SERVER_SENTENCE = "That is the time in Lahore, UTC+5.";
const END = "and I reply by email, so nothing waits for a call.";
const PATH = [
  "HTML, CSS, JS",
  "WordPress",
  "React and Next.js",
  "Node and databases",
  "Voice agents",
];

const section = (page: Page) => page.locator("section#about");
/** Found by its text, so it is also there while the homepage is hidden. */
const time = (page: Page) =>
  section(page)
    .locator("p")
    .filter({ hasText: /^(\d\d:\d\d|--:--)$/ });
const sentence = (page: Page) =>
  section(page).getByText(/^That is the time in Lahore/);
const band = (page: Page) => time(page).locator("..");

async function setHidden(page: Page, hidden: boolean) {
  await page.evaluate((value) => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => value,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
}

test("complete with JavaScript off, and the clock shows no time", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(
    section(page).getByRole("heading", {
      level: 2,
      name: "I taught myself this",
    }),
  ).toBeVisible();
  await expect(section(page).getByText(/^I started with plain/)).toBeVisible();
  await expect(section(page).getByText(/^That order helps/)).toBeVisible();
  for (const text of ["25+", "React and Node projects", "70+", ...PATH]) {
    await expect(section(page).getByText(text, { exact: true })).toBeVisible();
  }
  await expect(
    section(page).getByRole("img", { name: "Portrait of Asif Zulfiqar" }),
  ).toBeVisible();
  await expect(time(page)).toHaveText("--:--");
  await expect(sentence(page)).toHaveText(SERVER_SENTENCE);
  await context.close();
});

test.describe("the clock compares time zones", () => {
  for (const [timezoneId, instant, shown, comparison] of [
    [
      "America/New_York",
      "2026-01-15T12:04:00Z",
      "17:04",
      "I am 10 hours ahead of you",
    ],
    [
      "America/New_York",
      "2026-07-15T12:04:00Z",
      "17:04",
      "I am 9 hours ahead of you",
    ],
    [
      "Asia/Kolkata",
      "2026-01-15T19:30:00Z",
      "00:30",
      "I am 30 minutes behind you",
    ],
    [
      "Asia/Karachi",
      "2026-01-15T12:04:00Z",
      "17:04",
      "It is the same time where you are",
    ],
  ] as const) {
    test(`${timezoneId} on ${instant}`, async ({ browser }) => {
      const context = await browser.newContext({ timezoneId });
      const page = await context.newPage();
      await page.clock.setFixedTime(instant);
      await page.goto("/");
      await expect(time(page)).toHaveText(shown);
      await expect(sentence(page)).toHaveText(
        `That is the time in Lahore. ${comparison}, ${END}`,
      );
      await context.close();
    });
  }
});

test("the clock ticks, stops in a hidden tab, and is right at once after", async ({
  page,
}) => {
  await page.clock.install({ time: "2026-01-15T12:04:00Z" });
  await page.goto("/");
  await expect(time(page)).toHaveText("17:04");
  await page.clock.runFor("02:00");
  await expect(time(page)).toHaveText("17:06");

  await setHidden(page, true);
  await page.clock.runFor("05:00");
  await expect(time(page)).toHaveText("17:06");

  await setHidden(page, false);
  await expect(time(page)).toHaveText("17:11");
  await page.clock.runFor("01:00");
  await expect(time(page)).toHaveText("17:12");
});

test("the clock stops behind a case study and goes on after Back", async ({
  page,
}) => {
  await page.clock.install({ time: "2026-01-15T12:04:00Z" });
  await page.goto("/");
  await expect(time(page)).toHaveText("17:04");
  await page
    .locator("#work-legacy-trivia")
    .getByRole("link", { name: "Read the case study" })
    .click();
  await expect(page.locator("h1:visible")).toHaveText("Legacy Trivia");

  // The homepage is still in the document, hidden, and its clock stands still.
  await expect(time(page)).toBeHidden();
  const stopped = (await time(page).textContent()) ?? "";
  await page.clock.runFor("05:00");
  await expect(time(page)).toHaveText(stopped);

  await page.goBack();
  await expect(time(page)).toBeVisible();
  await expect(time(page)).not.toHaveText(stopped);
  const again = (await time(page).textContent()) ?? "";
  await page.clock.runFor("02:00");
  await expect(time(page)).not.toHaveText(again);
});

test("ticks are not announced", async ({ page }) => {
  await page.goto("/");
  await expect(time(page)).toHaveText(/\d/);
  await expect(
    section(page).locator("[aria-live], [role=timer], [role=status]"),
  ).toHaveCount(0);
});

for (const width of [1440, 801, 390, 320]) {
  test(`the clock moves nothing at ${width}px`, async ({ browser }) => {
    const measure = async (javaScriptEnabled: boolean) => {
      // UTC-9:30 has the longest sentence.
      const context = await browser.newContext({
        javaScriptEnabled,
        timezoneId: "Pacific/Marquesas",
        viewport: { width, height: 800 },
      });
      const page = await context.newPage();
      await page.goto("/");
      if (javaScriptEnabled) {
        await expect(sentence(page)).toContainText("14 hours 30 minutes");
        await page.evaluate(() => document.fonts.ready);
      }
      const size = async (part: ReturnType<typeof time>) => {
        const box = await part.boundingBox();
        return [box?.width, box?.height];
      };
      const sizes = {
        band: await size(band(page)),
        time: await size(time(page)),
        fits: await time(page).evaluate((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return (
            range.getBoundingClientRect().width <=
            el.getBoundingClientRect().width + 0.5
          );
        }),
      };
      await context.close();
      return sizes;
    };
    const live = await measure(true);
    expect(live.fits).toBe(true);
    expect(live).toEqual(await measure(false));
  });
}

for (const [width, height] of [
  [1440, 900],
  [320, 640],
] as const) {
  test(`layout shift stays low at ${width}px, also when About is on screen`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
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
    await page.goto("/#about");
    await expect(time(page)).toHaveText(/\d/);
    await band(page).evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await page.waitForTimeout(1_000);
    expect(
      await page.evaluate(() => (window as Window & { shift?: number }).shift),
    ).toBeLessThan(0.05);
  });
}

test("the header link lands on the title", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "About" })
    .click();
  await expect(page).toHaveURL(/\/#about$/);
  await expect
    .poll(() => section(page).evaluate((el) => el.getBoundingClientRect().top))
    .toBeCloseTo(72, -0.5);
  await expect(section(page).getByRole("heading")).toBeInViewport({ ratio: 1 });
});

test("the portrait is lazy, loads, and has its true proportions", async ({
  page,
}) => {
  await page.goto("/");
  const picture = section(page).getByRole("img");
  await expect(picture).toHaveAttribute("loading", "lazy");
  await picture.scrollIntoViewIfNeeded();
  await expect
    .poll(() => picture.evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBeGreaterThan(0);
  const [real, drawn] = await picture.evaluate((el: HTMLImageElement) => [
    el.naturalWidth / el.naturalHeight,
    el.clientWidth / el.clientHeight,
  ]);
  expect(Math.abs((real ?? 0) / (drawn ?? 1) - 1)).toBeLessThan(0.01);
});

for (const [width, height] of [
  [1440, 900],
  [1024, 768],
  [820, 1180],
  [801, 900],
  [800, 900],
  [390, 844],
  [320, 640],
] as const) {
  test(`fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const layout = await section(page).evaluate((el) => ({
      page: document.documentElement.scrollWidth - window.innerWidth,
      cut: [...el.querySelectorAll("h2, p, li, strong, span")]
        .filter((part) => getComputedStyle(part).display !== "inline")
        .filter((part) => part.scrollWidth > part.clientWidth + 1)
        .map((part) => part.textContent),
    }));
    expect(layout.page).toBeLessThanOrEqual(0);
    expect(layout.cut).toEqual([]);

    const title = await section(page).getByRole("heading").boundingBox();
    const picture = await section(page).getByRole("img").boundingBox();
    const text = await section(page)
      .getByText(/^I started with plain/)
      .boundingBox();
    if (!title || !picture || !text) throw new Error("About is not drawn");
    expect(picture.x).toBe(title.x);
    expect(picture.width).toBeLessThanOrEqual(500);
    if (width > 800) expect(text.x).toBeGreaterThan(picture.x + picture.width);
    else expect(text.y).toBeGreaterThan(picture.y + picture.height);
  });
}

test("heading order: h2 and four h3, then h2", async ({ page }) => {
  await page.goto("/");
  const levels = await page
    .locator(":is(#process, #about) :is(h1, h2, h3, h4, h5, h6)")
    .evaluateAll((all) => all.map((el) => el.tagName));
  expect(levels).toEqual(["H2", "H3", "H3", "H3", "H3", "H2"]);
});

test("axe: no violations", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page })
    .include("section#about")
    .analyze();
  expect(results.violations).toEqual([]);
});
