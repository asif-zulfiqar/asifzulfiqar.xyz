# T02 — Motion foundation: Lenis + GSAP, reveals, cursor, magnetic

**Depends on:** T01. **Suggested branch (owner creates it):** `task/T02-motion-foundation`.

## Goal
One reliable motion layer every section can use: smooth scroll synced to GSAP, text and element
reveals, a custom cursor, magnetic buttons, all reduced-motion-safe and teardown-safe.

## Scope
1. `LenisProvider` (client, mounted once in the root layout): single Lenis instance with
   `autoRaf: false`; sync exactly as in CLAUDE.md (`lenis.on('scroll', ScrollTrigger.update)`,
   `gsap.ticker.add`, `lagSmoothing(0)`); register plugins once; expose `useLenis`/start/stop
   (used to lock scroll for the mobile menu). Disabled under reduced motion and for touch if
   native feels better (decide, justify in DECISIONS).
2. `SplitHeading` (SplitText lines/chars with masks, `autoSplit` + revert on resize/fonts), `Reveal`
   (fade/translate on enter via ScrollTrigger, `once`), `Parallax` helper, all using `useGSAP`
   with a scope and `gsap.matchMedia` for reduced motion.
3. `Cursor` (dot + ring, `mix-blend-mode: difference`, grows on `a, button, [data-cursor]`,
   label slot e.g. "View"); only with `(hover: hover) and (pointer: fine)`; never hides the
   system cursor if JS fails; keyboard focus is unaffected.
4. `Magnetic` wrapper for buttons (pointer proximity → transform, springs back, disabled for
   reduced motion and touch).
5. `ScrollTrigger.refresh()` once after `document.fonts.ready` and after images settle, debounced.
6. A demo block on `/styleguide` exercising each utility.
7. Hook tests in Playwright (see acceptance) plus unit tests for any pure helpers (e.g. clamp,
   magnetic distance math).

## Out of scope
The hero 3D, pinned horizontal section (T05), page transitions, real content.

## Acceptance criteria
- Smooth scroll works; anchor links and `scrollTo` use Lenis; keyboard scrolling (space, PgDn,
  arrows) still works; text selection and `Ctrl+F` still work.
- Reduced motion: no smooth scroll, no parallax, no cursor effect; every revealed text/element is
  visible without animation (verify by emulating `prefers-reduced-motion: reduce`).
- **Activity/teardown test (ADR-005):** navigate `/styleguide` → `/` → `/styleguide` → `/` five
  times; the number of active ScrollTriggers and ticker callbacks does not grow (assert via
  `ScrollTrigger.getAll().length` exposed only in test builds), no duplicate cursors, no
  console errors.
- No layout shift introduced; no animation of layout properties.
- Initial JS stays within the budget in `quality-bar.md` (report the number).

## Verify
`npm run check`; Playwright tests for reduced motion + navigation loop; manual 60 s
screen recording of scroll/cursor/magnetic; Chrome Performance profile shows no long tasks > 50 ms
caused by scroll handlers during a 5 s scroll.

## Handoff
Replace STATE.md; append LOG.md; DECISIONS entry for any non-obvious choice (touch behavior,
cleanup strategy). Review packet with recording and the teardown-test output.
