# Quality bar (budgets, how to measure, what blocks a merge)

Measured on a **production build** (`next build && next start`), never on `next dev`.

## Core Web Vitals and Lighthouse (mobile profile, Lighthouse default throttling)
| Metric | Target | Applies to |
|---|---|---|
| Lighthouse Performance | ≥ 90 (stretch 95) | `/`, `/work`, one case study |
| Lighthouse Accessibility | 100 | all routes |
| Lighthouse Best Practices | ≥ 95 | all routes |
| Lighthouse SEO | 100 | all indexable routes |
| LCP | < 2.5 s (the `<h1>`, not the canvas) | `/` |
| CLS | < 0.05 | all |
| INP / TBT | INP < 200 ms; TBT < 200 ms | `/` |

If the hero 3D makes Performance miss 90 on mobile, the order of fixes is: later mount →
fewer points → lower dpr → smaller shader → static fallback on that tier. The score is not
bought by deleting the 3D unless every step above failed; record the numbers in LOG.md.

## Bundle budgets (gzip, from `next build` output; initial JS for the route)
- `/` initial JS excluding the lazy 3D chunk: ≤ 170 kB. GSAP core + ScrollTrigger + SplitText
  and Lenis are the big items: import only what is used (`gsap/ScrollTrigger`, not the world).
- 3D chunk (three + r3f + drei subset + shader): ≤ 330 kB. Import from `three` narrowly and
  from `@react-three/drei` by name only (`PerformanceMonitor`); do not import drei helpers
  that pull large dependencies.
- Images: AVIF/WebP via `next/image`, hero/case images ≤ 200 kB each at display size, `sizes`
  set honestly, `priority` only on the LCP image if there is one.
- Fonts: ≤ 3 variable files preloaded, latin subset only.
These numbers are starting budgets. If a budget is wrong, change it with a DECISIONS.md entry
and evidence, never silently.

## Accessibility
- axe via Playwright: zero violations on every route, in both themes, with reduced motion on
  and off.
- Keyboard: full navigation, logical order, visible focus ring, skip link, no keyboard traps,
  menus/dialogs trap focus correctly and restore it.
- Contrast AA in both themes (text and UI components). Do not rely on color alone for state.
- Motion: `prefers-reduced-motion` honored; there is a visible pause control for the hero
  animation; nothing flashes more than 3 times per second.
- Semantics: one `h1` per page, ordered headings, landmarks (`header`, `nav`, `main`,
  `footer`), buttons are buttons and links are links, form-free (no forms in v1).
- Touch targets ≥ 44×44 px. Text can zoom to 200% without loss. Works at 320 px width.

## SEO
Per-page `metadata` (title template, description, canonical), Open Graph and Twitter cards with
generated images, `sitemap.xml` and `robots.txt` (draft content excluded; `/styleguide`
noindex), JSON-LD (`Person`, `WebSite`; `CreativeWork` per case study), semantic URLs,
no broken internal links, `lang` set, 404 page useful. Content that must rank (name + role +
services) is real text in the HTML, not inside the canvas or an image.

## Engineering
- `npm run check` (lint + typecheck + unit tests + build) green; CI runs it on every PR.
- Test coverage focus: pure logic and content schemas ≥ 90% lines; no coverage theater on JSX.
- No `console.*`, no unused exports/dependencies, no TODO comments in merged code.
- Browsers: latest Chrome, Safari (macOS + iOS), Firefox; Edge. Test WebGL fallback by
  disabling WebGL. Real-device pass in T10.
- Security basics: strict `Content-Security-Policy` where feasible, no inline event handlers,
  `rel="noopener noreferrer"` on external links, no secrets in the repo.

## What blocks a merge
Any Accessibility violation · a red `npm run check` · Performance below target without a
recorded mitigation plan · invented/unsourced content · a missing Handoff/docs update.
