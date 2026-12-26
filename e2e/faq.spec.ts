import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { hideKeyWalls } from "./keyWalls";

// The section covers the keyboard, so 3D is off (ADR-024).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const FAQ = [
  [
    "How much will it cost?",
    "You see the price before I start.",
    "Describe your project",
    "#contact",
  ],
  [
    "Will I own the code?",
    "Yes, all of it.",
    "See how a project ends",
    "#process",
  ],
  [
    "I have a design. Can you build it?",
    "Yes. Send the Figma link.",
    "See Arnio",
    "/work/arnio",
  ],
  [
    "Can you fix the site I already have?",
    "Usually, yes.",
    "Send me the link",
    "#contact",
  ],
  [
    "Can I edit the site myself?",
    "On WordPress, yes.",
    "Ask about your site",
    "#contact",
  ],
  ["Who will I be talking to?", "Me. Only me.", "Read about me", "#about"],
  [
    "What about the time difference?",
    "Your hours work for me.",
    "See my local time",
    "#local-time",
  ],
  [
    "Are you open to a job?",
    "Yes, if it is the right team.",
    "Tell me about the role",
    "#contact",
  ],
] as const;
const WIDE = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

const section = (page: Page) => page.locator("section#faq");
const buttons = (page: Page) => section(page).getByRole("button");
const links = (page: Page) => section(page).getByRole("link");

async function open(page: Page, size: { width: number; height: number }) {
  await page.setViewportSize(size);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}

/** Exactly this answer is shown, or none. */
async function expectOpen(page: Page, index: number | null) {
  for (const [i, [question, answer]] of FAQ.entries()) {
    await expect(buttons(page).filter({ hasText: question })).toHaveAttribute(
      "aria-expanded",
      String(i === index),
    );
    const text = section(page).getByText(answer, { exact: true });
    if (i === index) await expect(text).toBeVisible();
    else await expect(text).toBeHidden();
  }
  await expect(links(page)).toHaveCount(index === null ? 0 : 1);
}

for (const [name, size] of [
  ["wide", WIDE],
  ["phone", PHONE],
] as const) {
  test(`${name}: mouse, one answer at a time`, async ({ page }) => {
    await open(page, size);
    await expect(buttons(page)).toHaveText(FAQ.map(([question]) => question));
    await expectOpen(page, 0);
    await buttons(page).nth(3).click();
    await expectOpen(page, 3);
    await buttons(page).nth(7).click();
    await expectOpen(page, 7);
    await buttons(page).nth(7).click();
    await expectOpen(page, name === "wide" ? 7 : null);
  });

  test(`${name}: keyboard, and focus stays on the button`, async ({ page }) => {
    await open(page, size);
    await buttons(page).nth(1).focus();
    await page.keyboard.press("Enter");
    await expectOpen(page, 1);
    await expect(buttons(page).nth(1)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      links(page).filter({ hasText: "See how a project ends" }),
    ).toBeFocused();
    // The closed answers are not on the way to the next question.
    await page.keyboard.press("Tab");
    await expect(buttons(page).nth(2)).toBeFocused();
    await page.keyboard.press("Space");
    await expectOpen(page, 2);
    await expect(buttons(page).nth(2)).toBeFocused();
  });

  test(`${name}: aria-controls names the answer, axe finds nothing`, async ({
    page,
  }) => {
    await open(page, size);
    for (const [index, [, answer]] of FAQ.entries()) {
      const id = await buttons(page).nth(index).getAttribute("aria-controls");
      await expect(page.locator(`[id="${id}"]`)).toContainText(answer);
    }
    const violations = async () =>
      (await new AxeBuilder({ page }).include("section#faq").analyze())
        .violations;
    expect(await violations()).toEqual([]);
    // Another answer on a wide screen, none on a phone.
    await buttons(page)
      .nth(name === "wide" ? 4 : 0)
      .click();
    await page.waitForTimeout(300);
    expect(await violations()).toEqual([]);
  });
}

for (const width of [861, 1024, 1440, 1920]) {
  test(`the panel has one height at ${width}px, and every answer fits`, async ({
    page,
  }) => {
    await open(page, { width, height: 900 });
    const column = await section(page).evaluate((el) => {
      const all = [...el.querySelectorAll("h3")];
      const first = all.at(0)?.getBoundingClientRect().top ?? 0;
      return (all.at(-1)?.getBoundingClientRect().bottom ?? 0) - first;
    });
    for (const [index, [, answer]] of FAQ.entries()) {
      await buttons(page).nth(index).click();
      const panel = await section(page)
        .getByText(answer, { exact: true })
        .locator("..")
        .evaluate((el) => ({
          height: el.getBoundingClientRect().height,
          cut: el.scrollHeight > el.clientHeight,
        }));
      expect(panel.cut).toBe(false);
      // The column, which holds the walls of its last key.
      expect(panel.height).toBeCloseTo(column, 0);
    }
  });
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  for (const [width, height] of [
    [820, 1180],
    [390, 844],
    [320, 640],
  ] as const) {
    test(`the pressed question stays in place at ${width}px (motion: ${reducedMotion})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion });
      await open(page, { width, height });
      if (reducedMotion === "no-preference")
        await expect(page.locator("html")).toHaveClass(/\blenis\b/);
      // Below the open one, above it, further below, and closing.
      for (const index of [2, 1, 7, 7]) {
        const heading = section(page).getByRole("heading", { level: 3 });
        const moved = await heading.nth(index).evaluate(async (el) => {
          el.scrollIntoView({ block: "center", behavior: "instant" });
          const wait = (ms: number) =>
            new Promise((done) => setTimeout(done, ms));
          await wait(100);
          const top = () => el.getBoundingClientRect().top;
          const before = top();
          el.querySelector("button")?.click();
          const places = [top()];
          // Nothing corrects it a second time: not the browser, not Lenis.
          for (let i = 0; i < 8; i += 1) {
            await wait(50);
            places.push(top());
          }
          return Math.max(...places.map((place) => Math.abs(place - before)));
        });
        expect(moved).toBeLessThanOrEqual(1);
      }
      await expectOpen(page, null);
    });
  }
}

test("a closed answer comes back when the window becomes wide", async ({
  page,
}) => {
  await open(page, PHONE);
  await buttons(page).nth(0).click();
  await expectOpen(page, null);
  await page.setViewportSize(WIDE);
  await expectOpen(page, 0);
});

for (const [width, height] of [
  [1440, 900],
  [390, 844],
] as const) {
  test(`complete with JavaScript off at ${width}px, without buttons`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width, height },
    });
    const page = await context.newPage();
    await page.goto("/");
    await expect(buttons(page)).toHaveCount(0);
    await expect(
      section(page).getByText(
        "Straight answers about price, code and how we would work together.",
        { exact: true },
      ),
    ).toBeVisible();
    for (const [question, answer, link, href] of FAQ) {
      await expect(
        section(page).getByRole("heading", { level: 3, name: question }),
      ).toBeVisible();
      await expect(
        section(page).getByText(answer, { exact: true }),
      ).toBeVisible();
      const anchor = links(page).filter({ hasText: link });
      await expect(anchor).toBeVisible();
      await expect(anchor).toHaveAttribute("href", href);
    }
    await context.close();
  });
}

async function followLink(page: Page, index: number) {
  const [, , label, href] = FAQ[index] ?? FAQ[0];
  await buttons(page).nth(index).click();
  await links(page).filter({ hasText: label }).click();
  if (href.startsWith("/")) {
    await expect(page).toHaveURL(href);
    await expect(page.locator("h1:visible")).toHaveText("Arnio");
    return;
  }
  await expect(page).toHaveURL(`/${href}`);
  const goal = page.locator(href);
  if (href === "#local-time") {
    await expect(goal).toBeInViewport({ ratio: 1 });
    return;
  }
  // It rests under the header bar (scroll-padding-top is 72 px). The process is
  // pinned: its stage starts at the very top.
  await expect
    .poll(() => goal.evaluate((el) => el.getBoundingClientRect().top))
    .toBeCloseTo(href === "#process" ? 0 : 72, -0.5);
}

test("all links go to the right place, also after Back from Arnio", async ({
  page,
}) => {
  test.slow();
  await open(page, WIDE);
  for (const index of FAQ.keys()) {
    if (index !== 2) await followLink(page, index);
  }
  await followLink(page, 2);
  await page.goBack();
  await expect(section(page)).toBeVisible();
  await expectOpen(page, 2);
  for (const index of [1, 6, 7]) await followLink(page, index);
});

test("the header link lands on the title", async ({ page }) => {
  await open(page, WIDE);
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Questions" })
    .click();
  await expect
    .poll(() => section(page).evaluate((el) => el.getBoundingClientRect().top))
    .toBeCloseTo(72, -0.5);
  await expect(
    section(page).getByRole("heading", {
      level: 2,
      name: "Before you hire me",
    }),
  ).toBeInViewport({ ratio: 1 });
});

for (const [width, height] of [
  [1440, 900],
  [1024, 768],
  [820, 1180],
  [390, 844],
  [320, 640],
] as const) {
  test(`fits at ${width}px, with controls of 44 px and little layout shift`, async ({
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
    await page.goto("/#faq");
    await page.waitForLoadState("networkidle");
    expect(
      await page.evaluate(() => (window as Window & { shift?: number }).shift),
    ).toBeLessThan(0.05);

    await hideKeyWalls(page);
    for (const index of FAQ.keys()) {
      await buttons(page).nth(index).click();
      const layout = await section(page).evaluate((el) => ({
        page: document.documentElement.scrollWidth - window.innerWidth,
        cut: [...el.querySelectorAll("h2, h3, p, button, a")]
          .filter((part) => part.scrollWidth > part.clientWidth + 1)
          .map((part) => part.textContent),
        heights: [...el.querySelectorAll<HTMLElement>("button, a")]
          .filter((part) => part.offsetParent !== null)
          .map((part) => part.offsetHeight),
      }));
      expect(layout.page).toBeLessThanOrEqual(0);
      expect(layout.cut).toEqual([]);
      expect(Math.min(...layout.heights)).toBeGreaterThanOrEqual(44);
    }
  });
}

test("heading order: h2, then eight h3", async ({ page }) => {
  await page.goto("/");
  const levels = await section(page)
    .locator(":is(h1, h2, h3, h4, h5, h6)")
    .evaluateAll((all) => all.map((el) => el.tagName));
  expect(levels).toEqual(["H2", ...FAQ.map(() => "H3")]);
});
