# STATE — current snapshot (replace this file at the end of every task; never append)

- **Last updated:** 2026-12-15 (end of T00)
- **Repo status:** foundation in the working tree; the owner reviews and commits it (ADR-007).
- **Last merged task:** T00 (once the owner commits it)
- **Next task:** `docs/tasks/T01-design-system-shell.md`
- **Live URL:** none (old portfolio at asifzulfiqar.vercel.app; target domain asifzulfiqar.xyz)

## What exists
- Next.js 16.5.1 App Router app (scaffolded by `create-next-app@16.5.1`).
  - `cacheComponents` and `partialPrefetching` are kept (ADR-005).
  - Tailwind v4 via `@tailwindcss/turbopack`.
- `/`: `<html lang="en">` › `<main>` › `<h1>Asif Zulfiqar</h1>`, statically prerendered. No styling beyond defaults.
- Fonts are self-hosted with `next/font/local` from `src/assets/fonts/`, with OFL licenses alongside.
  - CSS variables: `--font-bricolage`, `--font-instrument`, `--font-jetbrains`.
  - Tailwind maps them to `font-display`, `font-sans`, `font-mono`.
  - The body uses `font-sans`.
- Pure logic:
  - `src/lib/prng.ts` (`mulberry32`).
  - `src/lib/agentMachine.ts` (`AGENT_PHASES`, `nextPhase`: listening → thinking → speaking → listening; placeholder for T04).
- Tests:
  - 5 Vitest unit tests (`src/**/*.test.ts`).
  - Playwright smoke `e2e/smoke.spec.ts` on chromium and mobile-chromium (Pixel 7).
  - `@axe-core/playwright` is installed but not used yet (T01+).
- Tooling:
  - TS strict + `noUncheckedIndexedAccess` + `noImplicitOverride`.
  - ESLint 9 flat config with `no-console`, `no-explicit-any` and `consistent-type-imports` as errors; `--max-warnings=0`.
  - Prettier (`endOfLine: lf`) and `.gitattributes` `eol=lf`.
  - `.npmrc` `save-exact=true`.
  - `.nvmrc` = 26.
- Scripts: `dev`, `build`, `start`, `lint`, `typecheck` (`next typegen && tsc --noEmit`), `test`,
  `test:coverage`, `test:e2e`, `format`, `format:check`, `check`.
- CI: `.github/workflows/ci.yml` runs on push and PR: `npm ci` → `format:check` → `check` → Playwright chromium → `test:e2e`.
  It has not run on GitHub yet.

## Versions (exact, from `npm ls`)
- **Framework:** next 16.5.1 · react / react-dom 19.3.1 · typescript 5.9.3 · tailwindcss and @tailwindcss/turbopack 4.3.3.
- **Motion and 3D:** gsap 3.15.1 · @gsap/react 2.1.2 · lenis 1.3.30 · three / @types/three 0.187.0 ·
  @react-three/fiber 9.8.2 · @react-three/drei 10.7.9.
- **Data:** zod 4.6.7.
- **Testing:** vitest and @vitest/coverage-v8 5.1.2 · @playwright/test 1.66.0 · @axe-core/playwright 4.14.1.
- **Lint and format:** eslint 9.39.5 · eslint-config-next 16.5.1 · prettier 3.10.3.
- **Types:** @types/node 22.20.8 · @types/react 19.3.4 · @types/react-dom 19.3.0.
- **Fonts:** @fontsource-variable bricolage-grotesque 5.3.2, instrument-sans 5.3.1, jetbrains-mono 5.3.1.

## Known issues / risks
- `npm install` warns that eslint 9.39.5 is "no longer supported". This is expected (ADR-006).
- The favicon is still the scaffold default (ADR-008); T08 replaces it.
- CI runs on Node 26 (from `.nvmrc`). Locally verified on Node 26.13.0 / Windows only.
- Content (case studies, photo, bio facts) comes from the owner; see `content-checklist.md`.

## Open questions for the owner
- Push and report the first GitHub Actions run result and link.
- Everything in `docs/content-checklist.md`.

## Quality numbers (latest production build)
Lighthouse and bundle size have not been measured yet (T09). The build prerenders `/` and `/_not-found` as static.
