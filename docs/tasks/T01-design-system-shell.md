# T01 — Design system and site shell

**Depends on:** T00 AND `docs/design-direction.md` with `Status: APPROVED` (if it is not approved, stop and tell the owner). **Suggested branch (owner creates it):** `task/T01-design-system-shell`.

## Goal
Tokens, typography, theme switching, and the persistent shell (header, footer, skip link) so all
later sections inherit one coherent look. Includes a hidden `/styleguide` to review it.

## Scope
1. `src/styles/tokens.css` (values come from the approved `docs/design-direction.md`, not from older placeholders): Tailwind v4 `@theme` tokens for color (light + dark via
   `[data-theme]` and `prefers-color-scheme` default), type scale (fluid `clamp()`), spacing,
   radius, eases/durations (mirrored in `src/lib/motion/tokens.ts`), z-index layers.
2. Fonts: `next/font/local` for Bricolage Grotesque, Instrument Sans, JetBrains Mono (ADR-004),
   CSS variables, `display: swap`, preload, size-adjusted fallbacks.
3. Theme: no-flash inline script in `<head>`, `ThemeToggle` (button, accessible name, reflects
   state, persisted in `localStorage` inside try/catch), respects `prefers-color-scheme` until
   the user chooses.
4. Layout components: `Container`, `Header` (logo/name, nav links to Work, Services, About,
   Contact, theme toggle; mobile menu as an accessible dialog with focus trap and Esc to close),
   `Footer`, `SkipLink`, `PktClock` (client; renders after mount to avoid hydration mismatch;
   shows Pakistan time with the label "PKT").
5. UI primitives: `Heading`, `Eyebrow`, `Button` (primary/ghost), `TextLink` (animated
   underline), `Tag`, `Divider`, `SectionHeader`. CSS-only hover/focus states here; GSAP comes in T02.
6. `/styleguide` route: shows colors (with computed contrast ratios), type scale, spacing,
   buttons, links, tags, header states, both themes side by side. `robots: noindex`, excluded
   from sitemap, not linked from the nav.
7. Global CSS reset and base: focus-visible ring, selection color, `scroll-padding` for the
   sticky header, `text-wrap: balance` on headings, `color-scheme` set per theme.
8. Contrast check script `scripts/check-contrast.ts` (pure function + unit tests) that asserts
   AA for the token pairs in both themes; wired into `npm run test`.

## Out of scope
Smooth scroll, GSAP, cursor, 3D, real page content, case studies.

## Acceptance criteria
- Theme toggles with no flash on hard reload in both directions (verify with throttled CPU).
- Contrast tests pass for all documented pairs in both themes (fix tokens if not; ADR).
- Header works by keyboard and screen reader (axe clean); mobile menu traps and restores focus.
- `/styleguide` renders every token and primitive; no console errors; noindex present.
- No raw hex values or magic numbers in components (grep check in Verify).
- CLS ≈ 0 on `/` (fonts cause no shift). `npm run check` green.

## Verify
`npm run check`; Playwright: axe on `/` and `/styleguide` in light and dark; keyboard test for
the menu; `grep -rEn "#[0-9a-fA-F]{3,8}" src/components src/app` returns nothing; Lighthouse
accessibility = 100 on `/`.

## Handoff
Replace STATE.md; append LOG.md; update ADR-004 status to accepted/changed after the owner
reacts to `/styleguide` (ask him; do not decide fonts alone). Review packet + screenshots of
`/styleguide` in both themes.
