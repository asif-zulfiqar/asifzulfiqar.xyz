# Design system

> **STATUS: PROVISIONAL.** The owner rejected the old prototype's look (palette, colors and general
> design were "too simple"). The colors, type and layout below are placeholders until
> `docs/design-direction.md` is marked APPROVED by the owner. Motion ideas he liked (custom cursor,
> pinned horizontal scroll, text reveals) stay. T01 must not start before approval.

Direction: **editorial-technical**. Large confident type, generous whitespace, one strong idea
per screen, a restrained palette, motion that explains rather than decorates. It should feel
like a well-made product studio site, not a template and not a neon "AI" site.

## Tokens (CSS-first, in `src/styles/tokens.css` via Tailwind v4 `@theme`)
Light (default) and dark are both first-class. Theme is set before first paint (inline script
in `<head>` reading `localStorage` then `prefers-color-scheme`) so there is no flash.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--color-paper` | #F0F2F5 | #0B0D10 | page background |
| `--color-ink` | #0B0D10 | #F0F2F5 | text, the agent's dots |
| `--color-muted` | #6B7280 | #9AA3B2 | secondary text (check AA on both) |
| `--color-line` | ink at 12% | ink at 14% | hairlines |
| `--color-accent` | #3D5AFE | #7C8CFF | interactive + the "speaking" state only |
| `--color-signal` | #FF7A45 | #FF8F63 | rare highlights (status dot, hover mark) |

These values are placeholders from the rejected prototype and will be replaced by the approved
direction. Contrast must be verified, not assumed:
body text ≥ 4.5:1, large text ≥ 3:1, in both themes. Adjust the dark `muted`/`accent` values if
the check fails and record it in DECISIONS.md.

## Type (confirm on `/styleguide`; ADR-004)
- Display: Bricolage Grotesque variable. Body: Instrument Sans variable. Mono: JetBrains Mono
  variable (labels, metadata, numbers).
- Fluid scale with `clamp()`: display 56-168px, h2 36-72, h3 22-32, body 16-18, small 13-14,
  mono label 12 with +0.08em tracking and uppercase.
- Line height: display 0.92-1.0, body 1.55. Max line length ~65ch. Tight negative tracking only
  on display sizes.
- Fonts via `next/font/local` (files from `@fontsource-variable/*`), `display: swap`,
  preloaded subset latin. No layout shift: use size-adjusted fallbacks.

## Space, grid, radius
- 8px base scale (4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192). Section padding clamps 96-192px.
- 12-column grid, 1440px max content width, 24px gutters (16 on mobile), 24-48px page margins.
- Radius is small and consistent (2-4px) or fully round for pills. No big soft rounded cards.
- Borders are 1px hairlines; no drop-shadow stacks. Depth comes from layout and scale.

## Components (built in T01, extended later)
Container, Heading, Eyebrow (mono label), Button (primary/ghost, with magnetic variant),
TextLink (animated underline), Tag, Divider, SectionHeader, ThemeToggle, PktClock (client,
renders only after mount to avoid hydration mismatch), SkipLink. Every interactive element has a
visible `:focus-visible` ring and a ≥ 44px hit area on touch.

## Motion language
- Eases: `power3.out` for entrances, `power2.inOut` for transitions, a custom
  `cubic-bezier(.22,1,.36,1)` for CSS hovers. Durations: micro 0.2s, standard 0.6-0.9s,
  hero reveal 1.1-1.4s. Stagger 0.04-0.08s.
- Text reveals: SplitText lines/chars masked, translating up from 110% with opacity untouched
  (mask does the hiding) so un-animated state is readable.
- Scroll: Lenis smooth scroll (lerp ~0.1), ScrollTrigger scrub for parallax numbers, one pinned
  horizontal section on desktop only.
- Cursor: dot + ring, `mix-blend-mode: difference`, grows on interactive elements, shows "View"
  on project cards. Desktop with fine pointer only. Never hides the native cursor on touch.
- Page transitions: short opacity/translate on route change; must never block interaction.
- Reduced motion: no smooth scroll, no pin, no parallax, no cursor effect, static agent frame.

## The Agent Core (hero 3D)
A particle entity that represents a voice agent. It is the one place the site gets spectacular.

**Look.** ~24k points on a sphere (desktop high tier), ~12k medium, ~6k low (mobile).
Dark ink points on the paper background (inverted in dark theme). No bloom, no glow, no
gradients. Slightly irregular point size for a printed/stippled feel. A faint equatorial ring of
points may serve as the "voice" axis. Accent color appears only in the speaking state.

**States = a real voice-agent pipeline** (`src/lib/agentMachine.ts`, pure and unit-tested):
- `idle`: slow breathing, gentle noise displacement.
- `listening` (STT): points pull toward the center in a rhythm that follows a scripted input
  amplitude; the sphere contracts slightly.
- `thinking` (LLM): tight orbital swirl, brief density increase, a thin "latency" tick.
- `speaking` (TTS): radial pulses travelling outward over the surface, amplitude driven by a
  scripted output envelope; accent color on the leading wavefront only.
The state sequence is tied to a scripted "live call" transcript next to the canvas (a short
two-turn exchange, e.g. a booking agent), with small latency chips (STT / LLM / TTS). Content
of the demo call is invented sample dialogue and is labeled "sample call", never presented as
real client data.

**Interaction.**
- Cursor: pointer position (in canvas space) is a uniform; nearby points are repelled and
  swirl slightly; the whole entity tilts toward the cursor with damping. Touch: tap pulses
  the agent; drag tilts.
- Scroll: progress 0→1 across the hero drives dispersal (points drift outward and fade) and
  scale-down; the canvas pauses when the hero is off-screen.
- Keyboard/screen reader: the canvas is `aria-hidden`; the transcript is real text in the DOM
  with `aria-live="off"` and a visible "pause animation" control.

**Implementation notes.** `THREE.Points` with a custom `ShaderMaterial`; positions generated
once from a seeded PRNG (Fibonacci-sphere or random direction, deterministic); all motion in the
vertex shader from uniforms (`uTime`, `uPointer`, `uPhase`, `uAmp`, `uScroll`). No CPU
per-particle work per frame. Uniform updates only in `useFrame`, reading refs. Adaptive tiers
via drei `PerformanceMonitor`; `dpr` capped at 2. Respect `prefers-reduced-motion` and
`document.visibilitychange`. Fallback: `AgentFallback` renders the same composition as a static
SVG/CSS dotted circle with the accent state hint, used when WebGL fails, reduced motion is on,
or tier is `off`.

**Performance guardrails.** Canvas mounts after first paint (idle callback). The `<h1>` and
transcript are the LCP; the 3D chunk is a separate lazy chunk and excluded from the initial
JS budget but has its own budget (quality-bar.md). Test on a low-end device (the owner's old
laptop is a good one) with `?quality=low` and without.

## Page-level art direction
Home: hero (agent + h1 + transcript) → stats strip (only real, sourced numbers) → pinned
horizontal "What I build" (3 service lanes) → featured work (large image cards) → process →
CTA/footer with PKT clock. Work: index list with hover previews. Case study: full-bleed
hero image, facts rail (role, stack, year, status), narrative sections with real screenshots,
next-project link. Every page has one memorable detail, not five.
