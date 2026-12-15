# H02 — Hero and the agent

## Goal
The first screen from the approved design: the giant headline, the particle agent that cycles
listening, thinking and speaking, and the headline words and pills that follow it.

## Read first
`docs/design.md` and the hero code in `docs/reference/homepage-design.html` (CSS for `.hero`,
`.stick`, `.agent`, and the script section "agent"). Port the behaviour, write proper modules.

## Scope
1. **Content:** create `src/content/home.ts` (plain typed objects, no zod) with the hero text:
   headline lines "Asif Zulfiqar" / "builds software" / "that listens, thinks and speaks.", the
   three phase words and pill labels, and the sub line "Full-stack developer in Lahore. Next.js,
   Node and voice AI agents, built to run in production."
2. **Pure logic (`src/lib`, unit-tested, no DOM or React):**
   - Extend `agentMachine.ts`: phase durations (listening 2.6 s, thinking 1.7 s, speaking 3.2 s),
     the target parameters per phase (`spin`, `listen`, `swirl`, `wave`; values as in the
     reference), a `stepParams(current, target, dt)` that eases toward the target, and a timer-free
     `advance(state, dt)` that returns the next phase when its time is up.
   - `agentGeometry.ts`: Fibonacci sphere point generation into a `Float32Array` using
     `mulberry32` (deterministic), plus a per-point jitter array; `pointCount(width)` returns
     5,400 on wide screens and 3,000 under 700 px.
3. **`Hero` (Server Component)** in `src/components/hero/`: `<section>` with the `h1` (real text in
   one piece, the three phase words wrapped in `<span data-phase-word>`), the sub line, three
   pills, the hint "Move your cursor over the agent." (only for `(hover: hover)`), and the pause
   button. The headline and sub line must be fully visible with JavaScript off.
4. **`AgentCanvas` (client leaf)**: a 2D canvas, `aria-hidden`, mounted after first paint through a
   client wrapper using `next/dynamic` with `ssr: false` so it never delays the `h1` (LCP).
   - Renders the dots as in the reference: perspective sphere; listening = breathing contraction,
     thinking = twist and faster spin, speaking = travelling waves with accent-coloured wavefront;
     pointer repel (fine pointers only); scroll progress of the hero disperses and fades it.
   - Colours: read `--ink` and `--accent` through `src/lib/cssTokens.ts`; re-read on `theme-change`
     and when the OS colour scheme changes (add this listener; the toggle only fires the event).
     No colour literal in code.
   - Allocation-free frame loop (typed arrays, no objects per dot). Pauses when the hero is off
     screen (IntersectionObserver) and when the tab is hidden. Canvas is sized with
     ResizeObserver, `dpr` capped at 2.
   - The current phase is written to `data-phase` on the hero element (a DOM attribute, not React
     state per frame). CSS highlights the matching word and pill in the accent colour (use the
     `data-phase` attribute selector; no JS class juggling).
   - Pause button toggles the loop (`aria-pressed`, label "Pause animation" / "Play animation").
   - Reduced motion: no loop and no phase cycling. Draw one still frame in the speaking pose and
     disable the pause button. The page stays complete.
5. **Intro and pills:** the headline lines rise once on load and the pills pop in with a short
   stagger, done with CSS keyframes inside `@media (prefers-reduced-motion: no-preference)`, so
   nothing is hidden if JavaScript fails.
6. **Page:** replace the placeholder `h1` in `src/app/page.tsx` with `<Hero />`. Keep `<main id="top">`.
7. **Layout checks from the reference fixes:** headline lines do not wrap on desktop (they may on
   <820 px); pills sit around the sphere without covering the headline text; on 390 px the agent
   sits behind and below the headline at lower opacity.

## Out of scope
About, work, contact sections; custom cursor; real 3D. No new dependencies.

## Acceptance
- The `h1` reads "Asif Zulfiqar builds software that listens, thinks and speaks." to a screen
  reader and is visible with JavaScript disabled.
- Phase words and pills highlight in sync with the agent (listening, thinking, speaking, repeat).
- Agent follows the cursor, disperses on scroll, switches colours with the theme without reload.
- Pause works; hidden tab or off-screen stops the loop; reduced motion shows a still frame.
- 60 fps feel on a mid laptop at 1440 px (report measured frame time from the performance panel)
  and no layout shift. Initial JS for `/` stays within the budget; the canvas chunk is separate.
- `npm run check`, `format:check`, `test:e2e` pass. axe has zero violations in both themes.

## Verify
Unit tests for the machine, geometry and point count. E2E: `h1` text; canvas has a non-zero
size; two `canvas.toDataURL()` samples 400 ms apart differ while running and are equal when
paused and under reduced motion; `data-phase` changes within 4 s. Screenshots at 1440 and 390 px
in both themes, with a description of what you see.

## Handoff
Follow the Handoff section in `CLAUDE.md`.
