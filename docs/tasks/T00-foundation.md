# T00 — Foundation: scaffold, tooling, CI, docs wiring

**Depends on:** nothing. **Suggested branch (owner creates it):** `task/T00-foundation`.

## Goal
A clean, strict, testable Next.js project that builds and deploys, with the quality tooling in
place, so every later task starts from a green baseline.

## Step 0 — environment gate (do first, report, then continue or stop)
Run `node -v`, `npm -v`, `uname -a` (macOS: `sw_vers`). The pinned toolchain needs Node ^22.12
or ^24 (vitest 5.1.2 and vite 8 require it; Next needs ≥ 20.9). Official Node 24 binaries need
macOS ≥ 13.5. If this machine cannot run Node ≥ 22.12, STOP and tell the owner: do not
downgrade dependencies on your own. Options to propose: develop in a cloud environment (e.g.
GitHub Codespaces), upgrade the OS, or approve a documented fallback with Node 20.19 and an older
Vitest recorded in DECISIONS.md.

## Scope
1. Scaffold in the repo root (the repo already contains CLAUDE.md and docs/; do not overwrite
   them): `npx create-next-app@16.5.1 . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git`.
   The repo already has the owner's `README.md` and `.gitignore`: merge into them (keep his
   content, add what is missing), never overwrite blindly. If the tool refuses a non-empty
   directory, scaffold in a temp dir and move files in. Do not run any git command that writes.
   Keep the scaffolded `AGENTS.md` (CLAUDE.md imports it). Remove demo page content and assets.
2. Apply ADR-006 pins with zero `--force` / `--legacy-peer-deps`: `eslint@^9`, `@types/node@^22`,
   TypeScript 5.9.x. Report the exact `npm ls` result.
3. Install: `gsap @gsap/react lenis three @react-three/fiber @react-three/drei zod` and dev
   `@types/three vitest @playwright/test @axe-core/playwright prettier`, plus
   `@fontsource-variable/bricolage-grotesque @fontsource-variable/instrument-sans @fontsource-variable/jetbrains-mono`.
   Use the exact versions listed in `docs/architecture.md`; save exact versions (`save-exact=true`
   in `.npmrc`).
4. Config: `.nvmrc` (major from step 0), `tsconfig` strict plus `noUncheckedIndexedAccess`,
   `noImplicitOverride`; ESLint flat config extended with `no-console` (error), `no-explicit-any`,
   `consistent-type-imports`; Prettier config + `.prettierignore`; `vitest.config.ts` (node
   environment, `src/**/*.test.ts`, coverage v8); `playwright.config.ts` (webServer =
   `npm run build && npm run start`, projects: chromium + mobile Chromium).
5. Scripts in `package.json`: `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`),
   `test`, `test:e2e`, `format`, and `check` = lint + typecheck + test + build.
6. Move `src/lib/prng.ts` (seeded `mulberry32`) and `src/lib/agentMachine.ts` placeholder with
   one real unit test each (prng determinism; machine cycles states). They prove the test
   pipeline end to end.
7. A minimal home page: a real `<h1>` ("Asif Zulfiqar"), `<main>`, correct `lang`, one e2e smoke
   test (loads, no console errors, one h1).
8. CI: `.github/workflows/ci.yml` on push and PR: setup-node from `.nvmrc`, `npm ci`,
   `npm run check`, install Playwright browsers, `npm run test:e2e`.
9. `README.md`: what the project is, how to run, the docs workflow, scripts table. `.gitignore`
   complete. `.env.example` (empty with a comment). `LICENSE` is the owner's choice: do not add one.
10. Fonts: self-host via `next/font/local` from the fontsource woff2 files (copy into
    `src/assets/fonts/`); Google Fonts is not used (ADR-006).
11. Confirm the scaffold's `next.config.ts` (`cacheComponents`, `partialPrefetching`) is kept as
    per ADR-005 and that `npm run build` passes.

## Out of scope
Design tokens, layout components, motion, 3D, content (T01+). No styling beyond defaults.

## Acceptance criteria
- Fresh clone → `npm ci` → `npm run check` passes with no flags beyond the documented ones.
- `npm ls` reports no invalid or missing peers. No `--force` / `--legacy-peer-deps` anywhere,
  including CI and docs.
- TypeScript strict; ESLint passes with zero warnings; Prettier check passes.
- Vitest runs ≥ 2 tests; Playwright smoke passes locally and in CI.
- `npm run build` completes and `next start` serves `/` with an `<h1>`.
- CLAUDE.md and docs/ are untouched except STATE/LOG/DECISIONS updates.
- Pinned versions match `docs/architecture.md` (or deviations are recorded in DECISIONS.md).

## Verify
`node -v && npm ci && npm ls 2>&1 | tail -20 && npm run check && npm run test:e2e`; open the
GitHub Actions workflow file is valid (the owner pushes and reports the run result); `git status --short`
lists only intended files. You print the suggested commit message(s); you do not commit.

## Handoff
Replace `docs/STATE.md` (what exists, versions, next task = T01). Append the T00 entry to
`docs/LOG.md`. Add ADRs for any deviation. Review packet per `docs/README.md`, including the
Step 0 environment report, suggested commit message(s), and (after the owner pushes) the CI run link.
