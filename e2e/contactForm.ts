import { expect, type Locator, type Page } from "@playwright/test";
import { hideKeyWalls } from "./keyWalls";

/** What the two builds of the contact form (with and without a Resend key) share. */

export const CONTACT_SIZES = [
  [1440, 900],
  [1366, 640],
  [768, 1024],
  [390, 844],
  [375, 553],
  [320, 640],
] as const;

type Totals = Window & { shift?: number };

/** Counts layout shifts from the first paint on. Call it before `goto`. */
export async function countShifts(page: Page) {
  await page.addInitScript(() => {
    const totals = window as Totals;
    totals.shift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const { value } = entry as PerformanceEntry & { value: number };
        totals.shift = (totals.shift ?? 0) + value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
}

/** Opens the form at one size: nothing cut, no overflow, nothing too small. */
export async function expectFormFits(
  page: Page,
  width: number,
  height: number,
) {
  await countShifts(page);
  await page.setViewportSize({ width, height });
  await page.goto("/#contact");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => (window as Totals).shift)).toBeLessThan(
    0.05,
  );
  await hideKeyWalls(page);
  const layout = await page.locator("section#contact").evaluate((el) => {
    const box = (selector: string) =>
      el.querySelector(selector)?.getBoundingClientRect();
    const visible = [
      ...el.querySelectorAll<HTMLElement>("label, input, textarea, a, button"),
    ].filter(
      (part) =>
        part.offsetParent !== null &&
        !part.closest("[aria-hidden]") &&
        !(part instanceof HTMLInputElement && part.type === "radio") &&
        // A field's label is text; a radio's label is the keycap.
        (!(part instanceof HTMLLabelElement) ||
          part.querySelector("input[type=radio]") !== null),
    );
    const fields = [
      ...el.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        ".well > *",
      ),
    ];
    const pen = document.createElement("canvas").getContext("2d");
    return {
      page: document.documentElement.scrollWidth - window.innerWidth,
      cut: [...el.querySelectorAll("h2, p, label, a, button, legend")]
        .filter((part) => part.scrollWidth > part.clientWidth + 1)
        .map((part) => part.textContent),
      cutPlaceholders: fields
        .filter((field) => {
          if (field instanceof HTMLTextAreaElement || pen === null)
            return false;
          const style = getComputedStyle(field);
          pen.font = style.font;
          pen.letterSpacing = style.letterSpacing;
          const room =
            field.clientWidth -
            parseFloat(style.paddingLeft) -
            parseFloat(style.paddingRight);
          return pen.measureText(field.placeholder).width > room;
        })
        .map((field) => field.placeholder),
      fields: fields.length,
      fieldText: Math.min(
        ...fields.map((field) => parseFloat(getComputedStyle(field).fontSize)),
      ),
      low: visible
        .filter((part) => !part.closest("p"))
        .filter((part) => part.getBoundingClientRect().height < 44)
        .map((part) => part.outerHTML.slice(0, 80)),
      lead: box("p")?.bottom ?? 0,
      room: box("[data-contact-room]")?.toJSON() as DOMRect,
      form: box("form")?.toJSON() as DOMRect,
    };
  });
  expect(layout.page).toBeLessThanOrEqual(0);
  expect(layout.cut).toEqual([]);
  expect(layout.cutPlaceholders).toEqual([]);
  expect(layout.fields).toBeGreaterThanOrEqual(3);
  // Safari zooms in on smaller text.
  expect(layout.fieldText).toBeGreaterThanOrEqual(16);
  expect(layout.low).toEqual([]);
  // The key's room is below the title and lead, and beside or above the form.
  expect(layout.room.top).toBeGreaterThanOrEqual(layout.lead);
  const apart =
    layout.room.right <= layout.form.left ||
    layout.room.bottom <= layout.form.top;
  expect(apart).toBe(true);
}

/** Which edge the well around a field shows, and the outline of the field. */
export function wellLook(field: Locator) {
  return field.evaluate((el) => {
    const colour = (token: string) => {
      const probe = document.createElement("span");
      probe.style.color = `var(${token})`;
      document.body.append(probe);
      const value = getComputedStyle(probe).color;
      probe.remove();
      return value;
    };
    const shadow = getComputedStyle(el.parentElement ?? el).boxShadow;
    const edge = shadow.startsWith(colour("--hot"))
      ? "focus"
      : shadow.startsWith(colour("--hot-edge"))
        ? "error"
        : "rest";
    return { edge, outline: getComputedStyle(el).outlineColor };
  });
}

export const NO_OUTLINE = "rgba(0, 0, 0, 0)";
