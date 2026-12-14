# Architecture

## Principles
Thin routes, typed content, pure logic separated from React, motion and 3D as isolated leaf
enhancements, everything verifiable by a script.

## Folder tree (target)
```
.
├─ CLAUDE.md  AGENTS.md  README.md  .nvmrc  .env.example
├─ docs/                      # this pack
├─ public/                    # favicon, og fallback, robots (generated), fonts NOT here
├─ scripts/
│  └─ check-content.ts        # fails build on malformed or placeholder published content
├─ e2e/                       # Playwright: smoke, a11y (axe), reduced-motion, navigation
├─ src/
│  ├─ app/                    # routes only: layout.tsx, page.tsx, work/, services, about, contact,
│  │                          #   styleguide/ (noindex), sitemap.ts, robots.ts, opengraph-image.tsx,
│  │                          #   not-found.tsx, error.tsx
│  ├─ components/
│  │  ├─ ui/                  # Button, Link, Tag, Container, Heading ... no motion logic
│  │  ├─ layout/              # Header, Footer, ThemeToggle, PktClock, SkipLink
│  │  ├─ motion/              # LenisProvider, Reveal, SplitHeading, Magnetic, Cursor
│  │  ├─ hero/                # HeroSection, HeroCanvas (client dynamic), AgentCanvas, AgentFallback,
│  │  │                       #   TranscriptPanel
│  │  ├─ work/                # ProjectCard, ProjectGrid, CaseStudy parts
│  │  └─ sections/            # Stats, Services, FeaturedWork, Process, Cta
│  ├─ content/
│  │  ├─ schema.ts            # zod schemas (Project, Service, Social, Profile)
│  │  ├─ projects/*.ts        # one typed file per project (status: draft | published)
│  │  ├─ profile.ts  services.ts  socials.ts
│  │  └─ index.ts             # parse + export; throws at build on invalid data
│  ├─ lib/                    # pure, unit-tested, no React
│  │  ├─ agentMachine.ts      # listening → thinking → speaking state machine
│  │  ├─ prng.ts              # seeded mulberry32
│  │  ├─ quality.ts           # device/quality tier decision (pure inputs → tier)
│  │  └─ motion/tokens.ts     # durations, eases
│  ├─ styles/                 # globals.css, tokens.css (@theme)
│  └─ assets/
│     ├─ fonts/               # woff2 for next/font/local
│     └─ work/<slug>/         # case-study images, static imports (build-time size + blur)
└─ package.json  next.config.ts  tsconfig.json  eslint.config.mjs  vitest.config.ts  playwright.config.ts
```

## Pinned versions (verified on the npm registry and a real build, 2026-12-15)
next 16.5.1 · react / react-dom 19.3.1 · typescript ^5.9 · tailwindcss 4.3.x via
`@tailwindcss/turbopack` (what the scaffold sets up) · three 0.187.0 · @types/three 0.187.0 ·
@react-three/fiber 9.8.2 · @react-three/drei 10.7.9 · gsap 3.15.1 · @gsap/react 2.1.2 ·
lenis 1.3.30 · zod 4.6.7 · vitest 5.1.2 · @playwright/test 1.66.0 · @axe-core/playwright 4.14.1 ·
eslint ^9 · @types/node ^22 · prettier 3.10. R3F 9.8 peers React `>=19 <19.4`: stay on 19.3.x.
Fonts: `@fontsource-variable/bricolage-grotesque`, `instrument-sans`, `jetbrains-mono`.

## Data flow
`src/content/*` (typed objects) → zod parse in `content/index.ts` (build time) → Server
Components receive plain props → client leaves only where interaction/motion needs them.
Images are static imports so Next knows width/height and generates blur placeholders.

## Rendering strategy
All routes statically prerendered. Dynamic OG image per project via `next/og`. No API routes in
v1. Contact is `mailto:` + copy-email button + social links (no form, no backend, no spam).

## Motion architecture
`LenisProvider` (client) mounts once in the root layout, owns the single Lenis instance, syncs it
with the GSAP ticker, exposes a hook to start/stop scroll (modals). Section components own their
own `useGSAP` scopes. A small `motion/tokens.ts` holds eases and durations; nothing else invents
timings. `gsap.matchMedia` is the only branching mechanism for reduced-motion and pointer type.

## 3D architecture
`HeroCanvas` (client, `next/dynamic` ssr:false) → `AgentCanvas` (R3F `<Canvas>`) → `AgentCore`
(points + shader material) reading a mutable `pointer`/`scroll` ref (never React state per
frame) and a `phase` from `agentMachine`. `AgentFallback` is a static SVG/CSS render of the same
composition. `quality.ts` decides tier (high/medium/low/off) from reduced motion, `?quality=`,
device memory/cores when available, and live FPS from `PerformanceMonitor`.

## Testing strategy
- Unit (Vitest): agentMachine, prng, quality tier, content schemas, formatting helpers.
- E2E (Playwright): each route loads with no console errors; axe has zero violations; keyboard
  tab order; reduced-motion renders full content; navigating `/` → `/work` → `/` leaves no
  duplicate scroll triggers or listeners.
- Perf: Lighthouse CI on production build; budgets in `quality-bar.md`.
- CI (GitHub Actions): install (`npm ci`), `npm run check`, Playwright, Lighthouse CI (warn-only
  first, then enforced in T09).

## Environments
Local dev, Vercel preview per PR, production at asifzulfiqar.xyz. No secrets needed in v1.
