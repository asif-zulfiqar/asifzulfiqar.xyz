# asifzulfiqar.xyz

Personal portfolio of Asif Zulfiqar, a full-stack and voice-AI developer. The site is built as a
production product: strict TypeScript, typed content, tested pure logic, and enforced
performance and accessibility budgets.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript 5.9 (strict) · Tailwind CSS v4 ·
GSAP + Lenis (motion) · three.js / React Three Fiber (hero only) · zod · Vitest · Playwright + axe.
Exact versions are pinned in `package.json`; the reasons are in `docs/DECISIONS.md`.

## Run it locally

Requires Node ≥ 22.12 (the version used is in `.nvmrc`).

```bash
npm ci
npm run dev        # http://localhost:3000
```

Before calling any change done:

```bash
npm run check      # lint + typecheck + unit tests + production build
npm run test:e2e   # Playwright (first run: npx playwright install chromium)
```

## Scripts

| Script                  | What it does                                                     |
| ----------------------- | ---------------------------------------------------------------- |
| `npm run dev`           | Start the dev server                                             |
| `npm run build`         | Production build                                                 |
| `npm run start`         | Serve the production build                                       |
| `npm run lint`          | ESLint, zero warnings allowed                                    |
| `npm run typecheck`     | `tsc --noEmit`                                                   |
| `npm run test`          | Vitest unit tests (`src/**/*.test.ts`)                           |
| `npm run test:coverage` | Unit tests with v8 coverage                                      |
| `npm run test:e2e`      | Playwright e2e (builds and starts the app; chromium + mobile)    |
| `npm run format`        | Format with Prettier                                             |
| `npm run format:check`  | Verify formatting (run in CI)                                    |
| `npm run check`         | lint + typecheck + test + build: must pass before a task is done |

## How this project is built

Work happens in small, written tasks. `docs/` is the project's memory:

- `docs/STATE.md`: where the project is right now.
- `docs/tasks/Txx-*.md`: one work order per task, done in order.
- `docs/LOG.md`: append-only history, one entry per task.
- `docs/DECISIONS.md`: why things are the way they are.

See `docs/README.md` for the full loop and `CLAUDE.md` for the engineering rules.

## Layout

```
src/app        routes only
src/components ui, layout, motion, hero, work, sections
src/content    typed content + zod schemas
src/lib        pure logic, unit tested
src/styles     global CSS and tokens
src/assets     fonts and static images
e2e/           Playwright tests
```
