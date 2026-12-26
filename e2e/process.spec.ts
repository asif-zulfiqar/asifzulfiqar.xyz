import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The section covers the keyboard, so 3D is off (ADR-024).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const STEPS = [
  ["Talk", /^You send a short note/, /^You get: straight answers/],
  ["Scope", /^I write down what will be built/, /^You get: a plan/],
  ["Build", /^I work in small pieces/, /^You get: something to click/],
  ["Launch", /^I put it on your domain/, /^You get: the code, the logins/],
] as const;

const section = (page: Page) => page.locator("section#process");

test("four steps, complete with JavaScript off", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(
    section(page).getByRole("heading", { level: 2, name: "How it goes" }),
  ).toBeVisible();
  const steps = section(page).getByRole("listitem");
  await expect(steps).toHaveCount(STEPS.length);
  for (const [index, [name, text, result]] of STEPS.entries()) {
    const step = steps.nth(index);
    await expect(step.getByRole("heading", { level: 3 })).toHaveText(name);
    await expect(step.getByText(text)).toBeVisible();
    await expect(step.getByText(result)).toBeVisible();
  }
  await context.close();
});

test("sits between the stack and About", async ({ page }) => {
  await page.goto("/");
  const ids = await page
    .locator("main > section")
    .evaluateAll((all) => all.map((el) => el.id));
  expect(ids.slice(ids.indexOf("stack"))).toEqual([
    "stack",
    "process",
    "about",
    "faq",
    "contact",
  ]);
});

test("axe: no violations", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page })
    .include("section#process")
    .analyze();
  expect(results.violations).toEqual([]);
});
