# K07 Process and About

**Goal:** a client sees how a project runs, then who does the work. The reference is `#process` and
`#about` in `docs/reference/keyboard-v2/`. Copy comes from there, unchanged.

## First: one weak test
`expectScreen` in `e2e/work.spec.ts` fails on slow machines. While Arnio's pictures cross over, two are
there for a moment, and `toHaveAccessibleName` then stops at once instead of waiting. Wait for the picture
by its name, then check that it is the only one. Change the test, not the component. Run both Arnio
tests with `--repeat-each=5`.

## Process (`#process`, between the stack and About)
- `src/content/process.ts` and `src/components/process/`. Server Component, no motion.
- Orange ground (`hot`), all text `on-hot`. Opaque and `relative z-1`.
- Title in `text-display`. An ordered list of four steps: name in a large size, what happens, then "You
  get: ..." in bold. A 3 px line above each step. Four columns, two up to 900 px, one up to 520 px.
- Not a header link. The FAQ will link to it later.

## About (`#about`)
- `src/content/about.ts` and `src/components/about/`. Server Components, except the clock.
- **Portrait:** `public/about/asif.webp`, 1200 x 1675, transparent, already in this pack. With `next/image`,
  its real size, correct `sizes`, lazy, at most 500 px wide. No frame, radius, shadow, background or crop:
  the picture has its own orange key. Alt text: "Portrait of Asif Zulfiqar". The left edge of the key
  lines up with the title.
- Text beside it from 801 px, below it on smaller screens. Lead, paragraph, the two numbers in very large
  type, then the five steps he learned as a list.
- The numbers do not count up. No text fades, slides or grows.
- **Clock:** a dark band with the time in Lahore, large, in tabular figures. Use `src/lib/clock.ts`.
  The HTML from the server has the placeholder and "That is the time in Lahore, UTC+5.". In the browser the
  sentence compares both time zones, as in the reference. Fix its wording for half hours ("4.5 hours") and
  for a visitor in the same zone. Put the comparison in a pure function.
  - It ticks only while the page is visible, and stops when the homepage is hidden after opening a case
    study (ADR-031).
  - It is not announced by screen readers on every tick.
  - The band keeps its height for the longest sentence at 320 px and 1440 px: no layout shift.

## Acceptance
- Matches the reference at 1440 x 900, 1024 x 768, 820 x 1180, 390 x 844 and 320 x 640, without overflow.
- The hairs and the marker strokes of the portrait stay sharp on a screen with 2x density.
- Header link "About" lands on the title. Heading order is correct. axe has no violations.
- Without JavaScript everything reads well, and the clock band shows no wrong time.
- Initial JS for `/` within 170 kB. Layout shift under 0.05. All checks pass.

## Tests
Unit: the time zone sentence (same zone, ahead, behind, one hour, half hour, summer time in another zone),
content shapes. E2E: both sections without JavaScript, the clock with a fixed time and with the browser in
two time zones, header link, 320 px, axe.

## Verify
Screenshots beside the reference at the five sizes. Update `docs/STATE.md`: remove the waiting item for the
photo, keep the one for process steps and FAQ answers, and set "Questions (FAQ)" as the next task.
