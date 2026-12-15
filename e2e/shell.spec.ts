import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

function colorScheme(page: Page) {
  return page.evaluate(
    () => getComputedStyle(document.documentElement).colorScheme,
  );
}

test.describe("theme", () => {
  test("follows the OS when nothing is stored", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    expect(await colorScheme(page)).toBe("dark");
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.*/);

    await page.emulateMedia({ colorScheme: "light" });
    expect(await colorScheme(page)).toBe("light");
    await expect(
      page.getByRole("button", { name: "Dark theme" }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  test("toggle switches, persists and overrides the OS", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Dark theme" });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");

    const event = page.evaluate(
      () =>
        new Promise<string>((resolve) =>
          document.addEventListener(
            "theme-change",
            (e) => resolve((e as CustomEvent<{ theme: string }>).detail.theme),
            { once: true },
          ),
        ),
    );
    await toggle.click();
    expect(await event).toBe("dark");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(await colorScheme(page)).toBe("dark");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");

    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.emulateMedia({ colorScheme: "dark" });
    expect(await colorScheme(page)).toBe("light");
  });

  test("stored choice applies before any app JavaScript runs (no flash)", async ({
    page,
  }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.setItem("theme", "dark"));
    await page.route("**/_next/static/chunks/**/*.js", (route) =>
      route.abort(),
    );
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await colorScheme(page)).toBe("dark");
  });
});

test.describe("layout", () => {
  test("display heading is condensed by the font's width axis", async ({
    page,
  }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    // Measure one unwrapped line in the h1's own font, at 75% and at 100% width.
    const widths = await page.locator("h1").evaluate((h1) => {
      const probe = document.createElement("span");
      probe.textContent = h1.textContent;
      probe.style.cssText =
        "position:absolute;white-space:nowrap;visibility:hidden";
      h1.append(probe);
      const condensed = probe.getBoundingClientRect().width;
      probe.style.fontStretch = "100%";
      const normal = probe.getBoundingClientRect().width;
      probe.remove();
      return { condensed, normal };
    });
    expect(widths.condensed).toBeLessThan(widths.normal * 0.9);
  });

  test("desktop header shows About, the PKT clock and a centred mark", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: "About" })).toBeVisible();
    await expect(header.locator("time")).toHaveText(/^\d\d:\d\d$/);
    await expect(header).toContainText("PKT");
    const mark = await header
      .getByRole("link", { name: "AZ, Asif Zulfiqar, home" })
      .boundingBox();
    expect(mark).not.toBeNull();
    if (mark) expect(Math.abs(mark.x + mark.width / 2 - 720)).toBeLessThan(2);
  });

  for (const width of [320, 390]) {
    test(`nothing overflows at ${width}px and controls are 44px tall`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const header = page.getByRole("banner");
      await expect(header.getByRole("link", { name: "About" })).toBeHidden();
      await expect(header.locator("time")).toBeHidden();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      const controls = header.locator("a:visible, button:visible");
      expect(await controls.count()).toBe(4);
      for (const box of await controls.evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect),
      )) {
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(width);
      }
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

  test("every control shows a focus ring", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const names: string[] = [];
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press("Tab");
      const focused = await page.evaluate(() => {
        const el = document.activeElement;
        if (!(el instanceof HTMLElement)) return null;
        const style = getComputedStyle(el);
        // Resolve --accent to the same rgb() form as the computed outline colour.
        const probe = document.createElement("span");
        probe.style.color = "var(--accent)";
        document.body.append(probe);
        const accent = getComputedStyle(probe).color;
        probe.remove();
        return {
          name: el.getAttribute("aria-label") ?? el.textContent?.trim() ?? "",
          outline: style.outlineStyle,
          width: parseFloat(style.outlineWidth),
          colour: style.outlineColor,
          accent,
        };
      });
      expect(focused).not.toBeNull();
      if (!focused) continue;
      names.push(focused.name);
      expect(focused.outline, focused.name).toBe("solid");
      expect(focused.width, focused.name).toBeGreaterThanOrEqual(2);
      // Checked immediately after focus: the ring must not fade in from another colour.
      expect(focused.colour, focused.name).toBe(focused.accent);
    }
    expect(names).toEqual([
      "Skip to content",
      "Work",
      "About",
      "AZ, Asif Zulfiqar, home",
      "Dark theme",
      "Let's talk↗",
    ]);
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
  for (const scheme of ["light", "dark"] as const) {
    test(`axe: zero violations in the ${scheme} theme`, async ({ page }) => {
      // The agent canvas animates while axe runs; give slow CI runners room.
      test.slow();
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      expect(await colorScheme(page)).toBe(scheme);
      const results = await new AxeBuilder({ page })
        .withTags(WCAG_TAGS)
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
});
