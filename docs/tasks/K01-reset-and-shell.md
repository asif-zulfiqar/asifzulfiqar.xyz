# K01 Remove the old site, build the new shell

**Goal:** the old design is gone and the repo builds green with the new tokens, font, header,
footer and metadata. No keyboard and no sections yet.

Supplied files are already in the working tree (see `docs/STATE.md`). Do not redesign or rewrite
them. If one has a bug, report it.

## 1. Delete
- `src/components/about/`, `src/components/call/`, `src/components/hero/`
- `src/components/layout/ThemeToggle.tsx`, `src/components/layout/Clock.tsx`
- `src/lib/`: `agentGeometry`, `agentMachine`, `agentProjection`, `theme`, `prng`, `scrollSteps`
  (each `.ts` and its `.test.ts`)
- `src/content/home.ts`, `src/content/home.test.ts`
- `src/assets/fonts/`: all bricolage, instrument and jetbrains files. Keep inter-tight.
- `src/app/favicon.ico`
- `e2e/about-call.spec.ts`, `e2e/hero.spec.ts`
- `docs/reference/homepage-design.html`, `docs/tasks/H01` to `H06`

Keep `src/lib/clock.ts`, `cx.ts`, `contrast.ts`, `cssTokens.ts` and all of
`src/components/motion/`. Later tasks use them. Finish with a search for leftovers: `paper`,
`accent`, `theme`, `bricolage`, `instrument`, `jetbrains`, `agent`.

## 2. Install
`npm ci`. The new `package.json` and lockfile are already in place.

## 3. Layout and metadata (`src/app/layout.tsx`)
- Inter Tight through `next/font/local`, variable `--font-inter-tight`, weight `100 900`.
- Remove the theme script and `suppressHydrationWarning`.
- `metadataBase` `https://asifzulfiqar.xyz`.
  Title: `Asif Zulfiqar, full-stack developer` with template `%s | Asif Zulfiqar`.
  Description: `I design and build web apps, dashboards, websites and voice agents. Full-stack developer in Lahore, working with clients anywhere.`
- Open Graph and Twitter card fields. The image, icon and apple icon are picked up from
  `src/app/*.png` by file name. Add `opengraph-image.alt.txt`.

## 4. Header (`SiteHeader.tsx`)
- Wide screens: the centred ink bar in the reference, 14 px from the top. Name, then Services,
  Work, Stack, About, Questions, then the orange "Start a project". Links: `#services`, `#work`,
  `#stack`, `#about`, `#faq`, `#contact`. The name links to `#top`.
- Below 821 px: name on the left, then "Menu" and "Start a project". "Menu" is a real button with
  `aria-expanded` that opens a panel under the bar with the five links in `text-heading` size.
  It closes on Escape, on choosing a link and on a click outside. Escape returns focus to it.
  This is the only client component in the header.
- With JavaScript off, the phone header still shows the name and "Start a project".
- On case study routes the links must work too, so use `/#services` form through `next/link`.
  Check that Lenis still handles same-page jumps and update `smoothScroll.ts` if it only
  matches links that start with `#`.

## 5. Footer (`SiteFooter.tsx`)
As in the reference: email, GitHub, LinkedIn and "Back to top", then the name sized to the page
width. Do the sizing in CSS with `vw` or container units, not JavaScript.

## 6. Page
`src/app/page.tsx`: `<main id="top" tabIndex={-1}>` with a temporary `h1`
"Asif Zulfiqar, full-stack developer" in `text-display`, then an empty
`<section id="services">` to `id="contact"` for each nav link, so that the links have targets.
Put links and contact details in `src/content/site.ts`.

## 7. Tests
- Rewrite `e2e/smoke.spec.ts` and `e2e/shell.spec.ts` for the new shell: one `h1`, no console
  errors, skip link, focus ring on every control, header links, the phone menu (open, Escape,
  link, outside click), 44 px targets, no overflow at 320 and 390, Lenis on and off with
  reduced motion, axe with zero violations.
- Update the README line that mentions voice AI, and nothing else in it.

## Acceptance
- `npm run check`, `npm run format:check` and `npm run test:e2e` pass.
- No unused file, dependency or token from the old design is left.
- Header and footer match the reference at 1440, 820, 390 and 320 px.

## Verify
Run a production build and take screenshots at the four widths, menu open and closed. Open the
reference at the same widths and compare. Report the initial JS size for `/`.
