import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { hideKeyWalls } from "./keyWalls";

// The section covers the keyboard, so 3D is off (ADR-024).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const SCREENS = ["Inbox", "Analytics", "Campaigns", "Admin"];
const SCREEN_TEXTS = [
  /Every customer conversation/,
  /Messages sent, read and answered/,
  /Each campaign shows/,
  /The platform team sees/,
];
const WIDE = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
/** Wide, but too short to pin. */
const SHORT = { width: 1366, height: 600 };

/** The two panels with a long page in a browser and on a phone. */
const LONG_PAGES = [
  ["Legacy Trivia", "work-legacy-trivia"],
  ["Nimbu", "work-nimbu"],
] as const;

const trivia = (page: Page) => page.locator("article#work-legacy-trivia");
const nimbu = (page: Page) => page.locator("article#work-nimbu");
const arnio = (page: Page) => page.locator("article#work-arnio");
const button = (page: Page, name: string) =>
  arnio(page).getByRole("button", { name });
const longPage = (page: Page, id: string) =>
  page.locator(`article#${id} img`).first();

/** The distance to the window top when a panel is `progress` through its pin. */
async function scrollPinned(page: Page, id: string, progress: number) {
  await page.evaluate(
    ([panelId, share]) => {
      const panel = document.getElementById(panelId);
      if (!panel) throw new Error("No panel");
      const top = panel.getBoundingClientRect().top + window.scrollY;
      const length = panel.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + length * share, behavior: "instant" });
    },
    [id, progress] as const,
  );
}

/** Puts the top of a panel's frames at a share of the window height. */
async function placeFrames(page: Page, id: string, share: number) {
  await longPage(page, id).evaluate((img, at) => {
    const frames = img.parentElement?.parentElement;
    if (!frames) throw new Error("No frames");
    const top = frames.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: top - window.innerHeight * at,
      behavior: "instant",
    });
  }, share);
}

/** How far the long page has moved: 0 is its top, 1 its end. */
async function moved(page: Page, id: string): Promise<number> {
  return longPage(page, id).evaluate((img: HTMLElement) => {
    const frame = img.parentElement;
    if (!frame) throw new Error("No frame");
    const y = new DOMMatrix(getComputedStyle(img).transform).m42;
    return Math.abs(y) / (img.offsetHeight - frame.clientHeight);
  });
}

async function expectScreen(page: Page, index: number) {
  for (const [i, name] of SCREENS.entries()) {
    await expect(button(page, name)).toHaveAttribute(
      "aria-pressed",
      String(i === index),
    );
    const text = arnio(page).getByText(SCREEN_TEXTS[i] ?? "");
    if (i === index) await expect(text).toBeVisible();
    else await expect(text).toBeHidden();
  }
  // Two pictures are there while they cross over: wait for the new one by name.
  await expect(
    arnio(page).getByRole("img", {
      name: `Arnio ${SCREENS[index]} screen`,
      exact: true,
    }),
  ).toBeVisible();
  // Then only the current screen is there for screen readers.
  await expect(arnio(page).getByRole("img")).toHaveCount(1);
}

const panelHeight = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((el: HTMLElement) => el.offsetHeight);

test.describe("pinned", () => {
  test.use({ viewport: WIDE });

  for (const [label, id] of LONG_PAGES) {
    test(`${label}: the page moves from top to bottom`, async ({ page }) => {
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      expect(await panelHeight(page, id)).toBe(900 * 2.6);
      const name = page.locator(`#${id}`).getByRole("heading");
      const places: number[] = [];
      for (const progress of [0, 0.5, 1]) {
        await scrollPinned(page, id, progress);
        await expect.poll(() => moved(page, id)).toBeCloseTo(progress, 1);
        places.push((await name.boundingBox())?.y ?? -1);
      }
      // The text beside it stays where it is.
      expect(Math.max(...places) - Math.min(...places)).toBeLessThan(1);
    });
  }

  test("Arnio: scrolling goes through the screens", async ({ page }) => {
    await page.goto("/");
    for (const [progress, index] of [
      [0.05, 0],
      [0.4, 1],
      [0.6, 2],
      [0.95, 3],
      [0.1, 0],
    ] as const) {
      await scrollPinned(page, "work-arnio", progress);
      await expectScreen(page, index);
    }
  });

  test("Arnio: buttons scroll, by mouse and by keyboard", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await scrollPinned(page, "work-arnio", 0.05);
    await expectScreen(page, 0);
    const before = await page.evaluate(() => window.scrollY);
    await button(page, "Campaigns").click();
    await expectScreen(page, 2);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
    await button(page, "Admin").focus();
    await page.keyboard.press("Enter");
    await expectScreen(page, 3);
    await expect(button(page, "Admin")).toBeFocused();
    await button(page, "Inbox").focus();
    await page.keyboard.press("Space");
    await expectScreen(page, 0);
  });

  test("switching to reduced motion unpins and stops everything", async ({
    page,
  }) => {
    await page.goto("/");
    for (const [, id] of LONG_PAGES) {
      await scrollPinned(page, id, 0.5);
      await expect.poll(() => moved(page, id)).toBeCloseTo(0.5, 1);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const [, id] of LONG_PAGES) {
      await expect.poll(() => moved(page, id)).toBe(0);
      expect(await panelHeight(page, id)).toBeLessThan(900);
    }
    await button(page, "Admin").click();
    await expectScreen(page, 3);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const [, id] of LONG_PAGES) {
      await scrollPinned(page, id, 1);
      await expect.poll(() => moved(page, id)).toBeCloseTo(1, 1);
    }
  });

  for (const [width, height] of [
    [1440, 900],
    [1366, 640],
    [1024, 768],
  ] as const) {
    test(`the whole panel fits at ${width} x ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      for (const id of ["work-legacy-trivia", "work-arnio", "work-nimbu"]) {
        await scrollPinned(page, id, 0.5);
        const edges = await page.locator(`#${id}`).evaluate((panel) => {
          const parts = [
            ...panel.querySelectorAll("h3, p, dl, li, a, button"),
            // The device frames, not the long pictures they cut.
            ...[...panel.querySelectorAll("img")].flatMap((img) =>
              img.parentElement?.parentElement
                ? [img.parentElement.parentElement]
                : [],
            ),
          ].map((el) => el.getBoundingClientRect());
          const bar = document.querySelector("nav")?.getBoundingClientRect();
          return {
            top: Math.min(...parts.map((box) => box.top)),
            bottom: Math.max(...parts.map((box) => box.bottom)),
            right: Math.max(...parts.map((box) => box.right)),
            bar: bar?.bottom ?? 0,
          };
        });
        expect(edges.top, id).toBeGreaterThan(edges.bar);
        expect(edges.bottom, id).toBeLessThanOrEqual(height);
        expect(edges.right, id).toBeLessThanOrEqual(width);
      }
    });
  }
});

test.describe("not pinned", () => {
  for (const [label, viewport] of [
    ["at 390 px", PHONE],
    ["in a short window", SHORT],
  ] as const) {
    for (const [name, id] of LONG_PAGES) {
      test(`${name} moves as it passes ${label}`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto("/");
        const height = await panelHeight(page, id);
        expect(height).toBeLessThan(viewport.height * 1.5);
        // Just coming into view: still at the top of the page.
        await placeFrames(page, id, 0.9);
        await page.waitForTimeout(500);
        expect(await moved(page, id)).toBe(0);
        const seen: number[] = [];
        for (const share of [0.45, 0.3]) {
          await placeFrames(page, id, share);
          await expect
            .poll(() => moved(page, id))
            .toBeGreaterThan((seen.at(-1) ?? 0) + 0.05);
          seen.push(await moved(page, id));
        }
        expect(seen.at(-1)).toBeLessThan(1);
        // The end shows before the frames leave.
        const last = await longPage(page, id).evaluate((img) => {
          const frame = img.parentElement?.parentElement;
          return -(frame?.clientHeight ?? 0) / 2 / window.innerHeight;
        });
        await placeFrames(page, id, last);
        await expect.poll(() => moved(page, id)).toBeCloseTo(1, 2);
        expect(await panelHeight(page, id)).toBe(height);
      });
    }
  }

  test("the motion loads only when the panel comes near", async ({ page }) => {
    await page.setViewportSize(PHONE);
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(request.url());
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const atTop = scripts.length;
    await placeFrames(page, "work-legacy-trivia", 0.5);
    await expect.poll(() => scripts.length).toBeGreaterThan(atTop);
  });

  test("Arnio: buttons swap the screen without scrolling", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");
    await button(page, "Inbox").scrollIntoViewIfNeeded();
    const height = await panelHeight(page, "work-arnio");
    for (const index of [2, 1, 3, 0]) {
      await button(page, SCREENS[index] ?? "").click();
      await expectScreen(page, index);
      expect(await panelHeight(page, "work-arnio")).toBe(height);
    }
    await button(page, "Admin").focus();
    await page.keyboard.press("Enter");
    await expectScreen(page, 3);
  });

  for (const viewport of [WIDE, PHONE]) {
    test(`reduced motion at ${viewport.width} px: still, and complete`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      for (const [, id] of LONG_PAGES) {
        await placeFrames(page, id, 0.3);
        await page.waitForTimeout(500);
        expect(await moved(page, id)).toBe(0);
      }
      await button(page, "Analytics").click();
      await expectScreen(page, 1);
    });
  }

  for (const viewport of [WIDE, PHONE]) {
    test(`no JavaScript at ${viewport.width} px: first screen, all texts`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        javaScriptEnabled: false,
        viewport,
      });
      const page = await context.newPage();
      await page.goto("/");
      for (const panel of [trivia(page), arnio(page), nimbu(page)]) {
        expect((await panel.boundingBox())?.height).toBeLessThan(1300);
      }
      await expect(arnio(page).getByRole("button")).toHaveCount(0);
      for (const text of SCREENS) {
        await expect(
          arnio(page).getByText(`${text}:`, { exact: true }),
        ).toBeVisible();
      }
      await expect(arnio(page).getByRole("img")).toHaveAccessibleName(
        "Arnio Inbox screen",
      );
      for (const panel of [trivia(page), nimbu(page)])
        await expect(panel.getByRole("img")).toHaveCount(2);
      await context.close();
    });
  }
});

test("links open the live sites in a new tab and say so", async ({ page }) => {
  await page.goto("/");
  for (const [name, href] of [
    ["Visit pairpel.com", "https://pairpel.com"],
    ["Visit Nimbu", "https://nimbu-web.vercel.app"],
  ] as const) {
    const link = page.getByRole("link", {
      name: `${name} (opens in a new tab)`,
      exact: true,
    });
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveAttribute("target", "_blank");
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
  for (const [panel, href] of [
    [trivia(page), "/work/legacy-trivia"],
    [arnio(page), "/work/arnio"],
  ] as const) {
    await expect(
      panel.getByRole("link", { name: "Read the case study" }),
    ).toHaveAttribute("href", href);
  }
  await expect(nimbu(page).getByRole("link")).toHaveCount(1);
});

test("text, line, focus ring, tools and key walls follow the panel", async ({
  page,
}) => {
  await page.goto("/");
  for (const [panel, text, edge] of [
    [trivia(page), "--white", "--edge"],
    [arnio(page), "--white", "--edge"],
    [nimbu(page), "--ink", "--nimbu-edge"],
  ] as const) {
    // A real Tab press, so that the browser shows the ring.
    await panel.getByRole("link").first().focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    const seen = await panel.evaluate(
      (el, [textToken, edgeToken]) => {
        const resolve = (token: string) => {
          const probe = document.createElement("span");
          probe.style.color = `var(${token})`;
          document.body.append(probe);
          const { color } = getComputedStyle(probe);
          probe.remove();
          return color;
        };
        const style = (selector: string) => {
          const part = el.querySelector(selector);
          if (!part) throw new Error(`No ${selector}`);
          return getComputedStyle(part);
        };
        const link = el.querySelector("a[target=_blank]");
        return {
          text: resolve(textToken),
          edge: resolve(edgeToken),
          heading: style("h3").color,
          fact: style("dd").color,
          line: style("dl").borderTopColor,
          ring: style("a:focus-visible").outlineColor,
          tools: [...el.querySelectorAll('[aria-label="Built with"] li')].map(
            (tool) => getComputedStyle(tool).color,
          ),
          live: link && getComputedStyle(link, "::after").backgroundColor,
        };
      },
      [text, edge] as const,
    );
    for (const part of ["heading", "fact", "line", "ring"] as const)
      expect(seen[part], part).toBe(seen.text);
    expect(seen.tools.length).toBeGreaterThan(0);
    for (const colour of seen.tools) expect(colour).toBe(seen.text);
    if (seen.live !== null) expect(seen.live).toContain(seen.edge);
  }
});

test("headings: h2, then three h3", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.locator(
      ":is(#work, #work-legacy-trivia, #work-arnio, #work-nimbu) :is(h1, h2, h3, h4)",
    ),
  ).toHaveText(["Selected work", "Legacy Trivia", "Arnio", "Nimbu"]);
  await expect(page.locator("#work h2")).toHaveCount(1);
});

test("every picture is lazy, loads, and has its true proportions", async ({
  page,
}) => {
  await page.goto("/");
  const pictures = page.locator("[id^=work] img");
  await expect(pictures).toHaveCount(8);
  for (const picture of await pictures.all()) {
    await expect(picture).toHaveAttribute("loading", "lazy");
    await picture.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await expect
      .poll(() => picture.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
    const [real, said] = await picture.evaluate((el: HTMLImageElement) => [
      el.naturalWidth / el.naturalHeight,
      Number(el.getAttribute("width")) / Number(el.getAttribute("height")),
    ]);
    expect(Math.abs((real ?? 0) / (said ?? 1) - 1)).toBeLessThan(0.02);
  }
});

for (const width of [1440, 1024, 820, 390, 320]) {
  test(`nothing overflows at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await hideKeyWalls(page);
    const layout = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth - window.innerWidth,
      cut: [
        ...document.querySelectorAll(
          "[id^=work] :is(h2, h3, p, dd, li, a, button)",
        ),
      ]
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .filter((el) => getComputedStyle(el).display !== "inline")
        .map((el) => el.textContent),
    }));
    expect(layout.page).toBeLessThanOrEqual(0);
    expect(layout.cut).toEqual([]);
    for (const name of SCREENS) {
      const box = await button(page, name).boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width);
    }
  });
}

for (const viewport of [WIDE, PHONE]) {
  test(`layout shift stays low at ${viewport.width}px, also after a reload`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      const totals = window as Window & { shift?: number };
      totals.shift = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const { value } = entry as PerformanceEntry & { value: number };
          totals.shift = (totals.shift ?? 0) + value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    const shift = () =>
      page.evaluate(() => (window as Window & { shift?: number }).shift);

    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < height; y += viewport.height / 2) {
      await page.evaluate(
        (top) => window.scrollTo({ top, behavior: "instant" }),
        y,
      );
      await page.waitForTimeout(60);
    }
    expect(await shift()).toBeLessThan(0.05);
    // Resized pictures have whole-pixel sizes, so their proportions differ by a
    // fraction of a pixel from the declared ones. The sum can round up by one.
    const loaded = await page.evaluate(() => document.body.scrollHeight);
    expect(Math.abs(loaded - height)).toBeLessThanOrEqual(1);

    await button(page, "Inbox").scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const before = await page.evaluate(() => window.scrollY);
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    expect(await shift()).toBeLessThan(0.05);
    const after = await page.evaluate(() => window.scrollY);
    expect(Math.abs(after - before)).toBeLessThanOrEqual(2);
  });
}

for (const viewport of [WIDE, PHONE]) {
  test(`axe: no violations at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await button(page, "Inbox").scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    const results = await new AxeBuilder({ page })
      .include("[id^=work]")
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

for (const [width, rows] of [
  [430, 1],
  [390, 1],
  [389, 2],
  [320, 2],
] as const) {
  test(`the Arnio buttons stand in ${rows} full row(s) at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const tops = await arnio(page)
      .getByRole("group")
      .evaluate((el) =>
        [...el.children].map((key) => (key as HTMLElement).offsetTop),
      );
    expect(new Set(tops).size).toBe(rows);
    // Never one alone on the last row.
    expect(tops.filter((top) => top === tops.at(-1))).toHaveLength(4 / rows);
  });
}
