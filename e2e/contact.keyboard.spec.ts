import { expect, test, type Page } from "@playwright/test";
import { slowFrames } from "./slowFrames";

// Runs in the `webgl` project: the real keyboard, 640 x 400, five frames a second.
const WEBGL = { timeout: 45_000 };

const host = (page: Page) => page.locator("main > [data-status]");
const form = (page: Page) => page.getByRole("form", { name: "Project brief" });

test.beforeEach(async ({ page }) => {
  test.setTimeout(180_000);
  await slowFrames(page);
  await page.addInitScript(() => {
    const counters = { draws: 0 };
    Object.assign(window, { counters });
    const { drawElements } = WebGL2RenderingContext.prototype;
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      counters.draws += 1;
      drawElements.apply(this, args);
    };
  });
  await page.goto("/");
  await expect(host(page)).toHaveAttribute("data-status", "live", WEBGL);
  // The key's room at the top of the window.
  await page
    .locator("[data-contact-room]")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
});

const draws = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { counters: { draws: number } }).counters.draws,
  );

/** Waits for a full second in which nothing was drawn. */
async function atRest(page: Page) {
  await expect(async () => {
    const before = await draws(page);
    await page.waitForTimeout(1_000);
    expect(await draws(page)).toBe(before);
  }).toPass({ timeout: 60_000 });
}

test("typing in the form presses the key", async ({ page }) => {
  const name = form(page).getByLabel("Your name");
  await name.evaluate((el: HTMLElement) => el.focus({ preventScroll: true }));
  await atRest(page);
  const before = await draws(page);
  await page.keyboard.type("A");
  await expect.poll(() => draws(page), WEBGL).toBeGreaterThan(before);
  await atRest(page);
  // A choice presses it too.
  const again = await draws(page);
  await form(page)
    .getByRole("radio", { name: "Dashboard" })
    .evaluate((el: HTMLElement) => el.click());
  await expect.poll(() => draws(page), WEBGL).toBeGreaterThan(again);
});

test("a click on the key goes to the first question", async ({ page }) => {
  const room = await page.locator("[data-contact-room]").boundingBox();
  if (room === null) throw new Error("No room");
  // The key is centred in its room (contactPose).
  const at = { x: room.x + room.width / 2, y: room.y + room.height / 2 };
  await page.mouse.move(at.x, at.y);
  await atRest(page);
  await page.mouse.click(at.x, at.y);
  await expect(form(page).getByRole("radio", { name: "Web app" })).toBeFocused(
    WEBGL,
  );
});

test("stops drawing when the stage is out of view, starts again on return", async ({
  page,
}) => {
  await atRest(page);
  await page.evaluate(() =>
    document.getElementById("faq")?.scrollIntoView({ behavior: "instant" }),
  );
  await page.waitForTimeout(500);
  const covered = await draws(page);
  await page.mouse.move(100, 100);
  await page.waitForTimeout(1_000);
  expect(await draws(page)).toBe(covered);
  await page
    .locator("[data-contact-room]")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect.poll(() => draws(page), WEBGL).toBeGreaterThan(covered);
});
