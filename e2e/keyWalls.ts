import type { Page } from "@playwright/test";

/**
 * Takes the walls away from all keys. They stand outside the element, so they
 * count as overflow and would hide a text that is really cut. They take no part
 * in the layout: nothing else changes.
 */
export async function hideKeyWalls(page: Page): Promise<void> {
  await page.addStyleTag({ content: ".keycap::after { content: none }" });
}
