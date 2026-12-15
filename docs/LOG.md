# LOG — append-only history (one entry per task; newest at the bottom)

Entry format:
```
## Txx — title — YYYY-MM-DD — branch task/Txx-slug
**Did:** what changed, in plain words.
**Files:** the important ones.
**Verified:** commands run and their results (numbers, not adjectives).
**Not verified:** what could not be tested and why.
**Decisions:** links to DECISIONS.md entries (or "none").
**Follow-ups:** ideas and issues deliberately left out of scope.
```

---

## T00 — Foundation: scaffold, tooling, CI, docs wiring — 2026-12-15 — branch task/T00-foundation
**Did:**
- Scaffolded Next.js 16.5.1 (App Router, TS, Tailwind v4, ESLint, `src/`, `@/*`) with
  `create-next-app@16.5.1 --disable-git`. It was generated in a temp dir and copied in, so CLAUDE.md, README.md and .gitignore were never overwritten.
- Kept `next.config.ts` (`cacheComponents`, `partialPrefetching`) per ADR-005.
- Removed the demo page, demo SVGs and Geist / Google Fonts.
- Applied the ADR-006 pins (eslint 9, @types/node 22, TS 5.9.3) and installed every
  `architecture.md` version exactly (`save-exact`), with no `--force` or `--legacy-peer-deps`.
- Strict tsconfig (+ `noUncheckedIndexedAccess`, `noImplicitOverride`).
- ESLint rules `no-console`, `no-explicit-any`, `consistent-type-imports`, with zero warnings allowed.
- Prettier, Vitest (node env, v8 coverage) and Playwright (build + start; chromium + Pixel 7).
- Added `mulberry32` PRNG and the agent phase machine, with unit tests.
- Minimal home page: `lang="en"`, `<main>`, one `<h1>`. Fonts self-hosted through `next/font/local`.
- CI workflow; README; `.gitignore` merged; `.env.example`, `.nvmrc` (26), `.gitattributes` (`eol=lf`, owner request).

**Environment (Step 0):**
- Node v26.13.0 · npm 11.20.0 · Windows 10 Pro 10.0.19045 (Git Bash / MSYS).
- The gate passed: ≥ 22.12, and every pinned package's engines accept Node 26.

**Files:**
- Config: `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.mjs`, `vitest.config.mts`, `playwright.config.ts`, `next.config.ts`.
- Source: `src/app/{layout,page}.tsx`, `src/styles/globals.css`, `src/lib/{prng,agentMachine}.ts` + tests, `src/assets/fonts/*`.
- Tests and CI: `e2e/smoke.spec.ts`, `.github/workflows/ci.yml`.
- Repo files: `README.md`, `.gitignore`, `.gitattributes`, `.npmrc`, `.nvmrc`, `.prettierrc.json`, `.prettierignore`, `.env.example`, `AGENTS.md`.

**Verified:**
- `node -v && npm ci && npm ls 2>&1 | tail -20 && npm run check && npm run test:e2e` exited 0.
  - `npm ci`: added 464 packages, 0 vulnerabilities. The only warning is eslint 9.39.5 "no longer supported", as expected (ADR-006).
  - `npm ls`: the 27 top-level packages match `architecture.md` exactly.
  - `npm ls --all`: exit 0, 0 invalid or missing packages; all `UNMET` entries are OPTIONAL (platform binaries and optional peers).
  - lint: 0 problems with `--max-warnings=0`. typecheck: passes.
  - Vitest: 2 files, 5 tests passed.
  - `next build`: `/` and `/_not-found` prerendered static (○).
  - Playwright: 2 passed (chromium + mobile-chromium), with no console errors, 1 `h1` "Asif Zulfiqar" and `lang="en"`.
- `npm run format:check`: all files formatted.
- `npm run test:coverage`: 100% lines and functions on `src/lib`.
- `git diff` on CLAUDE.md is empty; docs/ changes are limited to STATE, LOG and DECISIONS.
- `git ls-files --eol`: every tracked file is LF in the index, so `.gitattributes` needs no renormalization.

**Not verified:**
- The GitHub Actions run, because the owner pushes. The workflow uses checkout@v7, setup-node@v7 and upload-artifact@v7 (latest major tags checked with `git ls-remote`).
- Linux and macOS locally; only Windows was tested.
- Lighthouse and bundle sizes (T09).
- A real device.

**Decisions:** ADR-008 covers: `next typegen` before `tsc`, `vitest.config.mts`, `@vitest/coverage-v8`, the `format:check` script, `.gitattributes`, `src/styles/globals.css`, font subset + OFL licenses, the placeholder favicon, Node 26 in CI, and the temp-dir scaffold.

**Follow-ups:**
- T08: replace the scaffold default `favicon.ico` with a real icon set.
- Dependency-update task: ESLint 10 once `eslint-config-next` supports it (ADR-006).
- T01: preload and size-adjusted fallbacks for the three fonts (only `display: swap` is set now).
