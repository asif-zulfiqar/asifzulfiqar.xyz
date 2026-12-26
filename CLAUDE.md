# asifzulfiqar.xyz

@AGENTS.md

Portfolio of Asif Zulfiqar, a full-stack developer. It has two readers: a client deciding
whether to send a message, and a developer judging the code. Build it like a production product.

## Every session
1. Read `docs/STATE.md`, then the ONE task file you were pointed to. Open `docs/design.md`,
   `docs/content.md` and `docs/DECISIONS.md` when the task refers to them.
2. The approved design is a working page: `docs/reference/keyboard-v2/` (`index.html`,
   `content.js`, `page.js`, `keyboard.js`). Match its look, copy and behaviour. It is a
   reference, not code to paste: rebuild it with the rules below.
3. Show a short plan and wait for approval. If the task is wrong, unclear or blocked, say so.
4. Do only that task. Other ideas go in your final message, not in code.
5. Done means: every acceptance point met, `npm run check` and `npm run format:check` green, the
   Verify steps run without e2e specs, screenshots of the finished build compared with the reference,
   and the handoff completed.
6. Do not run e2e specs on the owner's laptop. The suite is up to date since the launch check: change the specs your task
   touches, and the owner runs the suite on GitHub (Actions, CI, "Run workflow").

## Handoff (end of every task)
- Replace `docs/STATE.md` (short: what exists, what is next, known issues).
- Add to `docs/DECISIONS.md` only for a non-obvious choice. No other docs, no logs.
- Print `git status --short`, `git diff --stat` and one commit message (`feat:` / `fix:` /
  `chore:` / `docs:` / `test:` / `perf:` / `refactor:`, imperative, at most 72 characters).
  The message is that text only: no `Co-Authored-By`, `Claude-Session`, "Generated with" or other
  tool line.
- List what you could not verify.

## Git: the owner does ALL git
Never run a git command that changes anything (add, commit, push, pull, merge, checkout, branch,
stash, reset, restore, clean, tag, init) and never touch `.git/`. No `gh` write commands.
Read-only commands are fine. Delete files with normal file commands, not `git rm`.

## Stack (pinned)
Next.js 16.5 App Router, React 19.3, TypeScript 5.9 strict, Tailwind v4 (CSS-first `@theme`),
three.js 0.187 (no React Three Fiber), GSAP 3.15 + `@gsap/react` + Lenis 1.3, Vitest,
Playwright + axe. Node 22.12 or newer.
- Next 16 differs from older versions: read the matching guide in `node_modules/next/dist/docs/`
  before using a Next API. `cacheComponents` is on, so route changes hide and re-show pages:
  every effect must be safe to tear down and re-create (ADR-005).
- Add a dependency only when the task says so. Never use `--force` or `--legacy-peer-deps`.
- No `Math.random`, `Date.now` or `new Date` during render.

## Code rules
- Server Components by default. `'use client'` only on the smallest leaf that needs it.
- Content is typed data in `src/content`, not text inside JSX. Pure logic lives in `src/lib`,
  without React or DOM imports, and has unit tests.
- No `any`, `@ts-ignore` or non-null `!`. No default exports except where Next needs them.
- Components stay near 150 lines. Split by responsibility.
- Style with Tailwind and the tokens. Use a CSS module only for what Tailwind cannot say clearly.
- **Colours have ONE source: `src/styles/tokens.css`.** No hex, rgb or hsl anywhere else,
  including canvas code and SVG. A test enforces it.
- Every section is complete and readable with JavaScript off and with reduced motion. JavaScript
  adds motion; it never reveals content that was hidden.

## Motion
- **Text never animates on scroll.** No fades, slides, fills, letter or word effects, and no
  size, width or weight changes. The owner rejected this twice. Text is simply there.
- What moves: the 3D keyboard, the rotating word in the hero, project screens inside their
  frames, the panels of Services and Process, sideways and as a whole, keycap presses on buttons,
  the FAQ answer panel, and the digits of the footer clock.
- One Lenis instance, driven by the GSAP ticker (`src/components/motion`). Create animations in
  `useGSAP` with a scope and clean up fully. Animate transform and opacity only.
- `prefers-reduced-motion` turns off smooth scroll, pinning, the rotating word and keyboard
  springs. The keyboard still shows and still changes state, without movement.

## Quality bar
Production build: Lighthouse mobile Performance 90+, Accessibility 100, Best Practices 95+,
SEO 100; LCP under 2.5 s and never the canvas; CLS under 0.05; no axe violations; works at
320 px; touch targets 44 px; one `h1` per page. Initial JS for `/` at most 170 kB gzip: three.js,
GSAP and Lenis load after hydration in their own chunks.

## Content
Never invent facts, numbers, clients, quotes, results or tools. No employer names or contract
details: this repo is public. Copy follows `docs/content.md`.

## Communication
Be direct. Say what you did, what you checked and what you could not. Never claim something works
without running it. Ask the owner only for things only he can supply.
