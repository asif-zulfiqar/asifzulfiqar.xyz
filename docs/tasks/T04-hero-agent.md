# T04 — Hero: the Agent Core (3D) and transcript

**Depends on:** T01, T02. **Suggested branch (owner creates it):** `task/T04-hero-agent`. Read `docs/design-system.md` ("The Agent Core") first.

## Goal
A hero that makes the site memorable without hurting performance: a particle AI-agent entity that
reacts to the cursor and scroll, synced to a scripted "live call" transcript, with real fallbacks.

## Scope
1. `src/lib/agentMachine.ts` (pure): states `idle | listening | thinking | speaking`, a
   `step(state, event)` function, and a timeline definition (durations per state, scripted
   amplitude envelopes as pure functions of time). Unit tests: legal transitions, loop, envelope
   bounds 0..1, determinism.
2. `src/lib/quality.ts` (pure): `decideTier({ reducedMotion, queryOverride, deviceMemory,
   hardwareConcurrency, isTouch, fps })` → `high | medium | low | off`. Unit tests for every
   branch, including `?quality=low` and `?quality=off`.
3. `HeroCanvas` (client wrapper with `next/dynamic`, `ssr:false`) → `AgentCanvas` (R3F) →
   `AgentCore` (`THREE.Points` + `ShaderMaterial`, positions from the seeded PRNG). Uniforms:
   `uTime, uPointer, uPhase, uAmp, uScroll, uAccent`. Point counts per tier from the design doc.
4. Interaction: pointer repel/swirl + damped tilt; touch tap pulse; scroll progress drives
   dispersal/scale and pauses the loop when the hero is off-screen (IntersectionObserver) or the
   tab is hidden. State lives in refs, never React state per frame. No allocations in `useFrame`.
5. `PerformanceMonitor` (drei) steps tier down on sustained low FPS (never up and down rapidly:
   add hysteresis). `dpr` capped at 2.
6. `AgentFallback`: static SVG/CSS dotted composition used for no-WebGL, reduced motion, tier `off`,
   and as the first paint before the canvas mounts (no layout shift: same box).
7. Mount the canvas after first paint (`requestIdleCallback` with a timeout fallback).
8. `TranscriptPanel`: real DOM text, a two-turn sample call labeled "Sample call", state chips
   (STT / LLM / TTS) with illustrative latency labels clearly marked as sample values (not
   claims). Visible pause/play control for the animation; `aria-hidden` canvas.
9. Hero copy: `<h1>` from `src/content/profile.ts` (draft placeholder until the owner approves
   positioning). The h1 is the LCP element.
10. Dispose geometry/material/renderer on unmount; verify under route navigation (ADR-005).

## Out of scope
A persistent canvas across routes; audio; microphone input; any real voice API calls.

## Acceptance criteria
- Desktop high tier holds ≥ 55 fps on a mid-range laptop in Chrome Performance (report device).
  Low tier (`?quality=low`) is smooth on the owner's old laptop; if it is not, lower counts and
  report the numbers.
- LCP element is the `<h1>` (verify in Lighthouse). Lighthouse mobile Performance ≥ 90 on `/`
  with the canvas enabled; if not, follow the mitigation order in `quality-bar.md`.
- 3D chunk size reported and ≤ budget (or a budget ADR with evidence).
- Works with WebGL disabled, with reduced motion, and with JS disabled (h1 + transcript text
  visible; fallback image shown).
- Navigating away and back five times does not leak (WebGL contexts ≤ 1, listeners stable).
- All new pure logic tested; `npm run check` green; axe clean in both themes.

## Verify
`npm run check`; Playwright with `--disable-gpu` and reduced motion emulation; Lighthouse mobile
on a production build; Chrome Performance recording of 10 s of mouse movement + scroll; memory
snapshot before/after five navigations.

## Handoff
Replace STATE.md (include the fps/Lighthouse/chunk-size numbers); append LOG.md; ADR for any
tier/count deviation. Review packet with a screen recording (desktop and a phone if available).
