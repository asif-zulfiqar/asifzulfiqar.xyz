import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { projectCounts } from "../src/content/about";

// The section covers the keyboard, so 3D is off (ADR-024).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const PATH = [
  "HTML, CSS, JS",
  "WordPress",
  "React and Next.js",
  "Node and databases",
  "Voice agents",
];

const section = (page: Page) => page.locator("section#about");
test("complete with JavaScript off", async ({ browser }) => {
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
  for (const text of [
    ...projectCounts.flatMap(({ count, label }) => [count, label]),
    ...PATH,
  ]) {
    await expect(section(page).getByText(text, { exact: true })).toBeVisible();
  }
  await expect(
    section(page).getByRole("img", { name: "Portrait of Asif Zulfiqar" }),
  ).toBeVisible();
  await context.close();
});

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
