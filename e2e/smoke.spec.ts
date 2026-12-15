import { expect, test } from "@playwright/test";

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
    "Asif Zulfiqar builds software that listens, thinks and speaks.",
  );

  const header = page.getByRole("banner");
  await expect(header.getByRole("link", { name: "Work" })).toBeVisible();
  await expect(
    header.getByRole("link", { name: "AZ, Asif Zulfiqar, home" }),
  ).toBeVisible();
  await expect(
    header.getByRole("button", { name: "Dark theme" }),
  ).toBeVisible();
  await expect(header.getByRole("link", { name: "Let's talk" })).toBeVisible();

  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});
