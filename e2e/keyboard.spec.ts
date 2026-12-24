import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { slowFrames } from "./slowFrames";

/** Without a GPU the keyboard is drawn in software, which is slow to start. */
const WEBGL = { timeout: 45_000 };

const host = (page: Page) => page.locator("main > [data-status]");
const canvas = (page: Page) => page.locator("main canvas");
const poster = (page: Page) => page.getByTestId("keyboard-poster");
const word = (page: Page) => page.locator("main [aria-hidden] span.block");
const pause = (page: Page) =>
  page.getByRole("button", { name: "Pause the changing word" });

test.beforeEach(async ({ page }) => {
  test.slow();
  await slowFrames(page);
});

async function live(page: Page) {
  await expect(host(page)).toHaveAttribute("data-status", "live", WEBGL);
}
function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}
const scrollToSection = (page: Page, id: string) =>
  page.evaluate(
    (sectionId) =>
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: "instant" }),
    id,
  );
const background = (page: Page, id: string) =>
  page
    .locator(`section#${id}`)
    .evaluate((el) => getComputedStyle(el).backgroundColor);
const NIGHT = "rgb(18, 19, 21)";
const CLEAR = "rgba(0, 0, 0, 0)";

test.describe("keyboard", () => {
  test("LCP is hero text, also after the word changes, with no shift", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const seen = { lcp: "", shift: 0 };
      Object.assign(window, { seen });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const { element } = entry as PerformanceEntry & { element?: Element };
          seen.lcp = element?.closest("[data-keyboard=hero]")
            ? `hero ${element.tagName}`
            : `other ${element?.tagName}`;
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          seen.shift += (entry as PerformanceEntry & { value: number }).value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/");
    await expect(word(page)).toHaveText("dashboards", { timeout: 15_000 });
    const seen = await page.evaluate(
      () =>
        (window as unknown as { seen: { lcp: string; shift: number } }).seen,
    );
    expect(seen.lcp).toMatch(/^hero (SPAN|P)$/);
    expect(seen.shift).toBeLessThan(0.05);
  });

  test("is live, hidden from assistive tech, and shows on its sections", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto("/");
    await live(page);
    await expect(canvas(page)).toHaveCount(1);
    await expect(host(page)).toHaveAttribute("aria-hidden", "true");
    await expect(poster(page)).toHaveCount(0);
    // This window is too small to pin the stack, which is then opaque.
    expect(await background(page, "contact")).toBe(CLEAR);
    for (const id of ["services", "work", "stack", "about", "faq"]) {
      expect(await background(page, id)).not.toBe(CLEAR);
    }
    for (const id of ["stack", "about", "contact"]) {
      await scrollToSection(page, id);
    }
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('clicking the "Let\'s talk" key scrolls to contact', async ({
    page,
  }) => {
    // Keys are in place from the first frame, and the jump is instant.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await live(page);
    // The middle of the key: its back edge belongs to the key behind it.
    const at = { x: 533, y: 372 };
    await expect(async () => {
      await page.mouse.move(at.x - 1, at.y);
      await page.mouse.move(at.x, at.y);
      expect(await page.evaluate(() => document.body.style.cursor)).toBe(
        "pointer",
      );
    }).toPass(WEBGL);
    await page.mouse.click(at.x, at.y);
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.locator("section#contact")).toBeInViewport(WEBGL);
  });

  test("reduced motion: keyboard shows, first word stays, no Pause", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await live(page);
    await page.waitForTimeout(3_500);
    await expect(word(page)).toHaveText("web apps");
    await expect(pause(page)).toHaveCount(0);
  });

  test("leaving and returning brings it back without errors", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto("/");
    await live(page);
    await page.goto("about:blank");
    await page.goBack();
    await live(page);
    await expect(canvas(page)).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test("a resize that changes nothing does not clear the canvas", async ({
    page,
  }) => {
    await page.goto("/");
    await live(page);
    const writes = await canvas(page).evaluate(async (el) => {
      let count = 0;
      const observer = new MutationObserver((list) => (count += list.length));
      observer.observe(el, { attributeFilter: ["width", "height"] });
      for (let i = 0; i < 5; i += 1) window.dispatchEvent(new Event("resize"));
      await new Promise((resolve) => setTimeout(resolve, 100));
      observer.disconnect();
      return count;
    });
    expect(writes).toBe(0);
  });
});

test.describe("drawing only when needed", () => {
  type Counters = { draws: number; frames: number };

  /** Counts WebGL draws and requested animation frames. */
  async function count(page: Page) {
    await page.addInitScript(() => {
      const counters = { draws: 0, frames: 0 };
      Object.assign(window, { counters });
      const gl = WebGL2RenderingContext.prototype;
      const { drawElements, drawArrays } = gl;
      gl.drawElements = function (...args) {
        counters.draws += 1;
        drawElements.apply(this, args);
      };
      gl.drawArrays = function (...args) {
        counters.draws += 1;
        drawArrays.apply(this, args);
      };
      const request = window.requestAnimationFrame;
      window.requestAnimationFrame = (callback) => {
        counters.frames += 1;
        return request(callback);
      };
    });
  }
  const read = (page: Page) =>
    page.evaluate(() => ({
      ...(window as unknown as { counters: Counters }).counters,
    }));

  /** Waits for a full second in which nothing was drawn. */
  async function expectIdle(page: Page) {
    await expect(async () => {
      const before = await read(page);
      await page.waitForTimeout(1_000);
      expect((await read(page)).draws).toBe(before.draws);
    }).toPass({ timeout: 60_000 });
  }

  test("sleeps after the keys land, and the pointer wakes it", async ({
    page,
  }) => {
    await count(page);
    await page.goto("/");
    await pause(page).click();
    await live(page);
    await expectIdle(page);

    const asleep = await read(page);
    await page.mouse.move(300, 300);
    await expect
      .poll(async () => (await read(page)).draws, WEBGL)
      .toBeGreaterThan(asleep.draws);
    await expectIdle(page);
  });

  test("asleep, it does not even ask for frames; a press and scrolling wake it", async ({
    page,
  }) => {
    await count(page);
    // Without motion nothing else on the page asks for frames.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await live(page);
    await expect(async () => {
      const before = await read(page);
      await page.waitForTimeout(1_000);
      expect(await read(page)).toEqual(before);
    }).toPass(WEBGL);

    const asleep = await read(page);
    await page.mouse.click(533, 340);
    await expect
      .poll(async () => (await read(page)).draws, WEBGL)
      .toBeGreaterThan(asleep.draws);
    await expectIdle(page);

    const again = await read(page);
    await page.evaluate(() =>
      window.scrollTo({ top: 60, behavior: "instant" }),
    );
    await expect
      .poll(async () => (await read(page)).draws, WEBGL)
      .toBeGreaterThan(again.draws);
  });
});

test("destroying it while it compiles is safe", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  // Every change of the motion setting destroys it and starts another one.
  const waits = [0, 100, 300, 800];
  for (const [index, wait] of waits.entries()) {
    await expect(canvas(page)).toHaveCount(1, WEBGL);
    await page.waitForTimeout(wait);
    await page.emulateMedia({
      reducedMotion: index % 2 === 0 ? "reduce" : "no-preference",
    });
  }
  await live(page);
  await expect(canvas(page)).toHaveCount(1);
  await expect(canvas(page)).toBeVisible();
  await expect(poster(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test.describe("lost WebGL context", () => {
  /** Records every status, marks the canvas, and keeps the extension: it cannot be read once lost. */
  async function prepare(page: Page) {
    await page.goto("/");
    await live(page);
    await page.evaluate(() => {
      const element = document.querySelector("main canvas");
      const target = document.querySelector("main > [data-status]");
      if (!(element instanceof HTMLCanvasElement) || target === null) return;
      element.dataset.first = "true";
      const statuses: string[] = [];
      new MutationObserver(() =>
        statuses.push(target.getAttribute("data-status") ?? ""),
      ).observe(target, { attributeFilter: ["data-status"] });
      Object.assign(window, {
        statuses,
        context: element
          .getContext("webgl2")
          ?.getExtension("WEBGL_lose_context"),
      });
    });
  }
  const act = (page: Page, name: "loseContext" | "restoreContext") =>
    page.evaluate((method) => {
      const { context } = window as unknown as {
        context: WEBGL_lose_context;
      };
      context[method]();
    }, name);
  const statuses = (page: Page) =>
    page.evaluate(() => (window as unknown as { statuses: string[] }).statuses);

  test("restored: a new keyboard replaces the old one", async ({ page }) => {
    const errors = collectErrors(page);
    await prepare(page);
    await act(page, "loseContext");
    await expect(canvas(page)).toBeHidden();
    await act(page, "restoreContext");
    await expect(page.locator("canvas[data-first]")).toHaveCount(0, WEBGL);
    await live(page);
    await expect(canvas(page)).toHaveCount(1);
    await expect(canvas(page)).toBeVisible();
    await expect(poster(page)).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("not restored: poster and night, and a late restore still works", async ({
    page,
  }) => {
    await prepare(page);
    await act(page, "loseContext");
    await expect(poster(page)).toBeVisible(WEBGL);
    await expect(canvas(page)).toBeHidden();
    expect(await background(page, "stack")).toBe(NIGHT);
    await act(page, "restoreContext");
    await live(page);
    await expect(poster(page)).toHaveCount(0);
  });

  test("our own destroy is not taken for a lost context", async ({ page }) => {
    await prepare(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("canvas[data-first]")).toHaveCount(0, WEBGL);
    await expect(canvas(page)).toHaveCount(1, WEBGL);
    // Longer than the three seconds after which a lost context shows the poster.
    await page.waitForTimeout(4_000);
    expect(await statuses(page)).toEqual([]);
    await expect(poster(page)).toHaveCount(0);
  });
});
