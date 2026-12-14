# T09 — Performance and accessibility hardening

**Depends on:** T05-T08. **Suggested branch (owner creates it):** `task/T09-perf-a11y`.

## Goal
Turn the budgets in `quality-bar.md` into enforced CI gates and fix what they find.

## Scope
1. Lighthouse CI (`@lhci/cli`; add via ADR with the version verified on npm) against a production
   build for `/`, `/work`, one case study, `/about`; assertions from `quality-bar.md`; first run
   warn-only to collect a baseline, then switch to error for the agreed metrics. Upload no data
   to third parties.
2. Bundle analysis (`@next/bundle-analyzer` or the built-in analyzer in the installed Next
   docs): report per-route sizes; fix the top offenders (tree-shaking GSAP/three imports, drei
   named imports, dynamic imports for below-the-fold sections).
3. Playwright + axe across all routes, both themes, reduced motion on/off, mobile + desktop.
4. Keyboard and screen reader pass (VoiceOver or NVDA; record what was actually tested).
5. Images: audit `sizes`, formats, `priority` usage; fonts: confirm preload and no CLS.
6. Low-end test: run on the owner's older machine with and without `?quality=low`; record fps and
   whether the adaptive tier engaged.
7. Reduce main-thread work: long-task audit during scroll and hero interaction.

## Out of scope
New features or visual redesigns.

## Acceptance criteria
- CI fails on a budget regression (prove it once with a deliberate bad import, then revert).
- All targets in `quality-bar.md` met, or each miss has a measured, recorded mitigation plan.
- Zero axe violations on all routes/themes/modes.
- A "Performance" section in README with current numbers and how to re-measure.

## Verify
`npm run check`; CI run link; Lighthouse reports attached; bundle report attached.

## Handoff
Replace STATE.md with the numbers; append LOG.md; ADRs for budget changes. Review packet.
