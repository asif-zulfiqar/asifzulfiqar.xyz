import { expect, test, type Page } from "@playwright/test";

// The three pinned sections, seen without the keyboard (ADR-024).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

/** Scrolls a pinned section to a share of its way, 0 to 1. */
async function scrollThrough(page: Page, id: string, share: number) {
  await page.locator(`section#${id}`).evaluate((el, part) => {
    const stage = el.firstElementChild as HTMLElement;
    const { top, height } = el.getBoundingClientRect();
    window.scrollTo({
      top: window.scrollY + top + (height - stage.offsetHeight) * part,
      behavior: "instant",
    });
  }, share);
  await page.waitForTimeout(150);
}

const current = (page: Page, id: string) =>
  page.locator(`section#${id} button[aria-pressed="true"]`);

test.describe("an iPhone SE whose bars come and go", () => {
  const phone = { width: 375, height: 667 };
  test.use({ viewport: { width: 375, height: 553 }, screen: phone });

  for (const [id, share] of [
    ["services", 0.5],
    ["stack", 0.5],
    // Near the end of a group: a way measured with the window would leave it.
    ["stack", 0.74],
    ["process", 0.5],
  ] as const) {
    test(`${id} at ${share}: nothing moves`, async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);
      // Safari keeps `svh` while its bars move, Chromium changes it with the
      // window. So the heights made from it are held, as Safari holds them.
      await page.evaluate(() => {
        for (const section of document.querySelectorAll("main > section")) {
          for (const el of [section.firstElementChild, section]) {
            if (!(el instanceof HTMLElement)) continue;
            el.style.boxSizing = "border-box";
            el.style.height = `${el.getBoundingClientRect().height}px`;
          }
        }
      });
      await scrollThrough(page, id, share);
      const look = () =>
        page.locator(`section#${id}`).evaluate((el) => ({
          current: el.querySelector('[aria-pressed="true"]')?.textContent,
          pinned:
            el.firstElementChild !== null &&
            getComputedStyle(el.firstElementChild).position,
          stage: el.firstElementChild?.getBoundingClientRect().top,
          left: [...el.querySelectorAll("h2, h3")].map(
            (part) => part.getBoundingClientRect().left,
          ),
          size: [...el.querySelectorAll("h3")].map(
            (part) => getComputedStyle(part).fontSize,
          ),
          scroll: window.scrollY,
        }));
      const before = await look();
      expect(before.pinned).toBe("sticky");
      expect(before.current).toBeTruthy();

      const client = await page.context().newCDPSession(page);
      for (const height of [590, 628, 590, 553]) {
        await client.send("Emulation.setDeviceMetricsOverride", {
          width: phone.width,
          height,
          screenWidth: phone.width,
          screenHeight: phone.height,
          deviceScaleFactor: 0,
          mobile: false,
        });
        await expect
          .poll(() => page.evaluate(() => window.innerHeight))
          .toBe(height);
        await page.waitForTimeout(150);
        expect(await look(), `${height} px`).toEqual(before);
      }
    });
  }
});

for (const [width, height, screen] of [
  [1440, 900, 900],
  [1366, 640, 768],
  [412, 785, 915],
  [375, 553, 667],
] as const) {
  test.describe(`stack at ${width} x ${height}`, () => {
    test.use({
      viewport: { width, height },
      screen: { width, height: screen },
    });

    test("every group has the same 240 to 340 px of scroll", async ({
      page,
    }) => {
      await page.goto("/");
      const way = await page
        .locator("section#stack")
        .evaluate(
          (el: HTMLElement) =>
            el.offsetHeight - (el.firstElementChild?.clientHeight ?? 0),
        );
      expect(way / 4).toBeGreaterThanOrEqual(240);
      expect(way / 4).toBeLessThanOrEqual(340);
      for (const [index, name] of [
        "Front end",
        "Back end",
        "Voice",
        "Websites",
      ].entries()) {
        for (const share of [index / 4 + 0.01, (index + 1) / 4 - 0.01]) {
          await scrollThrough(page, "stack", share);
          await expect(current(page, "stack")).toHaveText(name);
        }
      }
    });
  });
}

test("three notches of the wheel show the next group, a fast scroll passes", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "A phone has no wheel");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await scrollThrough(page, "stack", 0.125);
  await page.mouse.move(700, 500);
  for (const name of ["Back end", "Voice", "Websites"]) {
    for (let notch = 0; notch < 3; notch += 1) {
      await page.mouse.wheel(0, 100);
      await page.waitForTimeout(60);
    }
    await expect(current(page, "stack")).toHaveText(name);
    await page.waitForTimeout(900);
  }
  await scrollThrough(page, "stack", 0);
  await page.mouse.wheel(0, 2_500);
  await expect
    .poll(() =>
      page
        .locator("section#stack")
        .evaluate((el) => el.getBoundingClientRect().bottom),
    )
    .toBeLessThan(900);
});
