import { expect, test, type Locator, type Page } from "@playwright/test";

// The look and the touch of a key (ADR-037). 3D is off: this is about the page.
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const SIZES = [
  [1440, 900],
  [390, 844],
  [320, 640],
] as const;

const main = (page: Page) => page.getByRole("main");
const heroKey = (page: Page) =>
  main(page).getByRole("link", { name: "See the work" });
const choice = (page: Page, name: string) =>
  main(page).locator("label.keycap").filter({ hasText: name });

async function open(page: Page, path = "/") {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}

/** How far the face is down, and where the walls stand on the screen. */
function state(key: Locator) {
  return key.evaluate((el) => {
    const y = (value: string) => parseFloat(value.split(" ")[1] ?? "0");
    const down = y(getComputedStyle(el).translate);
    const walls = getComputedStyle(el, "::after");
    return {
      down,
      base: el.getBoundingClientRect().bottom + y(walls.translate),
    };
  });
}

/** Every visible key with the box of its walls. */
function keyBoxes(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".keycap")]
      .filter((el) => el.offsetParent !== null || el.closest("header"))
      .filter((el) => el.checkVisibility({ visibilityProperty: true }))
      .filter((el) => el.offsetWidth > 1)
      .map((el) => {
        const box = el.getBoundingClientRect();
        const walls = getComputedStyle(el, "::after");
        const shift = parseFloat(walls.translate.split(" ")[1] ?? "0");
        return {
          name: el.textContent ?? "",
          inBar: el.closest("header") !== null,
          // Panels start outside the window and slide in.
          inPanel: el.closest("#services li") !== null,
          left: box.left + parseFloat(walls.left),
          right: box.right - parseFloat(walls.right),
          top: box.top + shift + parseFloat(walls.top),
          bottom: box.bottom + shift - parseFloat(walls.bottom),
        };
      }),
  );
}

for (const [width, height] of SIZES) {
  test(`walls touch no other key and stay inside the gutter at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    const gutter = await main(page)
      .locator("section#faq")
      .evaluate((el) => {
        const title = el.querySelector("h2");
        return title?.getBoundingClientRect().left ?? 0;
      });
    const boxes = await keyBoxes(page);
    expect(boxes.length).toBeGreaterThan(20);
    for (const box of boxes) {
      expect(box.bottom - box.top, box.name).toBeGreaterThanOrEqual(44);
      if (box.inBar || box.inPanel) continue;
      expect(box.left, box.name).toBeGreaterThanOrEqual(gutter - 0.5);
      expect(box.right, box.name).toBeLessThanOrEqual(width - gutter + 0.5);
    }
    const page_ = boxes.filter(({ inBar }) => !inBar);
    page_.forEach((a, i) =>
      page_.slice(i + 1).forEach((b) => {
        const apart =
          a.right < b.left ||
          b.right < a.left ||
          a.bottom < b.top ||
          b.bottom < a.top;
        expect(apart, `${a.name} / ${b.name}`).toBe(true);
      }),
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });

  test(`hero keys share a row, the bar holds its key and ring at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    const first = await main(page)
      .getByRole("link", { name: "Start a project" })
      .first()
      .boundingBox();
    expect((await heroKey(page).boundingBox())?.y).toBe(first?.y);

    const bar = page.getByRole("navigation", { name: "Main" });
    const barBox = await bar.boundingBox();
    expect(barBox?.height).toBe(56);
    const items = await bar
      .locator("a:visible, button:visible")
      .evaluateAll((all) =>
        all.map((el) => {
          const box = el.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(el);
          return {
            left: box.left,
            right: box.right,
            lines: range.getClientRects().length,
          };
        }),
      );
    items.forEach((item, i) => {
      expect(item.lines).toBe(1);
      const next = items[i + 1];
      if (next) expect(item.right).toBeLessThanOrEqual(next.left);
    });
    // The ring is 6 px around the walls: 3 px of room and 3 px wide.
    const key = (await keyBoxes(page)).find(({ inBar }) => inBar);
    if (!key || !barBox) throw new Error("No key in the bar");
    expect(key.top - 6).toBeGreaterThanOrEqual(barBox.y);
    expect(key.bottom + 6).toBeLessThanOrEqual(barBox.y + barBox.height);
    expect(key.right + 6).toBeLessThanOrEqual(barBox.x + barBox.width);
  });
}

test.describe("with a mouse", () => {
  test.skip(({ isMobile }) => isMobile, "Touch has no hover");

  test("a key sinks under the pointer, then all the way; the base and the page stand still", async ({
    page,
  }) => {
    await open(page);
    const key = heroKey(page);
    const box = await key.boundingBox();
    if (!box) throw new Error("No key");
    const height = () => page.evaluate(() => document.body.scrollHeight);
    const before = { ...(await state(key)), page: await height() };
    expect(before.down).toBe(0);

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect.poll(async () => (await state(key)).down).toBe(4);
    await page.mouse.down();
    await expect.poll(async () => (await state(key)).down).toBe(7);
    expect((await state(key)).base).toBeCloseTo(before.base, 1);
    expect(await height()).toBe(before.page);
    await page.mouse.move(5, 300);
    await page.mouse.up();
    await expect.poll(async () => (await state(key)).down).toBe(0);
  });

  test("the pointer on the top edge does not make a key flicker", async ({
    page,
  }) => {
    await open(page);
    const key = heroKey(page);
    const box = await key.boundingBox();
    if (!box) throw new Error("No key");
    await page.mouse.move(box.x + box.width / 2, box.y + 0.5);
    const hovered = await key.evaluate(async (el) => {
      const seen: boolean[] = [];
      for (let i = 0; i < 30; i += 1) {
        await new Promise(requestAnimationFrame);
        seen.push(el.matches(":hover"));
      }
      return seen;
    });
    expect(hovered).not.toContain(false);
    expect((await state(key)).down).toBe(4);
  });

  test("a key that is down stays down under the pointer", async ({ page }) => {
    await open(page);
    const key = choice(page, "Web app");
    await expect.poll(async () => (await state(key)).down).toBe(5);
    await key.hover();
    await page.waitForTimeout(200);
    expect((await state(key)).down).toBe(5);
  });

  test("a key that is switched off does not move", async ({ page }) => {
    await open(page);
    const key = heroKey(page);
    await key.evaluate((el) => {
      el.setAttribute("aria-disabled", "true");
      el.addEventListener("click", (event) => event.preventDefault());
    });
    await key.hover({ force: true });
    await page.mouse.down();
    await page.waitForTimeout(200);
    expect((await state(key)).down).toBe(0);
    await page.mouse.up();
  });

  test("focus on a radio: one ring, around the walls of its key", async ({
    page,
  }) => {
    await open(page);
    await main(page).locator("input[type=radio]:checked").first().focus();
    await page.keyboard.press("ArrowRight");
    const rings = await choice(page, "Dashboard").evaluate((el) => ({
      label: getComputedStyle(el).outlineStyle,
      walls: getComputedStyle(el, "::after").outlineStyle,
      width: getComputedStyle(el, "::after").outlineWidth,
      offset: getComputedStyle(el, "::after").outlineOffset,
      // An invisible point: its own ring cannot be seen.
      radio: getComputedStyle(el.querySelector("input") ?? el).opacity,
    }));
    expect(rings).toEqual({
      label: "none",
      walls: "solid",
      width: "3px",
      offset: "3px",
      radio: "0",
    });
  });
});

test("reduced motion: the state changes without a transition", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  const times = await page
    .locator(".keycap")
    .evaluateAll((all) =>
      all.flatMap((el) => [
        getComputedStyle(el).transitionDuration,
        getComputedStyle(el, "::after").transitionDuration,
      ]),
    );
  expect(new Set(times)).toEqual(new Set(["0s"]));
  await choice(page, "Dashboard").click();
  expect((await state(choice(page, "Dashboard"))).down).toBe(5);
  expect((await state(choice(page, "Web app"))).down).toBeLessThan(5);
});

test("touch: a key comes back up after a tap", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Touch only");
  await open(page);
  const key = main(page).getByRole("button", { name: "Copy the email" });
  await key.tap();
  await page.waitForTimeout(300);
  expect((await state(key)).down).toBe(0);
});

test("the answer of a pressed key does not change its size", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-write"]);
  await open(page);
  const key = main(page).getByRole("button", { name: /^(Copy the|Copied)/ });
  const size = () =>
    key.evaluate((el: HTMLElement) => [el.offsetWidth, el.offsetHeight]);
  const before = await size();
  await key.click();
  await expect(key).toHaveText("Copied");
  expect(await size()).toEqual(before);
});
