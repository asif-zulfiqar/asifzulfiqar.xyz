import type { Page } from "@playwright/test";

/** Scrolls a pinned sideways section to a share of its way, 0 to 1. */
export async function scrollSideways(page: Page, id: string, share: number) {
  await page.locator(`section#${id}`).evaluate((el, part) => {
    const stage = el.firstElementChild as HTMLElement;
    const { top, height } = el.getBoundingClientRect();
    window.scrollTo({
      top: window.scrollY + top + (height - stage.offsetHeight) * part,
      behavior: "instant",
    });
  }, share);
  await page.waitForTimeout(120);
}
