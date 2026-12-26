import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { site } from "../src/content/site";
import { NO_OUTLINE, wellLook } from "./contactForm";

// The shell does not depend on the keyboard, and drawing it without a GPU makes
// every test here slow. smoke.spec.ts and hero.spec.ts run with it.
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const NAV_LABELS = ["Services", "Work", "Stack", "About", "Questions"];
const WHITE = "rgb(255, 255, 255)";
const SERVICE_LINKS = [
  "See Legacy Trivia",
  "See Arnio",
  "See Nimbu",
  "Ask me about it",
];
const SERVICE_KEYS = ["Web app", "Dashboard", "Website", "Voice"];
const PROCESS_KEYS = ["Talk", "Scope", "Build", "Launch"];
const SCREEN_BUTTONS = ["Inbox", "Analytics", "Campaigns", "Admin"];
const STACK_BUTTONS = ["Front end", "Back end", "Voice", "Websites"];
const NIMBU_LINK = "Visit Nimbu (opens in a new tab)";
const QUESTIONS = [
  "How much will it cost?",
  "Will I own the code?",
  "I have a design. Can you build it?",
  "Can you fix the site I already have?",
  "Can I edit the site myself?",
  "Who will I be talking to?",
  "What about the time difference?",
  "Are you open to a job?",
];
/** Controls on a light ground, outside the bar and the footer. */
/** The contact form without a Resend key, in Tab order (K09). */
const CONTACT_CONTROLS = [
  "Web app",
  "Just an idea",
  "Your name",
  "A link optional",
  "Anything else I should know? optional",
  "Open in your email app",
  site.email,
];
const ON_LIGHT = [
  "Skip to content",
  "Pause the changing word",
  "Start a project",
  "See the work",
  "Let's talk",
  // The other two are on ink cards.
  "See Legacy Trivia",
  "See Nimbu",
  ...SERVICE_KEYS,
  ...PROCESS_KEYS,
  NIMBU_LINK,
  ...QUESTIONS,
  ...CONTACT_CONTROLS,
];

function nav(page: Page): Locator {
  return page.getByRole("navigation", { name: "Main" });
}
function menuButton(page: Page): Locator {
  return nav(page).getByRole("button", { name: "Menu" });
}
function menuPanel(page: Page): Locator {
  return page.locator("nav ul");
}

/**
 * Waits until a section rests just under the bar (scroll-padding-top is
 * 4.5rem, 72 px) or, when it is pinned, at the top of the window. Then checks
 * it stays there once any smooth scroll settles.
 */
async function expectSectionAtTop(page: Page, id: string, place = 72) {
  const top = () =>
    page.evaluate(
      (sectionId) =>
        document.getElementById(sectionId)?.getBoundingClientRect().top ?? -1,
      id,
    );
  const underBar = async () => {
    const value = await top();
    return Math.abs(value - place) <= 2;
  };
  await expect.poll(underBar, { timeout: 5_000 }).toBe(true);
  await page.waitForTimeout(400);
  expect(await underBar()).toBe(true);
}

async function boxes(locator: Locator) {
  return locator.evaluateAll((elements) =>
    elements.map((el) => {
      const box = el.getBoundingClientRect();
      if (!el.matches(".keycap")) return box.toJSON() as DOMRect;
      // The walls of a key stand outside it and can be pressed too.
      const walls = getComputedStyle(el, "::after");
      const [top, right, bottom, left] = [
        walls.top,
        walls.right,
        walls.bottom,
        walls.left,
      ].map((side) => -parseFloat(side)) as [number, number, number, number];
      return new DOMRect(
        box.x - left,
        box.y - top,
        box.width + left + right,
        box.height + top + bottom,
      ).toJSON() as DOMRect;
    }),
  );
}

async function expectTargetsAtLeast44(locator: Locator) {
  const all = await boxes(locator);
  expect(all.length).toBeGreaterThan(0);
  for (const box of all) {
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
  }
}

test.describe("header on wide screens", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  test("centred ink bar with name, five links and the orange key", async ({
    page,
  }) => {
    await page.goto("/");
    const links = nav(page).getByRole("link");
    await expect(links).toHaveText([
      "Asif Zulfiqar",
      ...NAV_LABELS,
      "Start a project",
    ]);
    await expect(menuButton(page)).toHaveCount(0);
    const bar = await nav(page).boundingBox();
    expect(bar).not.toBeNull();
    if (bar) {
      expect(Math.abs(bar.x + bar.width / 2 - 720)).toBeLessThan(1);
      expect(bar.y).toBe(14);
    }
    await expectTargetsAtLeast44(links);
  });

  for (const motion of ["no-preference", "reduce"] as const) {
    test(`links land on their section (motion: ${motion})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: motion });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await nav(page).getByRole("link", { name: "Stack" }).click();
      await expect(page).toHaveURL(/\/#stack$/);
      // Pinned, the stage starts at the very top.
      await expectSectionAtTop(
        page,
        "stack",
        motion === "no-preference" ? 0 : 72,
      );
      if (motion === "no-preference") {
        // Lenis took the jump: it moves focus like a native anchor jump.
        await expect(page.locator("section#stack")).toBeFocused();
      }
    });
  }

  test("modified clicks are left to the browser", async ({
    page,
    context,
    isMobile,
  }) => {
    test.skip(isMobile, "Modifier keys are a desktop concern");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    for (const modifier of ["ControlOrMeta", "Shift"] as const) {
      const opened = context.waitForEvent("page");
      await nav(page)
        .getByRole("link", { name: "Work" })
        .click({ modifiers: [modifier] });
      const other = await opened;
      await other.close();
    }
    expect(page.url()).not.toContain("#");
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});

test.describe("header on phones", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test("menu opens, and Escape closes it and returns focus", async ({
    page,
  }) => {
    await page.goto("/");
    const button = menuButton(page);
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(menuPanel(page)).toBeHidden();
    for (const label of NAV_LABELS) {
      await expect(
        nav(page).getByRole("link", { name: label, exact: true }),
      ).toBeHidden();
    }

    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(menuPanel(page).getByRole("link")).toHaveText(NAV_LABELS);
    await expectTargetsAtLeast44(menuPanel(page).getByRole("link"));

    await page.keyboard.press("Escape");
    await expect(menuPanel(page)).toBeHidden();
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button).toBeFocused();
  });

  for (const motion of ["no-preference", "reduce"] as const) {
    test(`choosing a link closes the menu and jumps (motion: ${motion})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: motion });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await menuButton(page).click();
      await menuPanel(page).getByRole("link", { name: "About" }).click();
      await expect(menuPanel(page)).toBeHidden();
      await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
      await expect(page).toHaveURL(/\/#about$/);
      await expectSectionAtTop(page, "about");
    });
  }

  test("a press outside closes the menu", async ({ page }) => {
    await page.goto("/");
    await menuButton(page).click();
    await expect(menuPanel(page)).toBeVisible();
    // Below the open panel, in the gutter: clear of the hero's own links.
    await page.mouse.click(6, 640);
    await expect(menuPanel(page)).toBeHidden();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
  });

  test("without JavaScript: name and orange key, in the same places", async ({
    browser,
    page,
  }) => {
    const noJs = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const staticPage = await noJs.newPage();
    await staticPage.goto("/");
    const staticNav = nav(staticPage);
    await expect(staticNav.getByRole("button")).toHaveCount(0);
    const name = staticNav.getByRole("link", { name: "Asif Zulfiqar" });
    const cta = staticNav.getByRole("link", { name: "Start a project" });
    await expect(name).toBeVisible();
    await expect(cta).toBeVisible();
    const before = [await name.boundingBox(), await cta.boundingBox()];
    await noJs.close();

    await page.goto("/");
    await expect(menuButton(page)).toBeVisible();
    const after = [
      await nav(page)
        .getByRole("link", { name: "Asif Zulfiqar" })
        .boundingBox(),
      await nav(page)
        .getByRole("link", { name: "Start a project" })
        .boundingBox(),
    ];
    expect(after).toEqual(before);
  });

  for (const width of [320, 390]) {
    test(`nothing overflows at ${width}px, menu closed and open`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const overflow = () =>
        page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
      const controls = nav(page).locator("a:visible, button:visible");

      expect(await overflow()).toBeLessThanOrEqual(0);
      expect(await controls.count()).toBe(3);
      await expectTargetsAtLeast44(controls);
      for (const box of await boxes(controls)) {
        expect(box.left).toBeGreaterThanOrEqual(12);
        expect(box.right).toBeLessThanOrEqual(width - 12);
      }

      await menuButton(page).click();
      expect(await overflow()).toBeLessThanOrEqual(0);
      for (const box of await boxes(menuPanel(page).getByRole("link"))) {
        expect(box.right).toBeLessThanOrEqual(width - 12);
      }
    });
  }
});

test.describe("footer", () => {
  for (const width of [1440, 820, 390, 320]) {
    test(`the name fills the row without overflow at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      const footer = page.getByRole("contentinfo");
      const fit = await footer.locator("[aria-hidden=true]").evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return {
          text: range.getBoundingClientRect().width,
          row: el.getBoundingClientRect().width,
        };
      });
      expect(fit.text).toBeLessThanOrEqual(fit.row);
      expect(fit.text).toBeGreaterThan(fit.row * 0.97);
      await expectTargetsAtLeast44(footer.getByRole("link"));
      await expect(footer.getByRole("link")).toHaveText([
        site.email,
        /^GitHub/,
        /^LinkedIn/,
        "Back to top",
      ]);
    });
  }
});

test.describe("keyboard", () => {
  test.skip(
    ({ isMobile }) => isMobile,
    "Keyboard navigation is a desktop concern",
  );

  test("skip link is first, visible on focus, and moves focus to main", async ({
    page,
  }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#top")).toBeFocused();
  });

  async function focusedRing(page: Page) {
    return page.evaluate(() => {
      const el = document.activeElement;
      if (!(el instanceof HTMLElement)) return null;
      // A radio is invisible: its keycap, the label, shows the ring.
      const shown =
        el instanceof HTMLInputElement && el.type === "radio"
          ? (el.closest("label") ?? el)
          : el;
      // A key has its ring around its walls.
      const style = getComputedStyle(
        shown,
        shown.matches(".keycap") ? "::after" : null,
      );
      const field =
        el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
      // Resolve the ink token to the same rgb() form as the computed colour.
      const probe = document.createElement("span");
      probe.style.color = "var(--ink)";
      document.body.append(probe);
      const ink = getComputedStyle(probe).color;
      probe.remove();
      return {
        name: (field ? el.labels?.[0] : el)?.textContent?.trim() ?? "",
        inWell: el.closest(".well") !== null,
        inBar: el.closest("nav") !== null,
        inFooter: el.closest("footer") !== null,
        // "Voice" is a key of the services too, on white.
        inStack: el.closest("#stack") !== null,
        outline: style.outlineStyle,
        width: parseFloat(style.outlineWidth),
        colour: style.outlineColor,
        ink,
      };
    });
  }

  test("every control shows a ring that contrasts with what is behind it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const names: string[] = [];
    for (let i = 0; i < 56; i += 1) {
      await page.keyboard.press("Tab");
      const ring = await focusedRing(page);
      expect(ring).not.toBeNull();
      if (!ring) continue;
      names.push(ring.name);
      expect(ring.outline, ring.name).toBe("solid");
      expect(ring.width, ring.name).toBeGreaterThanOrEqual(3);
      if (ring.inWell) {
        // A field shows an orange edge in place of the ring.
        expect(await wellLook(page.locator(":focus")), ring.name).toEqual({
          edge: "focus",
          outline: NO_OUTLINE,
        });
        continue;
      }
      // Bar, footer, stack, the first two product panels and the open answer are dark: white ring. The rest is on a light ground: ink ring.
      expect(ring.colour, ring.name).toBe(
        ON_LIGHT.includes(ring.name) &&
          !ring.inBar &&
          !ring.inFooter &&
          !ring.inStack
          ? ring.ink
          : WHITE,
      );
    }
    expect(names).toEqual([
      "Skip to content",
      "Asif Zulfiqar",
      ...NAV_LABELS,
      "Start a project",
      "Pause the changing word",
      "Start a project",
      "See the work",
      "Let's talk",
      ...SERVICE_LINKS,
      ...SERVICE_KEYS,
      "Read the case study",
      "Visit pairpel.com (opens in a new tab)",
      "Read the case study",
      ...SCREEN_BUTTONS,
      NIMBU_LINK,
      ...STACK_BUTTONS,
      ...PROCESS_KEYS,
      ...QUESTIONS.slice(0, 1),
      "Describe your project",
      ...QUESTIONS.slice(1),
      ...CONTACT_CONTROLS,
      site.email,
      "GitHub (opens in a new tab)",
      "LinkedIn (opens in a new tab)",
      "Back to top",
    ]);
  });

  test("phone menu controls show a white ring", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await menuButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "true");
    const seen: string[] = [];
    for (let i = 0; i < 6; i += 1) {
      const ring = await focusedRing(page);
      if (ring) {
        seen.push(ring.name);
        expect(ring.outline, ring.name).toBe("solid");
        expect(ring.colour, ring.name).toBe(WHITE);
      }
      await page.keyboard.press("Tab");
    }
    expect(seen).toEqual(["Menu", ...NAV_LABELS]);
  });
});

test.describe("motion", () => {
  test("smooth scroll runs when motion is allowed", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  });

  test("reduced motion: no smooth scroll, and it reacts live", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).not.toHaveClass(/\blenis\b/);
    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).scrollBehavior,
      ),
    ).toBe("auto");

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("html")).not.toHaveClass(/\blenis\b/);
  });
});

test.describe("accessibility", () => {
  test("axe: zero violations on a wide screen", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test("axe: zero violations on a phone with the menu open", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await menuButton(page).click();
    await expect(menuPanel(page)).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
