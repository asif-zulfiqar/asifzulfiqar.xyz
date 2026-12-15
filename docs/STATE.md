# State (replace this file at the end of every task)

- **Last updated:** 2026-12-15, after H02 (hero and agent).
- **Next task:** `docs/tasks/H03-about-and-call.md`. v1 = H02 to H06, in order.
- **Live URL:** none yet (old site: asifzulfiqar.vercel.app; target domain asifzulfiqar.xyz).

## What exists
- Foundation (T00): Next.js 16.5.1 App Router, Tailwind v4, strict TypeScript, ESLint 9,
  Prettier, Vitest (with the `@/` alias), Playwright + axe, GitHub Actions CI, self-hosted fonts.
- Colour: `src/styles/tokens.css` is the only file with colour values; `globals.css` maps them to
  Tailwind and clears the default palette. Accent focus ring, `display` utility.
- Theme (H01): head script applies the stored choice before paint; `ThemeToggle` stores it and
  dispatches `theme-change`. No stored choice = follow the OS.
- Shell (H01): skip link, fixed pill header with PKT clock and theme toggle; `LenisProvider` loads
  Lenis + GSAP after hydration (ADR-011), off under reduced motion.
- Hero (H02), `src/components/hero/`:
  - Copy in `src/content/home.ts` (4 display lines that read as one sentence, pills, sub line).
  - `Hero` / `HeroHeadline` are Server Components; complete with JavaScript off. CSS in
    `hero.module.css`: line rise and pill pop (CSS only, motion-safe), `[data-phase]` highlight.
  - Pills sit in headline units next to the text on wide screens and in a row under the headline
    at ≤820 px (ADR-012). No overlap measured at 1920, 1440, 1280, 1024, 821, 390 and 320 px.
  - Agent: `AgentCanvasLoader` (`next/dynamic`, `ssr: false`, own 3.0 kB chunk) → `AgentCanvas`
    → `agentController` (rAF loop, phase to `data-phase`, pause, off-screen and hidden-tab stop,
    reduced-motion still frame, theme/OS-scheme colour re-read, DPR ≤ 2) with `agentEnvironment`,
    `agentInputs` (fine pointer only) and `agentRenderer` (bucketed fillRect, ADR-012).
  - Pure logic in `src/lib`: `agentMachine` (durations, targets, `stepParams`, `advance`),
    `agentGeometry` (Fibonacci sphere, jitter, `pointCount`), `agentProjection` (allocation-free
    projection and bucket sort), `cssTokens.readColourTokens`, `cx`.
  - `PauseButton` shares state with the canvas through `agentPlayback.ts`.
- Tests: 100 unit tests; e2e covers h1 sentence, no-JS headline, canvas size, running / paused /
  hidden tab / off screen / reduced motion via `toDataURL`, phase change within 4 s and word
  highlight, theme recolour, axe in both themes (plus all H01 checks).
- Initial JS for `/`: 137.0 kB gzip. Lazy: agent 3.0 kB, GSAP/Lenis 49.1 kB.
- Agent frame cost (Chrome trace, 1440×900, this machine): p50 8.0 ms, p95 10.9 ms, frames 16.7 ms.

## Plan (v1 = the approved homepage design, then the owner improves it section by section)
- H03 about statement and sample call.
- H04 selected work (pinned horizontal scroll).
- H05 "what I build" signal line and contact.
- H06 cursor and magnetic buttons, SEO basics, favicon, 404, Lighthouse and accessibility pass.
- After v1: section-by-section improvements from the owner; case study pages once he supplies material.

## Known issues
- Work, About and "Let's talk" point to `#work`, `#about`, `#contact`, which do not exist yet.
- Frame cost was measured on the dev machine only, not on a mid-range laptop. About 6 of the 8 ms
  is 5,400 `fillRect` calls; if a slower device drops frames, lower the wide-screen point count.
- LCP with the line-rise intro has not been measured with Lighthouse yet (H06).
- Vitest fails every file with "Cannot read properties of undefined (reading 'config')" when run
  from a shell whose cwd has a lowercase drive letter (`d:\...`, e.g. Git Bash from VS Code). Run
  it from a `D:\` cwd (PowerShell, terminal). Not a code problem.
- The GitHub Actions run has not been confirmed green yet.
- The scaffold favicon is still the default (H06).
