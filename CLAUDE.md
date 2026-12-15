# asifzulfiqar.xyz — portfolio of Asif Zulfiqar

@AGENTS.md

Awwwards-grade personal portfolio for a full-stack / voice-AI developer. The site is the proof of
engineering: every visible detail and every line of code is judged by senior engineers and
agencies. Treat it like a production product, not a demo.

## How you work here (read this first, every session)
1. Read `docs/STATE.md` (where the project is now). Do not read the whole `docs/` tree.
2. Do the ONE task file you were pointed to (`docs/tasks/Txx-*.md`). Nothing else. Out-of-scope
   ideas go into `docs/LOG.md` under "Follow-ups", not into code.
3. Plan first: write the plan (files to touch, risks, how you will verify) and show it before
   editing, unless the task file says otherwise.
4. Finish only when the task's Acceptance criteria are all met AND you ran its Verify commands
   AND you did its Handoff (STATE.md replaced, LOG.md appended, DECISIONS.md if you made a
   non-obvious choice).
5. If the task is wrong, ambiguous, or blocked: stop and say so. Do not improvise scope.

Docs map (open only when needed, by plain path): `docs/00-brief.md` positioning and content
rules · `docs/architecture.md` folders and data flow · `docs/design-system.md` tokens, type,
motion, the 3D "Agent Core" · `docs/quality-bar.md` budgets · `docs/content-checklist.md`
what the owner must supply · `docs/content-style.md` voice and copy rules (read before writing any text) ·
`docs/design-direction.md` approved visual direction · `docs/DECISIONS.md` why things are the way they are.

## Stack (pinned — do not bump without a DECISIONS.md entry)
- Next.js 16.5 App Router, React 19.3, TypeScript 5.9 strict. Tailwind CSS v4 (CSS-first
  `@theme` tokens, no tailwind.config.js). Node ≥ 22.12 (owner runs Node 26; `.nvmrc` records the
  major actually used; the dependency set was smoke-built on Node 22, see ADR-006).
- Motion: GSAP 3.15 (+ `@gsap/react`, ScrollTrigger, SplitText — all free under GSAP's
  standard license) and Lenis 1.3. Use `useGSAP`, never raw `useEffect` for GSAP.
- 3D: three 0.187, @react-three/fiber 9, @react-three/drei 10 — hero only, lazy loaded.
- Data/validation: zod 4. Tests: Vitest 5 (unit), Playwright + @axe-core/playwright (e2e/a11y).
- ESLint 9 (flat config, `eslint-config-next`), Prettier. No other runtime dependencies
  without a DECISIONS.md entry. Fewer dependencies is a feature.
- Next 16 differs from older versions. Before using any Next API, read the matching file in
  `node_modules/next/dist/docs/`. This project runs with `cacheComponents` and
  `partialPrefetching` enabled (scaffold defaults): see ADR-005.
- NEVER use `--force` or `--legacy-peer-deps`. A peer-dependency conflict is a finding:
  stop and report it with the exact error.

## Commands
`npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm run test`
(Vitest) · `npm run test:e2e` (Playwright) · `npm run check` (lint + typecheck + test + build;
must pass before you call any task done).

## Architecture rules
- Server Components by default. Add `'use client'` only at the smallest leaf that needs state,
  effects, GSAP, Lenis, or three. `next/dynamic({ ssr: false })` is only legal inside a Client
  Component.
- Folder contract (details in `docs/architecture.md`): `src/app` routes only (thin) ·
  `src/components/{ui,layout,motion,hero,work,sections}` · `src/lib` pure logic (no React) ·
  `src/content` typed data + zod schemas · `src/styles` tokens · `src/assets` static imports.
- Pure logic (state machines, math, formatting, schema parsing) lives in `src/lib` or
  `src/content`, has no React/DOM imports, and has unit tests. Components stay thin.
- Content is data, not JSX. Sections receive typed props from `src/content`, parsed by zod at
  build time. A malformed content file must fail the build, not the browser.
- No `any`, no `@ts-ignore` / `@ts-expect-error` without a one-line reason, no non-null `!`
  assertions, no default exports except where Next requires them (page, layout, route files).
- No magic numbers for design: colors, spacing, durations, eases come from tokens
  (`src/styles/tokens.css`, `src/lib/motion/tokens.ts`). No raw hex in components.
- Components under ~150 lines. If bigger, split by responsibility, not by line count.
- Render must be pure: no `Math.random`, `Date.now`, or `new Date()` during render (the React
  purity lint enforces this). Use a seeded PRNG (`src/lib/prng.ts`) or compute in an effect.
- Server-rendered output must be correct with JavaScript disabled for all text content.

## Motion rules
- One Lenis instance, one provider, synced with GSAP: `lenis.on('scroll', ScrollTrigger.update)`,
  `gsap.ticker.add(t => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`, Lenis `autoRaf:false`.
- Every animation is created in `useGSAP` with a scope ref and is fully cleaned up. Routes can be
  hidden and re-shown (React Activity): effects must be safe to tear down and re-create, with no
  duplicated triggers or listeners (task T02 tests this).
- Animate `transform` and `opacity` only. Never animate layout properties (width, height, top).
- `prefers-reduced-motion: reduce` turns off smooth scroll, pinning, parallax, cursor effects and
  the 3D animation loop. Content stays fully readable and usable. Use `gsap.matchMedia`.
- Desktop-only effects (custom cursor, pinned horizontal scroll) are gated by
  `(hover: hover) and (pointer: fine)` and min-width; touch gets a simpler, still-good layout.
- After fonts/images load, call `ScrollTrigger.refresh()` once (debounced), never in a loop.

## 3D rules (the "Agent Core", see docs/design-system.md)
- 3D is a hero-only enhancement. The `<h1>` is the LCP element; the canvas mounts after first
  paint and must never delay it.
- Canvas is loaded via a Client Component wrapper using `next/dynamic` with `ssr:false`.
- Adaptive quality (drei `PerformanceMonitor`), `dpr` capped at 2, pause when off-screen or tab
  hidden, `frameloop="demand"` when idle if possible. Always a static fallback (WebGL
  unavailable, reduced motion, low-end, `?quality=low`).
- No per-frame allocations in `useFrame`. Reuse vectors. Dispose geometries/materials on unmount.
- No bloom/glow neon look. The agent is rendered as dark dots on light paper (inverted in dark
  theme); the accent color appears only in the "speaking" state.

## Content integrity (hard rule — this is a trust product)
- Never invent facts, numbers, clients, testimonials, awards, or tools. Every metric in
  `src/content` has a `source` field naming where the owner got it. If the owner has not
  supplied a fact, leave a typed `TODO` placeholder that fails the `check:content` script for
  published items, and report it in Handoff.
- Never include client-confidential details, credentials, internal URLs, or any code, copy,
  screenshots or data belonging to an employer. Case studies describe what the owner built and
  learned, in the owner's words.
- Placeholder/dev content must be visibly marked `draft: true` and excluded from production
  output (sitemap, JSON-LD, listings).

- Copy must follow `docs/content-style.md`: plain, specific, human. No AI-sounding filler.

## Quality bar (details and budgets in docs/quality-bar.md)
- Lighthouse (mobile, production build): Performance ≥ 90, Accessibility 100, Best Practices
  ≥ 95, SEO 100 on `/`, `/work`, and a case study. LCP < 2.5s, CLS < 0.05, INP < 200ms.
- Initial JS for `/` excluding the lazy 3D chunk: stay within the budget in quality-bar.md.
- Zero axe violations on every route. Full keyboard navigation with visible focus. Contrast AA.
- Semantic HTML (one `h1`, landmarks, headings in order). All images have meaningful `alt`
  or `alt=""` if decorative. No layout shift from images/fonts (explicit dimensions, `next/font`).

## Git: the owner does ALL git (hard rule)
- NEVER run any git command that changes anything: no `git init`, `add`, `commit`, `push`,
  `pull`, `merge`, `rebase`, `checkout`/`switch`, `branch`, `tag`, `stash`, `reset`, `restore`,
  `clean`, and no `gh` commands that create or change anything (PRs, repos, releases). Never
  create branches, commits, PRs or repositories, and never touch `.git/`.
- Read-only git is fine: `git status`, `git diff`, `git log`, `git show`.
- If a tool offers to init git or commit (for example `create-next-app`), skip it
  (`--disable-git`).
- At the end of each task, your Handoff prints: `git status --short`, `git diff --stat`, and a
  suggested conventional-commit message (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `perf:`,
  `refactor:`; imperative subject ≤ 72 chars; one message per logical chunk if the work splits
  cleanly). The owner reads the diff and commits it himself.
- Never write secrets, `.env*`, or `node_modules` content into tracked files. `.env.example`
  documents any variable.

## Definition of Done (every task)
Acceptance criteria met · `npm run check` green · task Verify steps run and results pasted in
Handoff · accessibility and reduced-motion behavior verified for anything visual or animated ·
docs updated (STATE replaced, LOG appended, DECISIONS if applicable) · no TODO/console.log left ·
no dead code or unused dependency.

## Communication
- Be direct. State what you did, what you verified, and what you could not verify. Never claim
  something works without running it. If you could not test on a real device, say so.
- Ask the owner (Asif) only for things that only he can supply (content, photos, links, taste
  calls). Decide everything else, and record non-obvious decisions in `docs/DECISIONS.md`.
