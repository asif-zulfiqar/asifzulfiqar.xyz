# H01 — Colour tokens and page shell

## Goal
The foundation every section builds on: one file that owns all colours (light and dark), a
working theme toggle, the fixed header, smooth scroll, and the condensed display type. The page
body stays a placeholder; the real hero is H02.

## Read first
`docs/design.md` (tokens, type, header) and the header and theme code in
`docs/reference/homepage-design.html`. Port the ideas, write real components.

## Scope
1. **Remove unused dependencies:** `npm uninstall three @types/three @react-three/fiber
   @react-three/drei zod` (confirm with grep that nothing imports them). Update ADR-002 if needed.
2. **Display font with a width axis.** The vendored Bricolage file has no `wdth` axis, so
   `font-stretch: 75%` does nothing. Replace it with
   `node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wdth-normal.woff2`
   (wght 200 to 800 and wdth 75 to 100; keep its OFL license file) and pass
   `declarations: [{ prop: "font-stretch", value: "75% 100%" }]` to `next/font/local`. Delete the old
   file. Check the result in the browser: the display type must visibly be condensed.
3. **`src/styles/tokens.css`**: the only place with colour values. Exactly the tokens and values in
   `docs/design.md`: `--paper`, `--ice`, `--ink`, `--muted`, `--accent`, `--on-accent`, `--line`
   (write `--line` as `color-mix(in srgb, var(--ink) 16%, transparent)`, so no extra literal).
   Light by default; dark when `data-theme="dark"`, or when the OS prefers dark and
   `data-theme` is not `"light"`. Set `color-scheme` accordingly.
4. **Tailwind mapping** in `globals.css`: import tokens.css and map each token in `@theme inline`
   (`--color-paper: var(--paper)` and so on), so components write `bg-paper text-ink`. Set the page
   background and text colour from tokens. Add a `display` utility: `font-display`, weight 800,
   `font-stretch: 75%`, uppercase, line-height 0.86, tight tracking.
5. **Theme toggle and no flash.** A tiny inline script in `<head>` applies the stored choice
   (`localStorage` key `theme`, in try/catch) before first paint. Use the approach Next 16's docs
   recommend and add `suppressHydrationWarning` to `<html>` only if needed. A client
   `ThemeToggle` (button, `aria-label`, `aria-pressed`) switches light and dark, stores the choice,
   and dispatches a `theme-change` event on `document` so canvas code (H02) can re-read tokens.
   Without a stored choice, follow `prefers-color-scheme`.
6. **Header** in `src/components/layout/`: fixed pill nav as in the design: Work and About (left),
   AZ mark (centre), PKT clock and theme toggle and "Let's talk" (right). Links point to `#work`,
   `#about`, `#top`, `#contact`. Hide the clock and About on narrow screens. Every control is at
   least 44 px tall (the prototype used 40). Add a skip link to `<main id="top">`. The clock is a
   client component that fills in after mount (no `Date` during render), reserves its width so
   nothing shifts, and updates every 20 seconds using `Asia/Karachi`.
7. **`LenisProvider`** in `src/components/motion/`: one Lenis instance synced with GSAP exactly as
   in CLAUDE.md. Off under `prefers-reduced-motion` (and reacts if that setting changes). Fully torn
   down on unmount: destroy Lenis, remove the ticker callback and listeners. Anchor links use
   `lenis.scrollTo` when active and native smooth scroll otherwise (instant under reduced motion).
8. **Page:** `src/app/page.tsx` renders `<main id="top">` with the `<h1>` styled with the `display`
   utility so the shell and the condensed type are visible. No other content.
9. **Tests (Vitest, pure):**
   - `src/lib/contrast.ts` plus a test: WCAG contrast function; for both themes the pairs ink/paper,
     muted/paper, muted/ice, accent/paper and on-accent/accent are at least 4.5, reading the real
     values from `tokens.css`.
   - `src/styles/tokens.test.ts`: every token is defined in both themes; and no file under `src/`
     except `tokens.css` and test files contains a hex colour or an `rgb(`, `hsl(` or `oklch(` literal.
10. Update the e2e smoke test for the new page and add an axe check on `/` in both themes.

## Out of scope
The hero, the agent canvas, the custom cursor, any section content, GSAP animations beyond what
the Lenis sync needs, the favicon.

## Acceptance
- All colours exist only in `tokens.css`; the tests prove it.
- Temporary check, then revert: change `--accent` in `tokens.css` and confirm the whole page follows.
- Light, dark and system-follow all work; no flash of the wrong theme on reload; the choice persists.
- The display `h1` is visibly condensed and heavy. Header matches the reference on desktop, and on
  a 390 px wide viewport nothing overflows.
- Keyboard: skip link works, every control has a visible focus ring. axe: zero violations in both themes.
- In dev mode (React Strict Mode runs effects twice) smooth scroll still behaves normally, and
  there is exactly one Lenis ticker callback.
- Reduced motion: no smooth scroll.
- `npm run check`, `npm run format:check` and `npm run test:e2e` pass.

## Verify
Run the three commands above. Take screenshots of both themes at 1440 and 390 px and describe
what you see. Report the unused-dependency removal (`npm ls` shows them gone).

## Handoff
Follow the Handoff section in `CLAUDE.md` (STATE.md replaced, git summary, suggested commit message).
