import { expect, test, type Page } from "@playwright/test";

const SENTENCE =
  "Asif Zulfiqar builds software that listens, thinks and speaks.";
const SUB =
  "Full-stack developer in Lahore. Next.js, Node and voice AI agents, built to run in production.";

const host = (page: Page) => page.locator("[data-agent-host]");
const canvas = (page: Page) => page.locator("[data-agent-host] canvas");
const sample = (page: Page) =>
  canvas(page).evaluate((c) =>
    c instanceof HTMLCanvasElement ? c.toDataURL() : "",
  );
const pause = (page: Page) => page.getByRole("button", { name: /animation/i });

/** Waits until the agent has mounted and drawn at least once. */
async function waitForAgent(page: Page) {
  await expect(canvas(page)).toBeVisible();
  await expect(host(page)).toHaveAttribute("data-phase", /.+/);
  await page.waitForTimeout(100);
  expect(await sample(page)).toMatch(/^data:image\/png;base64,.{1000}/);
}

test.describe("hero content", () => {
  test("h1 reads as one sentence", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: SENTENCE, exact: true }),
    ).toBeVisible();
    await expect(page.locator("h1")).toHaveText(SENTENCE);
    await expect(page.getByText(SUB)).toBeVisible();
  });

  test("headline and sub line are complete without JavaScript", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText(SENTENCE);
    await expect(page.locator("h1")).toBeInViewport();
    await expect(page.getByText(SUB)).toBeInViewport();
    await expect(canvas(page)).toHaveCount(0);
    await context.close();
  });
});

test.describe("agent", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
  });

  test("canvas has a size and animates", async ({ page }) => {
    await page.goto("/");
    await waitForAgent(page);
    const box = await canvas(page).boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(100);
    expect(box?.height ?? 0).toBeGreaterThan(100);
    const first = await sample(page);
    await page.waitForTimeout(400);
    expect(await sample(page)).not.toBe(first);
  });

  test("phase changes within 4 seconds and lights its word", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForAgent(page);
    // On a busy runner setup can outlast the 2.6 s listening phase, so wait up
    // to one full 7.5 s cycle for it to come round; the 4 s claim starts there.
    await expect(host(page)).toHaveAttribute("data-phase", "listening", {
      timeout: 10_000,
    });
    await expect(host(page)).toHaveAttribute("data-phase", "thinking", {
      timeout: 4000,
    });
    const accent = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "var(--accent)";
      document.body.append(probe);
      const colour = getComputedStyle(probe).color;
      probe.remove();
      return colour;
    });
    // Words fade over 0.35 s, so poll both: the old word may still be mid-fade.
    const wordColour = (phase: string) =>
      page.evaluate(
        (selector) =>
          getComputedStyle(document.querySelector(selector) ?? document.body)
            .color,
        `[data-phase-word="${phase}"]`,
      );
    await expect.poll(() => wordColour("thinking")).toBe(accent);
    await expect.poll(() => wordColour("listening")).not.toBe(accent);
  });

  test("pause stops drawing and play resumes it", async ({ page }) => {
    await page.goto("/");
    await waitForAgent(page);
    const button = pause(page);
    await expect(button).toHaveText("Pause animation");
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await button.click();
    await expect(button).toHaveText("Play animation");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(100);
    const first = await sample(page);
    await page.waitForTimeout(400);
    expect(await sample(page)).toBe(first);

    await button.click();
    await page.waitForTimeout(400);
    expect(await sample(page)).not.toBe(first);
  });

  test("theme change recolours the agent without a reload", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await waitForAgent(page);
    await pause(page).click();
    await page.waitForTimeout(100);
    const light = await sample(page);
    await page.getByRole("button", { name: "Dark theme" }).click();
    await page.waitForTimeout(100);
    expect(await sample(page)).not.toBe(light);
  });

  test("stops when the tab is hidden", async ({ page }) => {
    await page.goto("/");
    await waitForAgent(page);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        get: () => true,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(100);
    const first = await sample(page);
    await page.waitForTimeout(400);
    expect(await sample(page)).toBe(first);
  });

  test("stops when the hero is off screen", async ({ page }) => {
    await page.goto("/");
    await waitForAgent(page);
    await page.evaluate(() => {
      const spacer = document.createElement("div");
      spacer.style.height = "300vh";
      document.querySelector("main")?.append(spacer);
    });
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
    );
    await expect(page.locator("h1")).not.toBeInViewport();
    await page.waitForTimeout(200);
    const first = await sample(page);
    await page.waitForTimeout(400);
    expect(await sample(page)).toBe(first);
  });
});

test.describe("reduced motion", () => {
  test("one still frame in the speaking pose, pause disabled", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await waitForAgent(page);
    await expect(host(page)).toHaveAttribute("data-phase", "speaking");
    const button = pause(page);
    await expect(button).toBeDisabled();
    await expect(button).toHaveText("Animation off");
    const first = await sample(page);
    await page.waitForTimeout(400);
    expect(await sample(page)).toBe(first);
    await page.waitForTimeout(3600);
    await expect(host(page)).toHaveAttribute("data-phase", "speaking");
  });
});
