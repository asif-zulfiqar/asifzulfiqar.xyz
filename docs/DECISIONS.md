# DECISIONS — why things are the way they are

Format: **ADR-NNN title** · Status · Context · Decision · Why · Trade-off.
Add an entry whenever you pick one reasonable option over another and a future reader would ask "why?".

---

## ADR-001 Project is built by AI sessions from written task specs
Status: accepted. Context: owner has a Claude Pro plan and wants an Awwwards-level portfolio while
he separately practices hand-coding in his own learning repo. Decision: tasks are specified in
`docs/tasks/`, executed one per fresh Claude Code session, reviewed by a separate senior-engineer
chat. Why: reproducible, reviewable history; small prompts; any AI can resume cold. Trade-off:
specs must be kept accurate or the docs rot (hence Definition of Done requires doc updates).

## ADR-002 Stack: Next.js App Router + Tailwind v4 + GSAP + Lenis + R3F (hero only)
Status: accepted. Decision: versions pinned in CLAUDE.md, verified against the npm registry and a
real `next build` on 2026-12-15 (see ADR-006). Why: this is the dominant stack for award-style
sites and demonstrates the exact skills agencies hire for. GSAP is free for commercial use
including SplitText and ScrollTrigger under GSAP's standard license. Trade-off: heavier than a
static site, so performance budgets are enforced (quality-bar.md) and 3D is lazy and hero-only.

## ADR-003 3D concept: "Agent Core" instead of a generic waveform or neon orb
Status: direction accepted by owner (an AI-agent entity that reacts to cursor and scroll); the
specific design below is the engineer's proposal, to be confirmed when he sees T04. Decision: a particle entity whose three states mirror a real voice-agent pipeline:
listening (STT) → thinking (LLM) → speaking (TTS), driven by a pure state machine. Rendered as
dark dots on paper, not a glowing neon orb. Why: ties the visual to the owner's actual
specialization and avoids the most common AI-site cliché. Trade-off: needs adaptive quality and a
fallback; hero-only in v1 (a persistent cross-page canvas is a possible later upgrade).

## ADR-004 Typography direction (proposed, confirm on /styleguide in T01)
Status: proposed. Decision: display = Bricolage Grotesque (variable), body = Instrument Sans
(variable), mono = JetBrains Mono (variable), self-hosted via `next/font/local` from
`@fontsource-variable/*` files. Why: avoids the over-used Space Grotesk + Inter + JetBrains trio
and has real personality at display sizes; self-hosting avoids a build-time dependency on Google
Fonts. Trade-off: owner may prefer other fonts; tokens make swapping a one-line change.

## ADR-005 Keep Next 16 scaffold defaults: cacheComponents + partialPrefetching
Status: accepted, revisit if it causes animation bugs. Context: `create-next-app@16.5.1` enables
both flags. With `cacheComponents`, client navigation uses React `<Activity>`: the previous route
is hidden, not unmounted, and its effects are cleaned up then re-created on return. Decision: keep
the defaults. Consequence: every GSAP/Lenis/three effect must be teardown-safe and idempotent;
T02 has an acceptance test for it. Escape hatch: set both flags false in `next.config.ts` and
record a new ADR if bugs are not fixable cleanly. Also: no `Date.now()`/`Math.random()` in server
render paths (use client components or `use cache` per Next docs in `node_modules/next/dist/docs/`).

## ADR-006 Toolchain pins from the smoke build (2026-12-15)
Status: accepted. Context: a throwaway scaffold with all dependencies was built before this spec
was written. Findings: (1) `create-next-app@16.5.1` installs ESLint ^10 but `eslint-config-next`
16.5.1 depends on `eslint-plugin-react`, which only supports ESLint ≤ 9, so pin ESLint ^9 (npm
prints it as "no longer supported": accepted until `eslint-config-next` supports 10).
(2) `vitest@5.1.2` needs `@types/node` ^22 or ≥24 and Node ^22.12 or ^24, but the scaffold ships
`@types/node` ^20, so use `@types/node` ^22. (3) `eslint-config-next` requires TypeScript < 6.1,
so stay on TypeScript 5.9 even though npm `latest` is newer. (4) The React purity lint rejects
`Math.random()` in render, so particle generation uses a seeded PRNG (`mulberry32`). (5) Google
Fonts could not be fetched in the sandbox, so fonts are self-hosted. Decision: apply all five in T00.
Why: this installs with zero `--force`/`--legacy-peer-deps` and builds clean. Trade-off: some pins
lag `latest`; revisit in a dedicated dependency-update task, never inside a feature task.

## ADR-007 The owner does all git; Claude Code never commits, branches or pushes
Status: accepted (owner instruction, 2026-12-15). Context: the first Claude Code session started
committing on its own because the pack told it to use branches and conventional commits. Decision:
Claude Code only edits the working tree and runs read-only git. At Handoff it prints the status,
diff stat and suggested commit message(s); the owner reviews and commits. Why: the owner wants
to read every change before it enters history, and the history should be his. Trade-off: one
manual step per task; the suggested messages keep it quick.
