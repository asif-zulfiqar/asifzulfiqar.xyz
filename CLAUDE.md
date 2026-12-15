# asifzulfiqar.xyz

@AGENTS.md

Personal portfolio of Asif Zulfiqar, a full-stack and voice-AI developer. It is judged as
engineering work: build it like a production product, not a demo.

## Every session
1. Read `docs/STATE.md`. Open other docs only when the task needs them: `docs/design.md` (look,
   colour tokens, motion), `docs/content.md` (copy rules, what the owner supplies),
   `docs/DECISIONS.md` (why things are the way they are).
2. Do the ONE task file you were pointed to (`docs/tasks/`). Nothing else. Ideas outside the
   task go into your final message as follow-ups, not into code.
3. Show a short plan before editing. If the task is wrong, unclear or blocked, stop and say so.
4. Done means: acceptance met, `npm run check` green, the task's Verify steps run, and the
   Handoff below completed.

## Handoff (end of every task)
- Replace `docs/STATE.md` (keep it short: what exists, what is next, known issues).
- Add to `docs/DECISIONS.md` only for a non-obvious choice. No other doc files, no logs.
- Print `git status --short`, `git diff --stat`, and one suggested commit message
  (`feat:` / `fix:` / `chore:` / `docs:` / `test:` / `perf:` / `refactor:`, imperative, <= 72 chars).
- List anything you could not verify.

## Git: the owner does ALL git
Never run a git command that changes anything (init, add, commit, push, pull, merge, checkout,
branch, stash, reset, restore, clean, tag) and never touch `.git/`. No `gh` write commands.
Read-only is fine: `git status`, `git diff`, `git log`, `git show`. Skip any tool that offers to
init git or commit.

## Stack (pinned, do not bump without a DECISIONS.md entry)
Next.js 16.5 App Router, React 19.3, TypeScript 5.9 strict, Tailwind v4 (CSS-first `@theme`),
GSAP 3.15 + `@gsap/react` + Lenis 1.3, Vitest, Playwright + axe. Node >= 22.12.
- Next 16 differs from older versions: read the matching guide in `node_modules/next/dist/docs/`
  before using a Next API. `cacheComponents` is on, so route changes hide and re-show pages
  (React Activity): every effect must be safe to tear down and re-create (ADR-005).
- Add a dependency only when the task needs it. Never use `--force` or `--legacy-peer-deps`: a
  peer conflict is a finding, so stop and report the exact error.
- No Math.random, Date.now or new Date during render. Use `src/lib/prng.ts` or an effect.

## Code rules
- Server Components by default; `'use client'` only on the smallest leaf that needs state,
  effects, GSAP or Lenis.
- Content is data, not JSX: typed objects in `src/content`. Pure logic (state machines, maths,
  formatting) lives in `src/lib`, has no React or DOM imports, and has unit tests.
- No `any`, no `@ts-ignore`, no non-null `!`, no default exports except where Next requires them.
- Components stay small (about 150 lines). Split by responsibility.
- Progressive enhancement: every section is complete and readable with JavaScript off and with
  reduced motion. Scroll stories (pinning, sticky panels, line drawing) are added by JS through a
  class under `gsap.matchMedia`; they never hide content in the default state.
- **Colours have ONE source: `src/styles/tokens.css`.** No hex or rgb/hsl literal anywhere else:
  not in components, not in canvas code (read tokens with `getComputedStyle`), not in SVG (use
  `var(--accent)`). Changing the palette means editing that one file. A test enforces this.
- Motion: one Lenis instance synced with GSAP (`lenis.on('scroll', ScrollTrigger.update)`,
  `gsap.ticker.add(t => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`, `autoRaf: false`).
  Create animations in `useGSAP` with a scope and clean up fully. Animate transform and opacity
  only. Gate desktop-only effects (cursor, pinned horizontal scroll) with
  `(hover: hover) and (pointer: fine)` and width. `prefers-reduced-motion` turns off smooth
  scroll, pinning, parallax, cursor effects and the agent loop; content stays complete.

## Quality bar
Measured on a production build: Lighthouse mobile Performance >= 90, Accessibility 100, Best
Practices >= 95, SEO 100; LCP < 2.5 s (the `<h1>`, never a canvas), CLS < 0.05. Zero axe
violations in both themes. Keyboard-usable with a visible focus ring, AA contrast, one `h1` per
page, text works with JavaScript disabled, touch targets >= 44 px, works at 320 px width.
Initial JS for `/` <= 170 kB gzip; if that is wrong, change it with evidence in DECISIONS.md.

## Content integrity (this is a trust product)
Never invent facts, numbers, clients, testimonials or tools. Anything the owner has not supplied
is visibly marked as sample/draft. Never include employer or client IP, names, screenshots or
credentials. Copy follows `docs/content.md`.

## Communication
Be direct. Say what you did, what you verified and what you could not. Never claim something
works without running it. Ask the owner only for things only he can supply (content, photos,
taste calls); decide the rest.
