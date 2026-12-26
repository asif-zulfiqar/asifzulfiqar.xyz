import { expect, test } from "@playwright/test";
import { site } from "../src/content/site";
import { slowFrames } from "./slowFrames";

test.beforeEach(async ({ page }) => {
  test.slow();
  await slowFrames(page);
});

const TITLE = "Asif Zulfiqar, full-stack developer";
const DESCRIPTION =
  "I design and build web apps, dashboards, websites and voice agents. Full-stack developer in Lahore, working with clients anywhere.";

test("home page loads with the shell, one h1 and no console errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("main#top")).toHaveCount(1);
  const headings = page.locator("h1");
  await expect(headings).toHaveCount(1);
  await expect(headings).toHaveText(
    "Asif Zulfiqar, full-stack developer. I design and build web apps, dashboards, websites and voice agents.",
  );

  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link", { name: "Asif Zulfiqar" })).toBeVisible();
  await expect(
    nav.getByRole("link", { name: "Start a project" }),
  ).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();

  for (const id of ["services", "work", "stack", "about", "faq", "contact"]) {
    await expect(page.locator(`section#${id}`)).toHaveCount(1);
  }

  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});

test("metadata: title, description, Open Graph and Twitter card", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(TITLE);
  const meta = (selector: string) =>
    page.locator(`head meta[${selector}]`).first().getAttribute("content");

  expect(await meta('name="description"')).toBe(DESCRIPTION);
  expect(await meta('property="og:title"')).toBe(TITLE);
  expect(await meta('property="og:description"')).toBe(DESCRIPTION);
  expect(await meta('property="og:url"')).toBe(site.url);
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
    "href",
    site.url,
  );
  const image = (await meta('property="og:image"')) ?? "";
  expect(image.startsWith(`${site.url}/opengraph-image`)).toBe(true);
  expect(await meta('property="og:image:alt"')).toMatch(/^"Asif Zulfiqar"/);
  expect(await meta('name="twitter:card"')).toBe("summary_large_image");
  expect(await meta('name="twitter:title"')).toBe(TITLE);
  await expect(page.locator('head link[rel="icon"]')).not.toHaveCount(0);
  await expect(page.locator('head link[rel="apple-touch-icon"]')).toHaveCount(
    1,
  );
});
