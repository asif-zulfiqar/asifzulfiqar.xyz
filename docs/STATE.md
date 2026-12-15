# State (replace this file at the end of every task)

- **Last updated:** 2026-12-15, after H01 (tokens and page shell).
- **Next task:** H02 hero and agent (task file not written yet).
- **Live URL:** none yet (old site: asifzulfiqar.vercel.app; target domain asifzulfiqar.xyz).

## What exists
- Foundation (T00): Next.js 16.5.1 App Router, Tailwind v4, strict TypeScript, ESLint 9,
  Prettier, Vitest, Playwright + axe, GitHub Actions CI, self-hosted fonts in `src/assets/fonts/`.
- Colour: `src/styles/tokens.css` is the only file with colour values (light, system dark, chosen
  dark). `globals.css` maps them to Tailwind (`bg-paper`, `text-ink`, `border-line`...) and clears
  Tailwind's default palette. Also: accent `:focus-visible` ring, the `display` utility
  (Bricolage 800, width 75%, uppercase, line-height 0.86).
- Display font: Bricolage Grotesque with `wdth` 75–100 and `wght` 200–800 (latin woff2 + OFL).
- Theme: head script in `layout.tsx` applies the stored choice before paint (`localStorage`
  `theme`); `ThemeToggle` (aria-pressed) stores it and dispatches `theme-change` on `document`.
  No stored choice = follow the OS. Shared contract in `src/lib/theme.ts`.
- Shell: skip link, fixed pill header (`src/components/layout/`): Work, About, AZ mark, PKT clock
  (`src/lib/clock.ts`), theme toggle, "Let's talk". About and clock hidden at ≤820 px; fits 320 px.
- Smooth scroll: `LenisProvider` loads `smoothScroll.ts` (Lenis + GSAP ticker + ScrollTrigger sync)
  after hydration (ADR-011). Off and reactive under reduced motion; `#hash` links scroll with
  Lenis and move focus. Native smooth scroll when Lenis is off and motion is allowed.
- `/`: `<main id="top">` with the display `h1` only.
- Tests: unit (contrast of token pairs in both themes, every token in every theme, no colour
  literal outside `tokens.css`, theme script, clock, Lenis start/stop symmetry); e2e (theme
  follow/toggle/persist/no flash, condensed h1, header at 1440/390/320, keyboard and focus ring,
  reduced motion, axe in both themes).
- Initial JS for `/`: 134.7 kB gzip (GSAP/Lenis chunk 49.1 kB loads after hydration).

## Plan (one task file is written when its turn comes)
- H02 hero and agent. Canvas reads `--ink`/`--accent` via `getComputedStyle`; re-read on
  `theme-change` and on `prefers-color-scheme` change (the toggle only fires the former).
- H03 about statement and sample call.
- H04 selected work.
- H05 "what I build" signal line and contact.
- H06 polish: SEO basics, favicon, performance and accessibility pass.
- Later: case study pages once the owner has supplied the material.

## Known issues
- Work, About and "Let's talk" point to `#work`, `#about`, `#contact`, which do not exist yet.
- Vitest fails every file with "Cannot read properties of undefined (reading 'config')" when run
  from a shell whose cwd has a lowercase drive letter (`d:\...`, e.g. Git Bash from VS Code). Run
  it from a `D:\` cwd (PowerShell, terminal). Not a code problem.
- The GitHub Actions run has not been confirmed green yet.
- The scaffold favicon is still the default (H06).
