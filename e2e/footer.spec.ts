import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { site } from "../src/content/site";
import { hideKeyWalls } from "./keyWalls";

test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const PATHS = ["/", "/work/arnio"];
const footer = (page: Page) => page.getByRole("contentinfo");
const toTopKey = (page: Page) =>
  page.locator("footer").locator(`[aria-label="${site.backToTop.label}"]`);
const toEnd = (page: Page) =>
  page.evaluate(() =>
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    }),
  );

for (const path of PATHS) {
  for (const width of [1440, 820, 390, 320]) {
    test(`${path} at ${width}px: links, targets, clock, overflow`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const links = footer(page).locator("li a");
      await expect(links).toHaveText([
        site.emailLabel,
        ...site.profiles.map(({ label }) => `${label} ${site.newTabHint}`),
      ]);
      const heights = await links.evaluateAll((list) =>
        list.map((el) => el.getBoundingClientRect().height),
      );
      for (const height of heights) expect(height).toBeGreaterThanOrEqual(44);
      await hideKeyWalls(page);
      expect(
        await links.evaluateAll((list) =>
          list.every((el) => el.scrollWidth <= el.clientWidth),
        ),
      ).toBe(true);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    });
  }

  test(`${path}: "Back to top" comes with the footer and covers nothing`, async ({
    page,
  }) => {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(path);
      await expect(toTopKey(page)).toBeHidden();
      await toEnd(page);
      await expect(toTopKey(page)).toBeInViewport({ ratio: 1 });
      const covered = await toTopKey(page).evaluate((el) => {
        const key = el.getBoundingClientRect();
        return [
          ...document.querySelectorAll(
            "main a, main button, main input, main textarea, main p, main form",
          ),
        ]
          .filter((part) => part.checkVisibility())
          .filter((part) => {
            const box = part.getBoundingClientRect();
            return (
              box.width > 0 &&
              box.left < key.right &&
              box.right > key.left &&
              box.top < key.bottom &&
              box.bottom > key.top
            );
          })
          .map((part) => part.outerHTML.slice(0, 80));
      });
      expect(covered).toEqual([]);
    }
    await toTopKey(page).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator("main#top:visible")).toBeFocused();
    await expect(toTopKey(page)).toBeHidden();
  });
}

test("without JavaScript every key is there", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(toTopKey(page)).toBeVisible();
  await expect(footer(page).locator("li a")).toHaveCount(4);
  await context.close();
});

test("axe: no violations", async ({ page }) => {
  await page.goto("/");
  await toEnd(page);
  await expect(toTopKey(page)).toBeInViewport({ ratio: 1 });
  const { violations } = await new AxeBuilder({ page })
    .include("footer")
    .analyze();
  expect(violations).toEqual([]);
});
