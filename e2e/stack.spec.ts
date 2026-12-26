import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { stackGroups } from "../src/content/stack";

// The section has to work without the keyboard; stack.keyboard.spec.ts has it (ADR-024).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const NAMES = stackGroups.map(({ name }) => name);
const NIGHT = "rgb(18, 19, 21)";
const section = (page: Page) => page.locator("section#stack");
const buttons = (page: Page) =>
  section(page).getByRole("group", { name: "Parts of the stack" });
const button = (page: Page, name: string) =>
  buttons(page).getByRole("button", { name });
const headings = (page: Page) =>
  section(page).getByRole("heading", { level: 3 });
const staticKeys = (page: Page) => page.getByTestId("static-keys");

/** Scrolls to a share of the way through the pinned section. */
async function scrollStack(page: Page, share: number) {
  await section(page).evaluate((el: HTMLElement, at) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: top + (el.offsetHeight - window.innerHeight) * at,
      behavior: "instant",
    });
  }, share);
}

/** Text, pressed button and accessible headings all show one group. */
async function expectGroup(page: Page, name: string) {
  await expect(headings(page)).toHaveText([name]);
  for (const other of NAMES) {
    await expect(button(page, other)).toHaveAttribute(
      "aria-pressed",
      String(other === name),
    );
  }
}

const isPinned = (page: Page) =>
  section(page).evaluate(
    (el) =>
      el.firstElementChild !== null &&
      getComputedStyle(el.firstElementChild).position === "sticky",
  );

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

const PINNED_SIZES = [
  { width: 1440, height: 900, screen: 1080 },
  { width: 1366, height: 640, screen: 768 },
  { width: 1366, height: 500, screen: 768 },
  { width: 821, height: 600, screen: 768 },
  { width: 821, height: 500, screen: 768 },
  { width: 820, height: 1180, screen: 1180 },
  { width: 390, height: 844, screen: 844 },
  { width: 412, height: 785, screen: 915 },
  { width: 390, height: 660, screen: 844 },
  { width: 375, height: 628, screen: 667 },
  { width: 375, height: 553, screen: 667 },
  { width: 360, height: 620, screen: 800 },
  { width: 360, height: 512, screen: 640 },
];

for (const { width, height, screen } of PINNED_SIZES) {
  test.describe(`pinned at ${width} x ${height}`, () => {
    test.use({
      viewport: { width, height },
      screen: { width, height: screen },
    });

    test("scroll chooses the group, both ways, and nothing overlaps", async ({
      page,
    }) => {
      await page.goto("/");
      expect(await isPinned(page)).toBe(true);
      await page.evaluate(() => document.fonts.ready);
      for (const index of [0, 1, 2, 3, 2, 1, 0]) {
        const name = NAMES[index] ?? "";
        await scrollStack(page, (index + 0.5) / 4);
        await expectGroup(page, name);
        const box = await section(page).evaluate((el) => {
          const rect = (selector: string) =>
            el.querySelector(selector)?.getBoundingClientRect();
          const text = [...el.querySelectorAll("h3")]
            .find((h) => getComputedStyle(h).visibility === "visible")
            ?.parentElement?.getBoundingClientRect();
          return {
            bar: document.querySelector("nav")?.getBoundingClientRect(),
            heading: rect("h2"),
            room: rect("[data-keyboard-room]"),
            buttons: rect("[role=group]"),
            text,
          };
        });
        const { bar, heading, room, buttons: row, text } = box;
        if (!bar || !heading || !room || !row || !text) throw new Error("Box");
        expect(heading.top).toBeGreaterThanOrEqual(bar.bottom);
        expect(text.top).toBeGreaterThanOrEqual(bar.bottom);
        expect(room.top).toBeGreaterThanOrEqual(heading.bottom);
        expect(room.bottom).toBeLessThanOrEqual(row.top);
        expect(room.height).toBeGreaterThan(height === 512 ? 90 : 150);
        expect(row.bottom).toBeLessThanOrEqual(height);
        expect(text.bottom).toBeLessThanOrEqual(height);
        if (width > 820) {
          expect(room.right).toBeLessThan(text.left);
          expect(row.right).toBeLessThan(text.left);
        } else {
          expect(room.bottom).toBeLessThanOrEqual(text.top);
          expect(text.bottom).toBeLessThanOrEqual(row.top);
        }
      }
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });
  });
}

test.describe("pinned", () => {
  test.use({
    viewport: { width: 1440, height: 900 },
    screen: { width: 1440, height: 900 },
  });

  test("buttons scroll to their group, by mouse and by keyboard", async ({
    page,
  }) => {
    await page.goto("/");
    await scrollStack(page, 0.1);
    await button(page, "Voice").click();
    await expectGroup(page, "Voice");
    await button(page, "Websites").focus();
    await page.keyboard.press("Enter");
    await expectGroup(page, "Websites");
    await expect(button(page, "Websites")).toBeFocused();
    await button(page, "Front end").focus();
    await page.keyboard.press("Space");
    await expectGroup(page, "Front end");
    for (const box of await buttons(page)
      .getByRole("button")
      .evaluateAll((all) => all.map((el) => el.getBoundingClientRect()))) {
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    }
  });

  test("the text swaps at once, without a transition", async ({ page }) => {
    await page.goto("/");
    const moving = await section(page).evaluate(
      (el) =>
        [...el.querySelectorAll("h2, h3, h3 ~ *, h3 ~ ul *")].filter(
          (node) => getComputedStyle(node).transitionDuration !== "0s",
        ).length,
    );
    expect(moving).toBe(0);
  });

  test("no keyboard: large still keys of the group, and nothing jumps", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const seen = { shift: 0 };
      Object.assign(window, { seen });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          seen.shift += (entry as PerformanceEntry & { value: number }).value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/");
    await scrollStack(page, 0.6);
    await expect(staticKeys(page)).toBeVisible({ timeout: 15_000 });
    await expect(staticKeys(page).locator("span")).toHaveText(
      stackGroups[2]?.tools.map(({ name }) => name) ?? [],
    );
    const inside = await staticKeys(page).evaluate((el) => {
      const room = el.getBoundingClientRect();
      return [...el.children].every((key) => {
        const box = key.getBoundingClientRect();
        return (
          box.top >= room.top &&
          box.bottom <= room.bottom &&
          box.right <= room.right + 1 &&
          key.scrollWidth <= key.clientWidth
        );
      });
    });
    expect(inside).toBe(true);
    await expect(section(page)).toHaveCSS("background-color", NIGHT);
    const shift = await page.evaluate(
      () => (window as unknown as { seen: { shift: number } }).seen.shift,
    );
    expect(shift).toBeLessThan(0.05);
  });

  test("axe: no violations in the first and the last group", async ({
    page,
  }) => {
    await page.goto("/");
    for (const share of [0.1, 0.9]) {
      await scrollStack(page, share);
      const results = await new AxeBuilder({ page })
        .include("section#stack")
        .analyze();
      expect(results.violations).toEqual([]);
    }
  });
});

test.describe("a phone whose address bar comes and goes", () => {
  test.use({
    viewport: { width: 360, height: 620 },
    screen: { width: 360, height: 800 },
  });

  test("keeps its layout between 620 and 740 px", async ({ page }) => {
    await page.goto("/");
    const client = await page.context().newCDPSession(page);
    const heights: number[] = [];
    for (const height of [620, 680, 740, 660, 620]) {
      // Only the window: the screen stays 800 px high.
      await client.send("Emulation.setDeviceMetricsOverride", {
        width: 360,
        height,
        screenWidth: 360,
        screenHeight: 800,
        deviceScaleFactor: 0,
        mobile: false,
      });
      await expect
        .poll(() => page.evaluate(() => [innerHeight, screen.height]))
        .toEqual([height, 800]);
      expect(await isPinned(page)).toBe(true);
      await expect(buttons(page)).toBeVisible();
      heights.push(height);
    }
    expect(heights).toHaveLength(5);
  });
});

test.describe("not pinned", () => {
  async function expectPlainList(page: Page) {
    expect(await isPinned(page)).toBe(false);
    await expect(headings(page)).toHaveText(NAMES);
    for (const { tools } of stackGroups) {
      for (const { text } of tools) {
        await expect(section(page).getByText(text)).toBeVisible();
      }
    }
    await expect(buttons(page)).toBeHidden();
    await expect(staticKeys(page)).toBeHidden();
    await expect(section(page)).toHaveCSS("background-color", NIGHT);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  }

  for (const width of [1440, 390]) {
    test(`reduced motion at ${width} px`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await expectPlainList(page);
    });

    test(`no JavaScript at ${width} px`, async ({ browser }) => {
      const context = await browser.newContext({
        javaScriptEnabled: false,
        viewport: { width, height: 900 },
        screen: { width, height: 900 },
      });
      const page = await context.newPage();
      await page.goto("/");
      await expectPlainList(page);
      await context.close();
    });
  }

  for (const [width, height, screen] of [
    [320, 800, 800],
    [1366, 490, 768],
    [375, 560, 620],
  ] as const) {
    test.describe(`${width} x ${height}`, () => {
      test.use({
        viewport: { width, height },
        screen: { width, height: screen },
      });
      test("is a plain list", async ({ page }) => {
        await page.goto("/");
        await expectPlainList(page);
      });
    });
  }
});
