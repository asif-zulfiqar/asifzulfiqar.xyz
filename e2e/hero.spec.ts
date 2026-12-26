import { expect, test, type Page } from "@playwright/test";

// These tests are about the page, not the 3D. Drawing it without a GPU makes
// every one of them slow, and without WebGL the poster has to work anyway.
// keyboard.spec.ts runs with the real keyboard.
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const WORDS = ["web apps", "dashboards", "voice agents", "websites"];
const NIGHT = "rgb(18, 19, 21)";

const canvas = (page: Page) => page.locator("main canvas");
const poster = (page: Page) => page.getByTestId("keyboard-poster");
const word = (page: Page) => page.locator("main [aria-hidden] span.block");
const pause = (page: Page) =>
  page.getByRole("button", { name: "Pause the changing word" });

test.describe("rotating word", () => {
  test("changes, pauses and plays again", async ({ page }) => {
    await page.goto("/");
    await expect(word(page)).toHaveText("web apps");
    await expect(word(page)).toHaveText("dashboards", { timeout: 15_000 });

    await pause(page).focus();
    await page.keyboard.press("Enter");
    const play = page.getByRole("button", { name: "Play the changing word" });
    await expect(play).toBeFocused();
    const held = await word(page).textContent();
    await page.waitForTimeout(4_000);
    await expect(word(page)).toHaveText(held ?? "");

    await page.keyboard.press("Space");
    await expect(word(page)).not.toHaveText(held ?? "", { timeout: 15_000 });
  });

  test("the longest word fits, and a change shifts nothing", async ({
    page,
  }) => {
    await page.goto("/");
    await pause(page).click();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 390, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const sizes = await word(page).evaluate((el, words) => {
        const original = el.textContent;
        const row = el.closest("section")?.clientWidth ?? 0;
        const result = words.map((text) => {
          el.textContent = text;
          const range = document.createRange();
          range.selectNodeContents(el);
          return {
            right: range.getBoundingClientRect().right,
            height: el.getBoundingClientRect().height,
          };
        });
        el.textContent = original;
        return { row, result };
      }, WORDS);
      for (const { right, height } of sizes.result) {
        expect(right).toBeLessThanOrEqual(sizes.row);
        expect(height).toBe(sizes.result[0]?.height);
      }
    }
  });
});

test.describe("layout", () => {
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
    [390, 844],
    [390, 664],
    [320, 640],
  ] as const) {
    test(`nothing overlaps at ${width} x ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await expect(pause(page)).toBeVisible();
      const boxes = await page.evaluate(() => {
        const hero = document.querySelector("[data-keyboard=hero]");
        const parts = [
          document.querySelector("nav"),
          ...(hero?.querySelectorAll("p, button, a:not([class*=sr-only])") ??
            []),
        ];
        return parts
          .map((el) => el?.getBoundingClientRect().toJSON() as DOMRect)
          .filter((box) => box.width > 0);
      });
      expect(boxes.length).toBeGreaterThanOrEqual(6);
      boxes.forEach((a, i) =>
        boxes.slice(i + 1).forEach((b) => {
          const apart =
            a.right <= b.left ||
            b.right <= a.left ||
            a.bottom <= b.top ||
            b.bottom <= a.top;
          expect(apart, JSON.stringify([a, b])).toBe(true);
        }),
      );
      for (const box of boxes) expect(box.bottom).toBeLessThanOrEqual(height);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    });
  }
});

test.describe("without the keyboard", () => {
  test("no JavaScript: all the copy, both links and the poster", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(word(page)).toHaveText("web apps");
    const main = page.getByRole("main");
    await expect(main.getByText(/^Front end, back end/)).toBeVisible();
    await expect(
      main.getByRole("link", { name: "Start a project" }),
    ).toHaveAttribute("href", "#contact");
    await expect(
      main.getByRole("link", { name: "See the work" }),
    ).toHaveAttribute("href", "#work");
    await expect(main.getByRole("button")).toHaveCount(0);
    await expect(poster(page)).toBeVisible();
    await expect(canvas(page)).toHaveCount(0);
    await context.close();
  });

  test("no WebGL: poster in the hero, night on the stack", async ({ page }) => {
    await page.goto("/");
    await expect(poster(page)).toBeVisible({ timeout: 15_000 });
    await expect(canvas(page)).toHaveCount(0);
    await expect(page.locator("section#stack")).toHaveCSS(
      "background-color",
      NIGHT,
    );
    // The word does not depend on the keyboard.
    await expect(word(page)).toHaveText("dashboards", { timeout: 15_000 });
  });
});

test.describe("keyboard only", () => {
  test.skip(
    ({ isMobile }) => isMobile,
    "Keyboard navigation is a desktop concern",
  );

  test("Let's talk works from the keyboard alone", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("main").getByText("See the work").focus();
    await page.keyboard.press("Tab");
    const link = page.getByRole("link", { name: "Let's talk" });
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport({ ratio: 1 });
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.locator("section#contact")).toBeInViewport();
  });

  test("the hero buttons work with Enter", async ({ page }) => {
    await page.goto("/");
    const main = page.getByRole("main");
    for (const [name, id] of [
      ["Start a project", "contact"],
      ["See the work", "work"],
    ] as const) {
      await main.getByRole("link", { name }).focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`section#${id}`)).toBeInViewport();
    }
  });
});
