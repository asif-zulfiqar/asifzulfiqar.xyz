# Decisions

One short entry when a non-obvious choice was made and a future reader would ask "why?".

**ADR-001 Built by AI sessions from small written task specs.** One task per fresh Claude Code
session, reviewed in a separate senior-engineer chat. Reproducible, reviewable, any AI can resume
cold. Cost: a task spec must be accurate. Specs are written one at a time, just before they are
needed, so they never go stale.

**ADR-002 Stack: Next.js App Router, Tailwind v4, GSAP, Lenis.** The standard stack for award-style
sites and the skills agencies hire for. GSAP (including ScrollTrigger and SplitText) is free under
its standard license. Heavier than a static site, so budgets are in CLAUDE.md. three.js and
React Three Fiber were removed until the 3D agent upgrade actually needs them.

**ADR-003 Agent concept: a particle entity whose states mirror a voice pipeline** (listening,
thinking, speaking) driven by a pure state machine. Dark dots on paper, accent only while
speaking, not a neon orb. Built first as a 2D canvas; a 3D version is a later upgrade.

**ADR-005 Keep Next 16 defaults `cacheComponents` and `partialPrefetching`.** Route changes hide
and re-show pages (React Activity), so every GSAP, Lenis or canvas effect must be teardown-safe
and idempotent. Escape hatch: set both flags false in `next.config.ts` and record why.

**ADR-006 Toolchain pins.** ESLint 9 (eslint-config-next does not support 10 yet; npm warns it is
"no longer supported", accepted), `@types/node` 22 (vitest 5), TypeScript 5.9 (eslint-config-next
needs < 6.1), seeded PRNG instead of `Math.random` (React purity lint), self-hosted fonts.
Revisit in a dedicated dependency-update task, never inside a feature task.

**ADR-007 The owner does all git.** Claude Code edits the working tree and prints a suggested
commit message; it never commits, branches or pushes. The history is the owner's.

**ADR-008 Foundation details.** Node 26 in `.nvmrc` and CI (`engines` still allows 22.12+).
`typecheck` runs `next typegen` first (Next 16 generates `LayoutProps`). `vitest.config.mts`
(package is CommonJS). `format:check` runs in CI; Prettier ignores `docs/`, `CLAUDE.md`,
`AGENTS.md`. `.gitattributes` forces LF. Only the latin variable woff2 of each font is vendored,
with its OFL license. The scaffold favicon stays until the SEO pass.

**ADR-009 One source of colour.** All colours live in `src/styles/tokens.css` (light and dark).
Everything else, including canvas and SVG, reads them through CSS variables, and a unit test fails
on any hex or rgb/hsl literal elsewhere. This makes a palette change a one-file edit.

**ADR-010 Lean docs.** The first spec pack (27 doc files, ten pre-written tasks) was cut to
`STATE.md`, `DECISIONS.md`, `design.md`, `content.md` and the current task. History lives in git,
not in a log file. Tasks are written section by section, just in time.

**ADR-011 GSAP and Lenis load after hydration.** With them imported statically, initial JS for
`/` was 184 kB gzip (framework 134.7 kB + GSAP, ScrollTrigger and Lenis 49 kB), over the 170 kB
budget. Measured on the production build: gzip of every `<script src>` in the prerendered HTML,
excluding the `noModule` polyfill that modern browsers skip. `LenisProvider` now `import()`s
`smoothScroll.ts` in its effect: initial JS is 134.7 kB and smooth scroll starts a moment after
hydration (native scrolling until then, so nothing is lost). Later sections that need GSAP at load
should follow the same pattern or justify their cost against the budget.

**ADR-012 Hero layout and agent drawing.** The headline is stored as four display lines (the
reference's lines): "that listens, thinks and speaks." does not fit one line at display size, and
lines must not wrap on desktop. On wide screens the pills are placed in headline units
(`--headline-size`), next to measured line ends, so they keep clear of the text at every width;
the reference's hero-percentage positions covered words at other aspect ratios. At ≤820 px lines
wrap, so pills become a row under the headline. The canvas rounds dot opacity to 12 levels and
draws dots grouped by colour and level (counting sort into typed arrays), so canvas state changes
about 26 times per frame instead of 5,400; measured p99 frame cost went from 18.6 to 13.3 ms.
Path batching (`rect()` + one `fill()`) was tried and was not faster.

**ADR-013 About fill and call story: 60% dim, lazy enhancers.** The task said to dim unread words
to 20% (the reference used 28%), but text at that opacity is about 1.5:1 against its background,
which fails AA. The owner chose 60% (`DIM_OPACITY` in `src/lib/scrollSteps.ts`). That keeps dimmed
words and inactive call lines at 4.5:1 or better in both themes and on the inverted band (the
lowest needed is 0.59, for ink on paper in light), so axe passes mid-scroll. The fill is gentler
than in the reference. Speaker labels are full colour, set apart by weight and caps, because
muted × 0.6 would fail. Both sections are Server Components with full content; each has a
`next/dynamic` (`ssr: false`) client leaf that renders a hidden marker, finds its `<section>`
(`useClosestSection`) and adds the motion with `useGSAP` + `gsap.matchMedia`, so GSAP stays out of
initial JS (ADR-011). The decorative About pills show only from 1024 px: between 821 and 940 px
they covered a word. Known cost: the call section only becomes 260vh after JS runs, so a reload
deep in the page can restore to a shorter page and land higher than where it was left.

**ADR-014 Header backdrop and real-time agent clock.** The header floats over every section, and
over the inverted call band the bare clock (muted) and "AZ" (accent) dropped to about 2.9:1. Axe
did not flag it, because it cannot see what is behind a fixed element. The clock and mark now sit on
the same pill as the other header controls, at `bg-paper/92`: 82% (the button pills) leaves muted
at about 4.0:1 over ink, while 92% keeps muted, accent and ink at 4.5:1 or better in both themes
(a unit test mixes the colours in `contrast.test.ts`). This works without JS and over any future
section, unlike switching header colours per section. Separately, the agent's phase clock now
follows real time (`clockStep`, capped at 0.5 s per frame so a stall cannot skip a phase), while
motion stays capped at 0.05 s per frame (`motionStep`) so slow frames slow the drawing instead of
jumping it. Before, a slow device stretched every phase, which made the 4 s phase test fail under load.
