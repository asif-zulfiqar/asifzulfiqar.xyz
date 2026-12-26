import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { caseSlugs, casePath } from "../src/content/caseStudies";
import { notFound } from "../src/content/notFound";
import { site } from "../src/content/site";

test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const PATHS = ["/", ...caseSlugs.map(casePath)];

test("robots.txt, sitemap.xml and favicon.ico", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain(`Sitemap: ${site.url}/sitemap.xml`);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const pages = [...(await sitemap.text()).matchAll(/<loc>([^<]*)<\/loc>/g)];
  expect(pages.map(([, url]) => url)).toEqual(
    PATHS.map((path) => (path === "/" ? site.url : `${site.url}${path}`)),
  );
  expect((await request.get("/favicon.ico")).status()).toBe(200);
});

for (const path of PATHS) {
  test(`${path}: one title, h1, canonical and JSON-LD script`, async ({
    page,
  }) => {
    await page.goto(path);
    await expect(page.locator("head title")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    const scripts = page.locator('script[type="application/ld+json"]');
    await expect(scripts).toHaveCount(1);
    const data: unknown = JSON.parse((await scripts.textContent()) ?? "");
    expect(data).toHaveProperty("@graph");
  });
}

test("an address that does not exist: own page, noindex, a way home", async ({
  page,
}) => {
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const answer = await page.goto(`/nope-${width}`);
    expect(answer?.status()).toBe(404);
    await expect(page.locator("head title")).toHaveCount(1);
    await expect(page).toHaveTitle(`${notFound.title} | ${site.name}`);
    await expect(page.locator("h1")).toHaveText(notFound.heading);
    const robots = await page
      .locator('meta[name="robots"]')
      .evaluateAll((list) => list.map((el) => el.getAttribute("content")));
    expect(robots).toEqual(["noindex"]);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
  }
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
  await page.getByRole("link", { name: notFound.key.label }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("section#services")).toBeVisible();
});
