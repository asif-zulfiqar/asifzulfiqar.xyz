import type { Page } from "@playwright/test";

/**
 * Five animation frames a second. Without a GPU the browser draws the keyboard
 * in software, which otherwise takes every core and starves the page.
 */
export async function slowFrames(page: Page): Promise<void> {
  await page.addInitScript(() => {
    // Timers instead of frames: the ids stay real, so cancelling still works.
    window.requestAnimationFrame = (callback) =>
      window.setTimeout(
        () => callback(performance.now()),
        200 - (performance.now() % 200),
      );
    window.cancelAnimationFrame = (id) => window.clearTimeout(id);
  });
}
