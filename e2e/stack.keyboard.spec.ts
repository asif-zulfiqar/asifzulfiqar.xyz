import { expect, test, type Page } from "@playwright/test";
import { Vector3 } from "three";
import { project, stackPoses } from "../src/components/keyboard/stackPose";
import { CONTACT_KEY, KEYBOARD_WIDTH, keyRows } from "../src/content/keys";
import { slowFrames } from "./slowFrames";

/** The smallest wide window that pins the stack: less to draw without a GPU. */
const SIZE = { width: 821, height: 600 };
test.use({ viewport: SIZE, screen: SIZE });

const WEBGL = { timeout: 45_000 };
const NAMES = ["Front end", "Back end", "Voice", "Websites"];
/** A light key in each row: lit it is nearly white, dimmed it is grey. */
const LIGHT_KEYS = ["React", "Express", "LLMs", "Elementor"];

const host = (page: Page) => page.locator("main > [data-status]");
const button = (page: Page, name: string) =>
  page.locator("#stack").getByRole("button", { name });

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

async function scrollStack(page: Page, share: number) {
  await page.locator("#stack").evaluate((el: HTMLElement, at) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: top + (el.offsetHeight - window.innerHeight) * at,
      behavior: "instant",
    });
  }, share);
}

/** Where the front of a key's top is, clear of its label. */
async function keyPoint(
  page: Page,
  label: string,
  group: number,
  lean = { x: 0, y: 0 },
) {
  const room = await page
    .locator("[data-keyboard-room]")
    .evaluate((el: HTMLElement) => ({
      top: el.offsetTop,
      right: el.offsetLeft + el.offsetWidth,
      bottom: el.offsetTop + el.offsetHeight,
    }));
  const pose = stackPoses(SIZE.width, SIZE.height, room)[group];
  const row = keyRows.findIndex((keys) =>
    keys.some((key) => key.label === label),
  );
  let x = -KEYBOARD_WIDTH / 2;
  for (const key of keyRows[row] ?? []) {
    if (key.label === label) {
      x += key.width / 2;
      break;
    }
    x += key.width;
  }
  if (pose === undefined) throw new Error("No pose");
  const lift = row === group && label !== CONTACT_KEY ? 0.34 : 0;
  return project(
    new Vector3(x, 0.46 + lift, -1.56 + row * 1.04 + 0.2),
    pose,
    lean,
    SIZE.width,
    SIZE.height,
  );
}

/** Brightness, 0 to 255, of a few pixels of the screen. */
async function brightness(page: Page, at: { x: number; y: number }) {
  const shot = await page.screenshot({
    clip: {
      x: Math.round(at.x) - 2,
      y: Math.round(at.y) - 2,
      width: 4,
      height: 4,
    },
  });
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const context = document.createElement("canvas").getContext("2d");
    context?.drawImage(image, 0, 0);
    const pixels = context?.getImageData(0, 0, 4, 4).data ?? [];
    return (
      [...pixels].filter((_, i) => i % 4 !== 3).reduce((a, b) => a + b, 0) / 48
    );
  }, shot.toString("base64"));
}

/** Only this row is lit, and its button is the pressed one. */
async function expectLit(page: Page, group: number) {
  await expect(button(page, NAMES[group] ?? "")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await atRest(page);
  const seen: number[] = [];
  for (const label of LIGHT_KEYS) {
    seen.push(await brightness(page, await keyPoint(page, label, group)));
  }
  const lit = seen[group] ?? 0;
  seen.forEach((value, index) => {
    if (index !== group) expect(lit, String(seen)).toBeGreaterThan(value + 25);
  });
}

test("scrolling lights the row of the group, in both directions", async ({
  page,
}) => {
  const stack = page.locator("#stack");
  // Its own night ground, until the canvas behind it has the same colour.
  await expect(stack).toHaveCSS("background-color", "rgb(18, 19, 21)");
  for (const group of [0, 3, 1]) {
    await scrollStack(page, (group + 0.5) / 4);
    await expect(stack).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expectLit(page, group);
  }
});

/** Clicks a key. The keyboard leans towards the pointer, so aim with the lean. */
async function clickKey(page: Page, label: string, group: number) {
  const { x, y } = await keyPoint(page, label, group);
  const at = await keyPoint(page, label, group, {
    x: (x / SIZE.width) * 2 - 1,
    y: 1 - (y / SIZE.height) * 2,
  });
  await page.mouse.move(at.x, at.y);
  await atRest(page);
  await page.mouse.click(at.x, at.y);
}

test("a click on a key goes to its group, Let's talk goes to contact", async ({
  page,
}) => {
  await scrollStack(page, 0.1);
  await clickKey(page, "LLMs", 0);
  await expect(button(page, "Voice")).toHaveAttribute(
    "aria-pressed",
    "true",
    WEBGL,
  );
  await clickKey(page, CONTACT_KEY, 2);
  await expect(page).toHaveURL(/#contact$/);
});

test("pointing at a tool presses its key", async ({ page }) => {
  await scrollStack(page, 0.1);
  await atRest(page);
  const point = (selector: string, text: string) =>
    page
      .locator(`#stack ${selector}:visible`)
      .filter({ hasText: text })
      .dispatchEvent("pointerover", { bubbles: true, pointerType: "mouse" });

  // Synthetic, so the canvas does not see a moving pointer.
  const before = await draws(page);
  await point("h3", "Front end");
  await page.waitForTimeout(1_000);
  expect(await draws(page)).toBe(before);
  await point("li", "Zustand");
  await expect.poll(() => draws(page), WEBGL).toBeGreaterThan(before);
});

test("stops drawing under the next section, and the other stages work", async ({
  page,
}) => {
  await scrollStack(page, 0.9);
  await atRest(page);
  await page.evaluate(() =>
    document.getElementById("about")?.scrollIntoView({ behavior: "instant" }),
  );
  // Past the sticky edge: opaque sections cover the whole window.
  await page.evaluate(() => window.scrollBy({ top: 80, behavior: "instant" }));
  await page.waitForTimeout(500);
  const covered = await draws(page);
  await page.mouse.move(300, 300);
  await page.waitForTimeout(1_000);
  expect(await draws(page)).toBe(covered);

  for (const id of ["contact", "top", "stack"]) {
    const before = await draws(page);
    await page.evaluate(
      (target) =>
        document
          .getElementById(target)
          ?.scrollIntoView({ behavior: "instant" }),
      id,
    );
    await expect.poll(() => draws(page), WEBGL).toBeGreaterThan(before);
  }
  await expectLit(page, 0);
});

test("Back from a case study: still in step", async ({ page }) => {
  await scrollStack(page, 0.6);
  await expect(button(page, "Voice")).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("link", { name: "Read the case study" })
    .first()
    .evaluate((el: HTMLElement) => el.click());
  await expect(page).toHaveURL("/work/legacy-trivia");
  await page.goBack();
  await expect(page).toHaveURL("/");
  await expect(host(page)).toHaveAttribute("data-status", "live", WEBGL);
  await expectLit(page, 2);
  await scrollStack(page, 0.4);
  await expectLit(page, 1);
});
