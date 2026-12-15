# asifzulfiqar.xyz

Personal portfolio of Asif Zulfiqar, a full-stack and voice-AI developer.

**Stack:** Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, GSAP and Lenis,
Vitest, Playwright and axe. Exact versions are pinned in `package.json`; the reasons are in
`docs/DECISIONS.md`.

## Run it

Requires Node 22.12 or newer (`.nvmrc` has the version used).

```bash
npm ci
npm run dev       # http://localhost:3000
npm run check     # lint, typecheck, unit tests, production build
npm run test:e2e  # Playwright (first run: npx playwright install chromium)
```

## Project notes

- `docs/STATE.md` is where the project is now.
- `docs/design.md` is the visual direction and colour tokens.
- `docs/content.md` is the copy rules.
- `CLAUDE.md` has the engineering rules.
