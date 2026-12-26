import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { caseStudies } from "../src/content/caseStudies";
import { site } from "../src/content/site";
import { hideKeyWalls } from "./keyWalls";

// The case studies do not use the keyboard, so 3D is off (ADR-024).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const CASES = [
  {
    slug: "legacy-trivia",
    path: "/work/legacy-trivia",
    name: "Legacy Trivia",
    description: /^A trivia game people play in the browser\./,
    next: { name: "Next case study Arnio", path: "/work/arnio" },
    headings: [
      "H1 Legacy Trivia",
      "H2 The problem",
      "H2 How one answer travels",
      "H3 Deals a question",
      "H3 Shows it",
      "H3 Answers",
      "H3 Checks it",
      "H3 Moves the score",
      "H2 What I decided, and why",
      "H3 Each round is dealt fresh",
      "H3 The clock lives on the server",
      "H3 A stolen login stops working",
      "H3 Sign-up that does not leak",
      "H3 One clear bridge to the game",
      "H2 What was delivered",
    ],
    pictures: 3,
  },
  {
    slug: "arnio",
    path: "/work/arnio",
    name: "Arnio",
    description: /^A messaging platform for businesses:/,
    next: {
      name: "Next case study Legacy Trivia",
      slug: "legacy-trivia",
      path: "/work/legacy-trivia",
    },
    headings: [
      "H1 Arnio",
      "H2 The problem",
      "H2 What I decided, and why",
      "H3 Messages arrive without a refresh",
      "H3 Server data and screen state are kept apart",
      "H3 Campaigns are built in steps",
      "H3 Numbers can leave the app",
      "H3 One app, different roles",
      "H2 What was delivered",
    ],
    pictures: 4,
  },
] as const;
const TRIVIA = CASES[0].path;
const WIDTHS = [1440, 1024, 820, 390, 320];

/** The page on screen. The homepage can still be in the document, hidden (ADR-005). */
const main = (page: Page) => page.locator("main:visible");
const steps = (page: Page) =>
  main(page).getByRole("list").locator("[data-lit]");
const play = (page: Page) =>
  main(page).getByRole("button", { name: "Play one answer" });
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

async function expectAt(page: Page, id: string, top: number) {
  const place = () =>
    page
      .locator(`#${id}:visible`)
      .evaluate((el) => el.getBoundingClientRect().top);
  await expect.poll(place).toBeCloseTo(top, -0.5);
  // And it stays there.
  await page.waitForTimeout(500);
  expect(await place()).toBeCloseTo(top, -0.5);
}

/** Leaves the page in the middle of a glide. */
async function clickWhileGliding(page: Page, selector: string) {
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  const start = await scrollY(page);
  await page.mouse.move(300, 300);
  await page.mouse.wheel(0, 900);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(start);
  await page
    .locator(selector)
    .first()
    .evaluate((el: HTMLElement) => el.click());
}

for (const study of CASES) {
  test.describe(study.name, () => {
    test("is complete: headings, pictures, links", async ({ page }) => {
      expect((await page.goto(study.path))?.status()).toBe(200);
      expect(
        await page
          .locator("main :is(h1, h2, h3, h4, h5, h6)")
          .evaluateAll((all) =>
            all.map((el) => `${el.tagName} ${el.textContent}`),
          ),
      ).toEqual(study.headings);
      await expect(page.locator("h1")).toHaveCount(1);

      const pictures = main(page).getByRole("img");
      await expect(pictures).toHaveCount(study.pictures);
      for (const [index, picture] of (await pictures.all()).entries()) {
        if (index === 0) {
          await expect(picture).not.toHaveAttribute("loading", "lazy");
        } else await expect(picture).toHaveAttribute("loading", "lazy");
        await picture.scrollIntoViewIfNeeded();
        await expect
          .poll(() =>
            picture.evaluate((el: HTMLImageElement) => el.naturalWidth),
          )
          .toBeGreaterThan(0);
      }
      await expect(
        page.locator('head link[rel="preload"][as="image"]'),
      ).toHaveCount(1);

      for (const [name, href] of [
        ["Back to all work", "/#work"],
        ["Start a project like this", "/#contact"],
        [study.next.name, study.next.path],
      ] as const) {
        const link = main(page).getByRole("link", { name, exact: true });
        await expect(link).toHaveAttribute("href", href);
        expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      }
    });

    test("metadata and share image", async ({ page, request }) => {
      await page.goto(study.path);
      const url = `${site.url}${study.path}`;
      const { searchTitle, sharePicture } = caseStudies[study.slug];
      const title = `${searchTitle} | ${site.name}`;
      const meta = async (selector: string) =>
        (await page
          .locator(`head meta[${selector}]`)
          .first()
          .getAttribute("content")) ?? "";
      await expect(page).toHaveTitle(title);
      expect(title.length).toBeLessThanOrEqual(65);
      expect(await meta('name="description"')).toMatch(study.description);
      await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
        "href",
        url,
      );
      expect(await meta('property="og:title"')).toBe(title);
      expect(await meta('property="og:url"')).toBe(url);
      expect(await meta('name="twitter:title"')).toBe(title);
      const image = await meta('property="og:image"');
      expect(image).toBe(`${site.url}${sharePicture.src}`);
      expect(await meta('property="og:image:alt"')).toBe(sharePicture.alt);
      const file = await request.get(new URL(image).pathname);
      expect(file.status()).toBe(200);
      expect(file.headers()["content-type"]).toBe("image/jpeg");
    });

    for (const width of WIDTHS) {
      test(`fits at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(study.path);
        await page.evaluate(() => document.fonts.ready);
        await hideKeyWalls(page);
        const layout = await main(page).evaluate((el) => {
          const row = (selector: string) =>
            new Set(
              [...el.querySelectorAll(selector)].map(
                (item) => item.getBoundingClientRect().left,
              ),
            ).size;
          const name = el.querySelector("h1");
          const range = document.createRange();
          if (name) range.selectNodeContents(name);
          return {
            page: document.documentElement.scrollWidth - window.innerWidth,
            cut: [...el.querySelectorAll("h1, h2, h3, p, dd, li, a, button")]
              .filter((part) => part.scrollWidth > part.clientWidth + 1)
              .filter((part) => getComputedStyle(part).display !== "inline")
              .map((part) => part.textContent),
            facts: row("dl > div"),
            steps: row("ol > li"),
            fill:
              range.getBoundingClientRect().width / (name?.clientWidth ?? 1),
          };
        });
        expect(layout.page).toBeLessThanOrEqual(0);
        expect(layout.cut).toEqual([]);
        expect(layout.facts).toBe(width > 800 ? 4 : 2);
        if (study.path === TRIVIA) {
          expect(layout.steps).toBe(width > 800 ? 5 : 1);
          expect(layout.fill).toBeGreaterThan(0.97);
        }
        expect(layout.fill).toBeLessThanOrEqual(1);
      });
    }

    for (const width of [1440, 390]) {
      test(`axe: no violations at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(study.path);
        await page.waitForLoadState("networkidle");
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations).toEqual([]);
      });
    }

    test("complete with JavaScript off", async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(study.path);
      await expect(page.locator("h1")).toBeVisible();
      for (const text of study.headings) {
        await expect(
          page.getByRole("heading", { name: text.slice(3), exact: true }),
        ).toBeVisible();
      }
      await expect(play(page)).toHaveCount(0);
      await context.close();
    });
  });
}

test("any other address is a 404, on the first visit too", async ({
  request,
}, info) => {
  // An address nobody asked for before: its first answer is the one that can go wrong.
  const fresh = `/work/nope-${info.project.name}-${info.workerIndex}-${Date.now()}`;
  const paths = [fresh, fresh, "/work"];
  // Not on Windows: its disk ignores case, so Next would save this 404 over the
  // cached page of the real address, until the next build.
  if (process.platform !== "win32") paths.push("/work/Arnio");
  for (const path of paths) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("the keyboard engine does not load here", async ({ page }) => {
  const bodies: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      bodies.push(response.text().catch(() => ""));
    }
  });
  await page.goto(TRIVIA);
  await page.waitForLoadState("networkidle");
  // Past the moment the homepage would start it.
  await page.waitForTimeout(2_500);
  const scripts = await Promise.all(bodies);
  expect(scripts.length).toBeGreaterThan(0);
  expect(scripts.some((code) => code.includes("WebGLRenderer"))).toBe(false);
  await expect(page.locator("canvas")).toHaveCount(0);
});

test.describe("play one answer", () => {
  /** Records every change: which step is lit, and how far steps have moved. */
  async function record(page: Page) {
    await main(page)
      .locator("ol")
      .evaluate((list) => {
        const log: { lit: number; at: number }[] = [];
        Object.assign(window, { log });
        new MutationObserver(() => {
          const lit = [...list.children].findIndex((el) =>
            el.hasAttribute("data-lit"),
          );
          log.push({ lit, at: performance.now() });
        }).observe(list, { attributeFilter: ["data-lit"], subtree: true });
      });
  }
  const log = (page: Page) =>
    page.evaluate(
      () =>
        (window as Window & { log?: { lit: number; at: number }[] }).log ?? [],
    );

  test("lights five steps once, by keyboard", async ({ page }) => {
    await page.goto(TRIVIA);
    await page.waitForLoadState("networkidle");
    await record(page);
    await play(page).focus();
    await page.keyboard.press("Enter");
    await expect
      .poll(async () => (await log(page)).map((entry) => entry.lit), {
        timeout: 8_000,
      })
      .toEqual([0, 1, 2, 3, 4, -1]);
    const times = (await log(page)).map((entry) => entry.at);
    const total = (times.at(-1) ?? 0) - (times[0] ?? 0);
    expect(total).toBeGreaterThan(4_300);
    expect(total).toBeLessThan(6_000);
    await expect(play(page)).toBeFocused();
    await expect(main(page).locator("[aria-live], [role=status]")).toHaveCount(
      0,
    );
  });

  test("a second press starts again from the first step", async ({ page }) => {
    await page.goto(TRIVIA);
    await page.waitForLoadState("networkidle");
    const items = main(page).locator("ol > li");
    await play(page).click();
    await expect(items.nth(2)).toHaveAttribute("data-lit", "true");
    await play(page).click();
    await expect(items.nth(0)).toHaveAttribute("data-lit", "true");
    await expect(steps(page)).toHaveCount(1);
    await expect(items.nth(1)).toHaveAttribute("data-lit", "true");
    await expect(steps(page)).toHaveCount(0, { timeout: 6_000 });
  });

  for (const motion of ["no-preference", "reduce"] as const) {
    test(`a lit step ${motion === "reduce" ? "does not move" : "goes down"} (motion: ${motion})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: motion });
      await page.goto(TRIVIA);
      await page.waitForLoadState("networkidle");
      const first = main(page).locator("ol > li").first();
      const state = () =>
        first.evaluate((el) => ({
          ground: getComputedStyle(el).backgroundColor,
          move: getComputedStyle(el).translate,
        }));
      const before = await state();
      await play(page).click();
      await expect
        .poll(async () => (await state()).ground)
        .toBe("rgb(90, 7, 224)");
      expect((await state()).move === before.move).toBe(motion === "reduce");
    });
  }
});

test.describe("moving between pages", () => {
  test("skip link, header and next link", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page
      .getByRole("link", { name: "See Legacy Trivia" })
      .evaluate((el: HTMLElement) => el.click());
    await expect(page).toHaveURL(TRIVIA);
    await expect(main(page).locator("h1")).toHaveText("Legacy Trivia");
    // The hidden homepage has a #top too. The visible one must win.
    await page.getByRole("link", { name: "Skip to content" }).focus();
    await page.keyboard.press("Enter");
    await expect(main(page)).toBeFocused();

    await main(page).getByRole("link", { name: "Next case study" }).click();
    await expect(page).toHaveURL("/work/arnio");
    await expect(main(page).locator("h1")).toHaveText("Arnio");
    await expect.poll(() => scrollY(page)).toBe(0);
    await page.getByRole("link", { name: "Skip to content" }).focus();
    await page.keyboard.press("Enter");
    await expect(main(page)).toBeFocused();
    await expect(main(page).locator("h1")).toHaveText("Arnio");
  });

  for (const motion of ["no-preference", "reduce"] as const) {
    test(`links land on their homepage section (motion: ${motion})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: motion });
      for (const [name, id] of [
        ["Back to all work", "work"],
        ["Start a project like this", "contact"],
      ] as const) {
        // Opened directly, then with a homepage that was visited before.
        await page.goto(TRIVIA);
        await page.waitForLoadState("networkidle");
        await main(page).getByRole("link", { name }).click();
        await expect(page).toHaveURL(`/#${id}`);
        await expectAt(page, id, 72);
        await page.goBack();
        await expect(page).toHaveURL(TRIVIA);
        await main(page).getByRole("link", { name }).click();
        await expect(page).toHaveURL(`/#${id}`);
        await expectAt(page, id, 72);
      }
    });
  }

  test("a header link goes back to its section", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(TRIVIA);
    await page.waitForLoadState("networkidle");
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Services" })
      .click();
    await expect(page).toHaveURL("/#services");
    // Pinned, the stage starts at the very top.
    await expectAt(page, "services", 0);
  });

  test("a glide ends with the page it began on", async ({ page, isMobile }) => {
    test.skip(isMobile, "The wheel is a desktop concern");
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await clickWhileGliding(page, `a[href="${TRIVIA}"]`);
    await expect(page).toHaveURL(TRIVIA);
    await expect.poll(() => scrollY(page)).toBe(0);
    await page.waitForTimeout(800);
    expect(await scrollY(page)).toBe(0);

    // Into a section much further down than this page is long.
    await clickWhileGliding(page, 'main:visible a[href="/#contact"]');
    await expect(page).toHaveURL("/#contact");
    await expectAt(page, "contact", 72);
  });

  test("Back in the middle of a glide returns to the same place", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "The wheel is a desktop concern");
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const link = page.locator("#work-arnio").getByRole("link");
    await link.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const before = await scrollY(page);
    await link.click();
    await expect(page).toHaveURL("/work/arnio");
    await page.mouse.move(300, 300);
    await page.mouse.wheel(0, 900);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(0);
    await page.goBack();
    await expect(page).toHaveURL("/");
    await page.waitForTimeout(1_000);
    expect(Math.abs((await scrollY(page)) - before)).toBeLessThanOrEqual(2);
  });
});

for (const width of [1440, 390]) {
  test(`largest paint is the name or the hero picture at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => {
      const seen = { lcp: "", at: 0, shift: 0 };
      Object.assign(window, { seen });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const { element } = entry as PerformanceEntry & { element?: Element };
          seen.lcp = element?.tagName ?? "";
          seen.at = entry.startTime;
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          seen.shift += (entry as PerformanceEntry & { value: number }).value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    for (const { path } of CASES) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const seen = await page.evaluate(
        () =>
          (
            window as Window & {
              seen?: { lcp: string; at: number; shift: number };
            }
          ).seen,
      );
      expect(["H1", "IMG"], path).toContain(seen?.lcp);
      expect(seen?.at).toBeLessThan(2_500);
      expect(seen?.shift).toBeLessThan(0.05);
    }
  });
}
