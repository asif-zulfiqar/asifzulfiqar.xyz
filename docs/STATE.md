# State (replace this file at the end of every task)

- **Last updated:** 2026-12-22, after H03 follow-ups (header backdrop, real-time agent clock).
- **Next task:** `docs/tasks/H04-*.md` (selected work, pinned horizontal scroll). v1 = H02 to H06, in order.
- **Live URL:** none yet (old site: asifzulfiqar.vercel.app; target domain asifzulfiqar.xyz).

## What exists
- Foundation (T00): Next.js 16.5.1 App Router, Tailwind v4, strict TypeScript, ESLint 9,
  Prettier, Vitest (with the `@/` alias), Playwright + axe, GitHub Actions CI, self-hosted fonts.
- Colour: `src/styles/tokens.css` is the only file with colour values (ADR-009).
- Theme and shell (H01): no-flash theme script, toggle, skip link, pill header with PKT clock.
  The clock and the AZ mark sit on a `bg-paper/92` pill, so they stay AA over any section,
  including the call band (ADR-014). `LenisProvider` loads Lenis + GSAP after hydration (ADR-011), off under reduced motion.
- Hero (H02), `src/components/hero/`: server-rendered headline, pills and sub line; the particle
  agent canvas is a lazy client leaf (ADR-012). Its phase clock runs on real time; motion is capped per frame
  (ADR-014).
- About (H03), `src/components/about/`: the statement is an `h2` split into word spans on the
  server; pills are decorative (`aria-hidden`, shown from 1024 px). `AboutFill` (lazy) dims words
  to 0.6 and fills them, scrubbed, only under `prefers-reduced-motion: no-preference`.
- Call (H03), `src/components/call/`: an inverted band (ink background, paper text; in dark mode
  it is a light panel) with the heading, three step chips, the caption and a mono transcript.
  `CallSteps` (lazy), at ≥900 px with motion, adds `.enhanced` (260vh, sticky panel) and sets
  `data-active-step` from scroll progress (thresholds 0.28 / 0.52, `src/lib/scrollSteps.ts`).
- Content in `src/content/home.ts` (hero, about with owner-sourced counts, sample call).
- Page order: Hero, About, Call.
- Tests: 132 unit tests (incl. header-backdrop contrast in both themes). e2e adds the no-JS content and order, reduced motion (full ink, no pin),
  the scroll fill, step changes with scroll, natural height on narrow screens, the header About
  link, axe mid-story in both themes, and the header backdrop over the band.
- Initial JS for `/`: 137.2 kB gzip (GSAP, Lenis and both enhancers are in lazy chunks).
- ScrollTriggers in dev (Strict Mode): exactly 2 (one per effect); 0 under reduced motion.

## Plan
- H04 selected work (pinned horizontal scroll).
- H05 "what I build" signal line and contact.
- H06 cursor and magnetic buttons, SEO basics, favicon, 404, Lighthouse and accessibility pass.
- After v1: section-by-section improvements from the owner; case studies once he supplies material.

## Known issues
- Work and "Let's talk" point to `#work` and `#contact`, which do not exist yet.
- Reload deep in the page can land higher than where it was left, because the call section grows to
  260vh only after JS runs (ADR-013).
- The agent frame cost was measured on the dev machine only, not on a mid-range laptop.
- LCP has not been measured with Lighthouse yet (H06).
- Vitest fails every file when run from a lowercase `d:\` cwd (Git Bash in VS Code). Run it from
  `D:\` (PowerShell). Not a code problem.
- e2e runs are timing-sensitive on a starved machine (other dev servers or a busy browser at
  100% CPU): the hero tests can time out in setup. Run them on a quiet machine or in CI.
- The GitHub Actions run has not been confirmed green yet.
- The scaffold favicon is still the default (H06).
