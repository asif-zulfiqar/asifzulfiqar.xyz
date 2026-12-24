import { expect, test, type Page } from "@playwright/test";
import { slowFrames } from "./slowFrames";

/** Wide enough for the pinned panels, small for a machine without a GPU. */
test.use({ viewport: { width: 920, height: 660 } });

const WEBGL = { timeout: 45_000 };
const word = (page: Page) => page.locator("main [aria-hidden] span.block");
const moved = (page: Page) =>
  page
    .locator("#work-legacy-trivia img")
    .first()
    .evaluate((img) =>
      Math.abs(new DOMMatrix(getComputedStyle(img).transform).m42),
    );

async function scrollPinned(page: Page, id: string, progress: number) {
  await page.locator(`#${id}`).evaluate((panel: HTMLElement, share) => {
    const top = panel.getBoundingClientRect().top + window.scrollY;
    const length = panel.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + length * share, behavior: "instant" });
  }, progress);
}

test("homepage, case study and Back, three times: all still works (ADR-005)", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await slowFrames(page);
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  const host = page.locator("main > [data-status]");

  await page.goto("/");
  await expect(host).toHaveAttribute("data-status", "live", WEBGL);

  for (const progress of [0.3, 0.5, 0.7]) {
    await scrollPinned(page, "work-legacy-trivia", progress);
    await expect.poll(() => moved(page)).toBeGreaterThan(10);
    // Let the scrubbed pages come to rest.
    await page.waitForTimeout(600);
    const before = await page.evaluate(() => window.scrollY);
    const shift = await moved(page);

    await page
      .locator("#work-legacy-trivia")
      .getByRole("link", { name: "Read the case study" })
      .evaluate((el: HTMLElement) => el.click());
    await expect(page).toHaveURL("/work/legacy-trivia");
    await expect(page.locator("h1:visible")).toHaveText("Legacy Trivia");
    await expect(page.locator("canvas")).toHaveCount(0);

    await page.goBack();
    await expect(page).toHaveURL("/");
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeCloseTo(before, -0.5);
    await expect(host).toHaveAttribute("data-status", "live", WEBGL);
    await expect(page.locator("canvas")).toHaveCount(1);

    // The pinned panels: where they were, and they still follow the scroll.
    await expect.poll(() => moved(page)).toBeCloseTo(shift, -1);
    await scrollPinned(page, "work-legacy-trivia", 0.9);
    await expect.poll(() => moved(page)).toBeGreaterThan(shift + 10);
    for (const [share, name] of [
      [0.4, "Analytics"],
      [0.1, "Inbox"],
    ] as const) {
      await scrollPinned(page, "work-arnio", share);
      await expect(
        page.locator("#work-arnio").getByRole("button", { name }),
      ).toHaveAttribute("aria-pressed", "true");
    }

    // The rotating word.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    const text = await word(page).textContent();
    await expect(word(page)).not.toHaveText(text ?? "", { timeout: 20_000 });
  }
  expect(errors).toEqual([]);
});
