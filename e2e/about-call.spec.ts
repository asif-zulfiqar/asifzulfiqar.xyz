import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const STATEMENT =
  "I'm a self-taught full-stack developer. I build web apps in Next.js and Node, and voice agents that hold a conversation. So far that is 25+ MERN projects and 75+ WordPress sites.";
const CAPTION =
  "Sample call with invented dialogue. It shows how a voice agent turns speech into text, decides what to say, then speaks.";
const STEPS = ["Speech to text", "Language model", "Text to speech"];
const LINES = [
  "Hi, I need to move my appointment to Thursday.",
  "Checking Thursday for you.",
  "I have 10:30 or 2:15. Which works better?",
];
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const words = (page: Page) => page.locator("#about [data-fill-word]");
const call = (page: Page) => page.locator("#call");

const opacities = (page: Page, selector: string) =>
  page.$$eval(selector, (els) =>
    els.map((el) => Number(getComputedStyle(el).opacity)),
  );

const lastWordOpacity = (page: Page) =>
  words(page)
    .last()
    .evaluate((el) => Number(getComputedStyle(el).opacity));

/** Jumps the window (and Lenis, which follows native scroll) to y. */
async function scrollToY(page: Page, y: number) {
  await page.evaluate(
    (top) => window.scrollTo({ top, behavior: "instant" }),
    y,
  );
}

/** Scrolls to a fraction of the call section's pinned scroll range. */
async function scrollCallTo(page: Page, progress: number) {
  const y = await call(page).evaluate((el, p) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    return top + (el.getBoundingClientRect().height - window.innerHeight) * p;
  }, progress);
  await scrollToY(page, y);
}

const isWide = (page: Page) => (page.viewportSize()?.width ?? 0) >= 900;

test.describe("about and call content", () => {
  test("complete without JavaScript, in page order", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("#about h2")).toHaveText(STATEMENT);
    await expect(
      page.getByRole("heading", { level: 2, name: "A call, step by step" }),
    ).toBeVisible();
    for (const label of [...STEPS, ...LINES, CAPTION]) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }
    const order = await page.$$eval("main > section", (els) =>
      els.map((el) => el.id || el.getAttribute("aria-labelledby")),
    );
    expect(order.slice(1)).toEqual(["about", "call"]);
    expect(new Set(await opacities(page, "#about [data-fill-word]"))).toEqual(
      new Set([1]),
    );
    await context.close();
  });

  test("statement words read as one heading", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 2, name: STATEMENT }),
    ).toBeAttached();
  });
});

test.describe("reduced motion", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("every word and call line is at full ink, nothing pins", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    for (const y of [0, 900, 2000]) {
      await scrollToY(page, y);
      await page.waitForTimeout(150);
      expect(new Set(await opacities(page, "#about [data-fill-word]"))).toEqual(
        new Set([1]),
      );
      expect(new Set(await opacities(page, "#call li[data-step]"))).toEqual(
        new Set([1]),
      );
    }
    await expect(call(page)).not.toHaveAttribute("data-active-step", /.*/);
    const ratio = await call(page).evaluate(
      (el) => el.getBoundingClientRect().height / window.innerHeight,
    );
    expect(ratio).toBeLessThan(2);
  });
});

test.describe("with motion", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
  });

  test("scrolling fills the statement to the last word", async ({ page }) => {
    await page.goto("/");
    // Below the fold the words wait, dimmed, for the scroll fill.
    await expect.poll(() => lastWordOpacity(page)).toBeLessThan(0.7);
    const end = await page
      .locator("#about h2")
      .evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
    await scrollToY(page, end);
    await expect.poll(() => lastWordOpacity(page), { timeout: 5000 }).toBe(1);
  });

  test("call steps follow the scroll position", async ({ page }) => {
    test.skip(!isWide(page), "The pinned story is for 900px and wider.");
    await page.goto("/");
    await expect(call(page)).toHaveAttribute("data-active-step", "0");
    const ratio = await call(page).evaluate(
      (el) => el.getBoundingClientRect().height / window.innerHeight,
    );
    expect(ratio).toBeCloseTo(2.6, 1);

    const accent = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "var(--accent)";
      document.body.append(probe);
      const colour = getComputedStyle(probe).color;
      probe.remove();
      return colour;
    });

    for (const [progress, step] of [
      [0.1, 0],
      [0.4, 1],
      [0.8, 2],
      [0.1, 0],
    ] as const) {
      await scrollCallTo(page, progress);
      await expect(call(page)).toHaveAttribute(
        "data-active-step",
        String(step),
      );
      const chip = call(page).locator(`ol li[data-step="${step}"]`).first();
      await expect(chip).toHaveCSS("background-color", accent);
      await expect(chip).toHaveCSS("opacity", "1");
      // The panel stays in view while the section scrolls past.
      await expect(page.getByText(LINES[0] ?? "")).toBeInViewport();
    }
  });

  test("narrow screens keep the call at natural height", async ({ page }) => {
    test.skip(isWide(page), "Narrow screens only.");
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await scrollCallTo(page, 0.5);
    await page.waitForTimeout(300);
    await expect(call(page)).not.toHaveAttribute("data-active-step", /.*/);
    expect(new Set(await opacities(page, "#call li[data-step]"))).toEqual(
      new Set([1]),
    );
  });

  test("header About link scrolls to the about section", async ({ page }) => {
    test.skip(!isWide(page), "About sits in the header on wide screens.");
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await page.getByRole("link", { name: "About", exact: true }).click();
    await expect(page).toHaveURL(/#about$/);
    await expect
      .poll(
        () =>
          page
            .locator("#about")
            .evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
        { timeout: 5000 },
      )
      .toBeLessThan(100);
  });
});

test.describe("accessibility while the call is pinned", () => {
  for (const scheme of ["light", "dark"] as const) {
    test(`axe: no violations mid-story in the ${scheme} theme`, async ({
      page,
    }) => {
      test.skip(!isWide(page), "The pinned story is for 900px and wider.");
      test.slow();
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      await expect(call(page)).toHaveAttribute("data-active-step", "0");
      await scrollCallTo(page, 0.4);
      await expect(call(page)).toHaveAttribute("data-active-step", "1");
      await page.waitForTimeout(500);
      const results = await new AxeBuilder({ page })
        .include("#about")
        .include("#call")
        .withTags(WCAG_TAGS)
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
});

test.describe("header over the call band", () => {
  for (const scheme of ["light", "dark"] as const) {
    test(`clock and mark keep their backdrop in the ${scheme} theme`, async ({
      page,
    }) => {
      test.skip(!isWide(page), "The clock shows on wide screens only.");
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      await scrollCallTo(page, 0.4);
      const alphas = await page.evaluate(() => {
        const alpha = (el: Element | null) => {
          const bg = el ? getComputedStyle(el).backgroundColor : "";
          const slash = /\/\s*([\d.]+)\s*\)$/.exec(bg);
          const rgba = /^rgba\(.*,\s*([\d.]+)\)$/.exec(bg);
          const value = slash?.[1] ?? rgba?.[1];
          return bg === "" || bg === "transparent" ? 0 : Number(value ?? 1);
        };
        return {
          clock: alpha(
            document.querySelector("header time")?.parentElement ?? null,
          ),
          mark: alpha(document.querySelector('header a[href="#top"]')),
        };
      });
      expect(alphas.clock).toBeGreaterThanOrEqual(0.9);
      expect(alphas.mark).toBeGreaterThanOrEqual(0.9);
      // The band really is behind the header here.
      const behind = await page.evaluate(() =>
        document
          .elementsFromPoint(window.innerWidth / 2, 30)
          .some((el) => el.id === "call"),
      );
      expect(behind).toBe(true);
    });
  }
});
