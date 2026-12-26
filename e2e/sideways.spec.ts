import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { scrollSideways } from "./sideways";

// Both sections cover the keyboard, so 3D is off (ADR-024).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const SECTIONS = [
  ["services", "Services", ["Web app", "Dashboard", "Website", "Voice"]],
  ["process", "Steps", ["Talk", "Scope", "Build", "Launch"]],
] as const;
const LINKS = [
  "See Legacy Trivia",
  "See Arnio",
  "See Nimbu",
  "Ask me about it",
];

const section = (page: Page, id: string) => page.locator(`section#${id}`);
const key = (page: Page, id: string, name: string) =>
  section(page, id).getByRole("button", { name, exact: true });
const down = (page: Page, id: string) =>
  section(page, id).locator('button[aria-pressed="true"]');

async function open(page: Page, path = "/") {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}

/** What is cut, or lies under the header or the keys, and where the track ends. */
function look(page: Page, id: string) {
  return section(page, id).evaluate((el) => {
    const box = (node: Element) => node.getBoundingClientRect();
    const keys = box(el.querySelector("[role=group]") ?? el);
    const bar = box(document.querySelector("nav") ?? el);
    const parts = [...el.querySelectorAll("h2, h3, p, a, li img, [data-art]")];
    return {
      stage: box(el.firstElementChild ?? el).top,
      keysBottom: keys.bottom,
      bad: parts
        .filter((part) => {
          const { top, bottom } = box(part);
          const card = part.closest("li");
          const floor = Math.min(keys.top, card ? box(card).bottom : keys.top);
          return top < bar.bottom || bottom > floor;
        })
        .map((part) => part.textContent || part.tagName),
      first: box(el.querySelector("h2") ?? el).left,
      last: box([...el.querySelectorAll("li")].at(-1) ?? el).right,
      gutter: parseFloat(
        getComputedStyle(el.firstElementChild?.firstElementChild ?? el)
          .paddingLeft,
      ),
      pictures: [...el.querySelectorAll("li img")].map(
        (img) => box(img).height,
      ),
      gaps: [...el.querySelectorAll("li")].flatMap((step) => {
        const art = step.querySelector("[data-art]");
        const name = step.querySelector("h3");
        return art && name ? [box(name).top - box(art).bottom] : [];
      }),
      page: document.documentElement.scrollWidth - window.innerWidth,
      width: document.documentElement.clientWidth,
    };
  });
}

for (const [width, height, screen] of [
  [1440, 900, 900],
  [1920, 1080, 1080],
  [1366, 640, 768],
  [1024, 768, 768],
  [821, 560, 768],
  [1366, 500, 768],
  [821, 500, 768],
  [820, 1180, 1180],
  [390, 844, 844],
  [412, 785, 915],
  [390, 660, 844],
  [375, 628, 667],
  [375, 553, 667],
  [360, 640, 640],
  [360, 560, 640],
  [360, 512, 640],
] as const) {
  test.describe(`pinned at ${width} x ${height}`, () => {
    test.use({
      viewport: { width, height },
      screen: { width, height: screen },
    });

    test("everything fits, from gutter to gutter", async ({ page }) => {
      await open(page);
      for (const [id, , names] of SECTIONS) {
        for (const share of [0, 0.5, 1]) {
          await scrollSideways(page, id, share);
          const seen = await look(page, id);
          expect(Math.abs(seen.stage), id).toBeLessThan(1);
          expect(seen.keysBottom, id).toBeLessThanOrEqual(height);
          expect(seen.bad, `${id} at ${share}`).toEqual([]);
          expect(seen.page).toBeLessThanOrEqual(0);
          // The iPhone SE with its bars: the least that still looks right.
          const small = height === 553;
          for (const picture of seen.pictures)
            expect(picture).toBeGreaterThanOrEqual(small ? 100 : 50);
          for (const gap of seen.gaps)
            expect(gap).toBeGreaterThanOrEqual(small ? 16 : 7);
          if (share === 0)
            expect(Math.abs(seen.first - seen.gutter)).toBeLessThan(1);
          if (share === 1)
            expect(Math.abs(seen.last - seen.width + seen.gutter)).toBeLessThan(
              1.5,
            );
        }
        await expect(down(page, id)).toHaveText(names[3]);
      }
    });
  });
}

for (const [label, viewport, reducedMotion] of [
  ["320 x 640", { width: 320, height: 640 }, "no-preference"],
  ["844 x 390", { width: 844, height: 390 }, "no-preference"],
  ["1366 x 490", { width: 1366, height: 490 }, "no-preference"],
  ["a screen of 375 x 620", { width: 375, height: 620 }, "no-preference"],
  ["reduced motion", { width: 1440, height: 900 }, "reduce"],
  ["reduced motion, phone", { width: 390, height: 844 }, "reduce"],
] as const) {
  test(`plain row: ${label}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion });
    await open(page);
    for (const [id, name] of SECTIONS) {
      await expect(section(page, id).getByRole("button")).toHaveCount(0);
      const row = section(page, id).getByRole("region", { name });
      const size = await row.evaluate((el) => ({
        wide: el.scrollWidth - el.clientWidth,
        tall: el.scrollHeight - el.clientHeight,
        cut: [
          ...[...el.querySelectorAll("li")].filter(
            (part) => part.scrollHeight > part.clientHeight + 1,
          ),
          ...[...el.querySelectorAll("h3, p")].filter(
            (part) => part.scrollWidth > part.clientWidth + 1,
          ),
        ].map((part) => part.textContent),
        page: document.documentElement.scrollWidth - window.innerWidth,
      }));
      expect(size.wide).toBeGreaterThan(100);
      expect(size.tall).toBeLessThanOrEqual(0);
      expect(size.cut).toEqual([]);
      expect(size.page).toBeLessThanOrEqual(0);
      await row.focus();
      await page.keyboard.press("ArrowRight");
      await expect
        .poll(() => row.evaluate((el) => el.scrollLeft))
        .toBeGreaterThan(20);
    }
  });
}

test("the scroll moves the row about 1:1, and only as a whole", async ({
  page,
}) => {
  await open(page);
  for (const [id] of SECTIONS) {
    const place = () =>
      section(page, id).evaluate((el) => ({
        y: window.scrollY,
        x: [...el.querySelectorAll("h2, h3, p")].map(
          (part) => part.getBoundingClientRect().left,
        ),
      }));
    await scrollSideways(page, id, 0.2);
    const before = await place();
    await scrollSideways(page, id, 0.6);
    const after = await place();
    const moved = before.x.map((x, i) => x - (after.x[i] ?? 0));
    expect(Math.max(...moved) - Math.min(...moved)).toBeLessThan(1);
    expect((moved[0] ?? 0) / (after.y - before.y)).toBeCloseTo(1, 1);
  }
});

test("a key brings its panel to the middle, and goes down", async ({
  page,
}) => {
  await open(page);
  for (const [id, , names] of SECTIONS) {
    await scrollSideways(page, id, 0);
    await expect(down(page, id)).toHaveCount(0);
    for (const index of [2, 1, 3, 0]) {
      const name = names[index] ?? "";
      await key(page, id, name).click();
      await expect(down(page, id)).toHaveText(name, { timeout: 10_000 });
      if (index === 0 || index === 3) continue;
      const off = () =>
        section(page, id)
          .locator("li")
          .nth(index)
          .evaluate((el) => {
            const { left, width } = el.getBoundingClientRect();
            const middle = document.documentElement.clientWidth / 2;
            return Math.abs(left + width / 2 - middle);
          });
      await expect.poll(off).toBeLessThan(2);
    }
  }
});

test("the current panel survives a resize and Back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await key(page, "services", "Website").click();
  await expect(down(page, "services")).toHaveText("Website");
  await page.waitForTimeout(1_200);
  await page.setViewportSize({ width: 1300, height: 800 });
  await expect(down(page, "services")).toHaveCount(1);

  await key(page, "services", "Dashboard").click();
  await expect(down(page, "services")).toHaveText("Dashboard");
  await page.waitForTimeout(1_200);
  await page.getByRole("link", { name: "See Arnio" }).click();
  await expect(page).toHaveURL("/work/arnio");
  await page.goBack();
  await expect(down(page, "services")).toHaveText("Dashboard");
  await expect(page.getByRole("link", { name: "See Arnio" })).toBeInViewport({
    ratio: 1,
  });
});

test("#services: from the header, by address and after Back", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const landed = async () => {
    await expect
      .poll(() =>
        section(page, "services").evaluate(
          (el) => el.getBoundingClientRect().top,
        ),
      )
      .toBeCloseTo(0, 0);
    await expect(
      section(page, "services").getByRole("heading", { level: 2 }),
    ).toBeInViewport({ ratio: 1 });
  };
  await open(page, "/#services");
  await landed();
  await open(page);
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Services" })
    .click();
  await landed();
  await page.waitForTimeout(600);
  await page
    .getByRole("link", { name: "See Legacy Trivia" })
    .evaluate((el: HTMLElement) => el.click());
  await expect(page).toHaveURL("/work/legacy-trivia");
  await page.goBack();
  await landed();
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`Tab and Shift+Tab always show the focused link at ${viewport.width}px`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "Keyboard navigation is a desktop concern");
    test.slow();
    await page.setViewportSize(viewport);
    await open(page);
    const link = (name: string) =>
      section(page, "services").getByRole("link", { name });
    const shown = async (name: string) => {
      await expect(link(name)).toBeFocused();
      await expect(link(name)).toBeInViewport({ ratio: 1, timeout: 5_000 });
    };
    await page.getByRole("main").getByText("See the work").focus();
    await page.keyboard.press("Tab");
    for (const name of LINKS) {
      await page.keyboard.press("Tab");
      await shown(name);
    }
    for (const name of [...LINKS].reverse().slice(1)) {
      await page.keyboard.press("Shift+Tab");
      await shown(name);
    }
    // Faster than the row glides: the last one focused wins.
    for (const press of ["Tab", "Tab", "Tab", "Shift+Tab"]) {
      await page.keyboard.press(press);
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(1_500);
    await shown("See Nimbu");
    // Back into the section from below.
    await page
      .getByRole("link", { name: "Read the case study" })
      .first()
      .focus();
    for (let i = 0; i < 5; i += 1) await page.keyboard.press("Shift+Tab");
    await shown("Ask me about it");
  });
}

test.describe("swipe", () => {
  test.skip(({ isMobile }) => !isMobile, "Touch only");
  test.use({ viewport: { width: 390, height: 844 } });

  /** One finger, through the browser's own touch handling. */
  async function swipe(page: Page, dx: number, dy: number) {
    const client = await page.context().newCDPSession(page);
    const from = { x: 195 - dx / 2, y: 420 - dy / 2 };
    const send = (type: string, touchPoints: { x: number; y: number }[]) =>
      client.send("Input.dispatchTouchEvent", {
        type: type as "touchStart",
        touchPoints,
      });
    await send("touchStart", [from]);
    for (let i = 1; i <= 8; i += 1) {
      await send("touchMove", [
        { x: from.x + (dx * i) / 8, y: from.y + (dy * i) / 8 },
      ]);
      await page.waitForTimeout(16);
    }
    await send("touchEnd", []);
    await client.detach();
  }

  test("a clear sideways swipe goes one panel on or back", async ({ page }) => {
    await open(page);
    for (const [id, , names] of SECTIONS) {
      await scrollSideways(page, id, 0);
      for (const name of [names[0], names[1]]) {
        await swipe(page, -160, 12);
        await expect(down(page, id)).toHaveText(name);
        await page.waitForTimeout(1_200);
      }
      await swipe(page, 160, -12);
      await expect(down(page, id)).toHaveText(names[0]);
      await page.waitForTimeout(1_200);
      // Back to the heading, and no further.
      await swipe(page, 160, 0);
      await expect(down(page, id)).toHaveCount(0);
      await page.waitForTimeout(1_200);
      const top = await page.evaluate(() => window.scrollY);
      await swipe(page, 160, 0);
      await page.waitForTimeout(800);
      expect(
        Math.abs((await page.evaluate(() => window.scrollY)) - top),
      ).toBeLessThan(3);
    }
  });

  test("a slanted vertical swipe only scrolls the page", async ({ page }) => {
    await open(page);
    await key(page, "services", "Dashboard").tap();
    await expect(down(page, "services")).toHaveText("Dashboard");
    await page.waitForTimeout(1_200);
    const top = await page.evaluate(() => window.scrollY);
    await swipe(page, -50, -90);
    await page.waitForTimeout(1_000);
    const moved = (await page.evaluate(() => window.scrollY)) - top;
    // The finger's own way and a little inertia, not the way to the next panel.
    expect(moved).toBeGreaterThan(20);
    expect(moved).toBeLessThan(170);
  });

  test("a tap on a link still opens it", async ({ page }) => {
    await open(page);
    await key(page, "services", "Dashboard").tap();
    await expect(down(page, "services")).toHaveText("Dashboard");
    await page.waitForTimeout(1_200);
    await page.getByRole("link", { name: "See Arnio" }).tap();
    await expect(page).toHaveURL("/work/arnio");
  });
});

for (const [width, height] of [
  [1920, 1080],
  [1440, 900],
  [1024, 768],
  [390, 844],
  [320, 640],
] as const) {
  test(`the cable meets every drawing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    const { arts, ends } = await section(page, "process").evaluate((el) => {
      const middle = (node: Element) => {
        const { left, top, width: w, height: h } = node.getBoundingClientRect();
        return { x: left + w / 2, y: top + h / 2 };
      };
      return {
        arts: [...el.querySelectorAll("[data-art]")].map(middle),
        ends: [...el.querySelectorAll("[data-cable]")].map((piece) => {
          const { left, right, top, height: h } = piece.getBoundingClientRect();
          return { left, right, y: top + h / 2 };
        }),
      };
    });
    expect(ends).toHaveLength(4);
    ends.forEach((end, index) => {
      // Piece 0 ends at the first drawing; the others start at the one before.
      expect(end.right).toBeCloseTo(arts[index]?.x ?? 0, 0);
      expect(end.y).toBeCloseTo(arts[index]?.y ?? 0, 0);
      if (index > 0) expect(end.left).toBeCloseTo(arts[index - 1]?.x ?? 0, 0);
    });
  });
}

test("little layout shift, and every picture is there in time", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const totals = window as Window & { shift?: number };
    totals.shift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        totals.shift =
          (totals.shift ?? 0) +
          (entry as PerformanceEntry & { value: number }).value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await open(page);
  // Not one of them has been in view yet.
  await expect
    .poll(() =>
      section(page, "services")
        .locator("img")
        .evaluateAll((all) =>
          all.map((img) => (img as HTMLImageElement).naturalWidth > 0),
        ),
    )
    .toEqual([true, true, true, true]);
  for (const [id] of SECTIONS)
    for (const share of [0, 0.25, 0.5, 0.75, 1])
      await scrollSideways(page, id, share);
  expect(
    await page.evaluate(() => (window as Window & { shift?: number }).shift),
  ).toBeLessThan(0.05);
});

for (const share of [0, 0.5, 1]) {
  test(`axe: no violations at ${share}`, async ({ page }) => {
    await open(page);
    for (const [id] of SECTIONS) {
      await scrollSideways(page, id, share);
      const results = await new AxeBuilder({ page })
        .include(`section#${id}`)
        .analyze();
      expect(results.violations).toEqual([]);
    }
  });
}
