import { expect, test, type Page } from "@playwright/test";

test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const line = (page: Page) => page.locator("footer #local-time");
const STILL = "Lahore, PK (UTC+5)";
const LIVE = /^Lahore, PK \d\d:\d\d:\d\d [AP]M$/;

const toFooter = (page: Page) =>
  line(page).evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
const toTop = (page: Page) =>
  page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));

async function setHidden(page: Page, hidden: boolean) {
  await page.evaluate((value) => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => value,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
}

/** Counts how often the line changes in the next 2.5 seconds. */
const changes = (page: Page) =>
  line(page).evaluate(
    (el) =>
      new Promise<number>((done) => {
        let count = 0;
        const observer = new MutationObserver(() => (count += 1));
        observer.observe(el, {
          childList: true,
          characterData: true,
          subtree: true,
        });
        setTimeout(() => {
          observer.disconnect();
          done(count);
        }, 2_500);
      }),
  );

async function expectTicking(page: Page) {
  await expect(line(page)).toHaveText(LIVE);
  const count = await changes(page);
  expect(count).toBeGreaterThanOrEqual(2);
  expect(count).toBeLessThanOrEqual(3);
}

async function expectStill(page: Page) {
  await expect(line(page)).toHaveText(STILL);
  expect(await changes(page)).toBe(0);
}

test("without JavaScript: place and time zone, no time", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const path of ["/", "/work/arnio"]) {
    await page.goto(path);
    await expect(line(page)).toHaveText(STILL);
    await expect(line(page)).toBeVisible();
  }
  await context.close();
});

test("shows the time in Lahore, whatever the visitor's time zone", async ({
  browser,
}) => {
  const context = await browser.newContext({ timezoneId: "America/New_York" });
  const page = await context.newPage();
  await page.clock.setFixedTime("2026-07-15T18:18:42Z");
  await page.goto("/");
  await toFooter(page);
  await expect(line(page)).toHaveText("Lahore, PK 11:18:42 PM");
  await context.close();
});

test("changes just after the full second", async ({ page }) => {
  await page.goto("/work/arnio");
  await toFooter(page);
  await expect(line(page)).toHaveText(LIVE);
  const late = await line(page).evaluate(
    (el) =>
      new Promise<number[]>((done) => {
        const at: number[] = [];
        new MutationObserver(() => {
          at.push(Date.now() % 1000);
          if (at.length === 3) done(at);
        }).observe(el, { characterData: true, childList: true, subtree: true });
      }),
  );
  for (const ms of late) expect(ms).toBeLessThan(250);
});

test("ticks only on screen and in a visible tab", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expectStill(page);
  await toFooter(page);
  await expectTicking(page);
  await setHidden(page, true);
  await expectStill(page);
  await setHidden(page, false);
  await expectTicking(page);
  await toTop(page);
  await expectStill(page);
});

test("goes on from page to page and after Back", async ({ page }) => {
  test.slow();
  await page.goto("/");
  await toFooter(page);
  await expectTicking(page);
  await page
    .locator("#work-arnio")
    .getByRole("link", { name: "Read the case study" })
    .evaluate((el: HTMLElement) => el.click());
  await expect(page.locator("h1:visible")).toHaveText("Arnio");
  await expectStill(page);
  await toFooter(page);
  await expectTicking(page);
  await page.goBack();
  await expect(page.locator("section#faq")).toBeVisible();
  await toFooter(page);
  await expectTicking(page);
  await toTop(page);
  await expectStill(page);
});

test("ticks are not announced", async ({ page }) => {
  await page.goto("/");
  await toFooter(page);
  await expect(line(page)).toHaveText(LIVE);
  await expect(
    page.locator(
      "footer :is([aria-live], [role=timer], [role=status], [role=log])",
    ),
  ).toHaveCount(0);
});

for (const width of [1440, 390, 320]) {
  test(`nothing moves when the digits change at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.clock.setFixedTime("2026-01-15T06:11:11Z");
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const measure = () =>
      page.locator("footer").evaluate((el) => {
        const time = el.querySelector("#local-time span span");
        const range = document.createRange();
        if (time) range.selectNodeContents(time);
        return {
          boxes: [...el.querySelectorAll("li, li span, [aria-hidden]")].map(
            (part) => {
              const {
                left,
                width: wide,
                height,
              } = part.getBoundingClientRect();
              return [left, wide, height];
            },
          ),
          spare:
            (time?.getBoundingClientRect().width ?? 0) -
            range.getBoundingClientRect().width,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      });
    const still = await measure();
    for (const [instant, shown] of [
      ["2026-01-15T06:11:11Z", "11:11:11 AM"],
      ["2026-01-15T15:00:00Z", "08:00:00 PM"],
      ["2026-01-15T19:08:08Z", "12:08:08 AM"],
    ] as const) {
      await page.clock.setFixedTime(instant);
      await toTop(page);
      await expect(line(page)).toHaveText(STILL);
      await toFooter(page);
      await expect(line(page)).toHaveText(`Lahore, PK ${shown}`);
      const live = await measure();
      expect(live.boxes).toEqual(still.boxes);
      expect(live.spare).toBeGreaterThanOrEqual(0);
      expect(live.overflow).toBeLessThanOrEqual(0);
    }
  });
}
