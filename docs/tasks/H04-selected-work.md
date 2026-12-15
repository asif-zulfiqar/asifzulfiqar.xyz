# H04 — Selected work

## Goal
Section 4: a pinned horizontal scroll of project cards on desktop, a vertical stack on touch and
narrow screens.

## Read first
`docs/design.md`, `docs/content.md`, and the `.work` code in `docs/reference/homepage-design.html`.
The reference's inner parallax (`containerAnimation: null`) was never right: leave it out.

## Scope
1. **Content** in `src/content/home.ts`: three items, each with `title`, `summary`, optional `href`,
   and `placeholder: true` while no real screenshot exists:
   - "Zendesk AI agent": "An AI agent that works inside Zendesk. Role and results will be added from
     the owner's own notes." No company or employer names anywhere.
   - "Legacy Trivia": "Landing page, frontend and backend, built for a client. The game itself was
     built by another developer."
   - Closing card: "Start a conversation", "Tell me what you need built.", linking to `#contact`.
2. **`WorkSection`** (`id="work"`, `h2` "Selected work", the lede "Two case studies are in
   progress. The screens below are placeholders until real screenshots arrive."; show the lede
   only while any item has `placeholder: true`).
   - Cards drawn with CSS only (browser bar with three dots, simple block layout in `ice`, `line`
     and `accent` tokens). A visible "Screenshot placeholder" tag while `placeholder` is true.
   - A card is a link only when it has an `href`. Case study cards are not links yet.
3. **Behaviour:** default is the vertical stack. With motion allowed and width >= 900 px, a
   ScrollTrigger pins the section and translates the track horizontally (`scrub: 1`,
   `invalidateOnRefresh: true`, distance = track width minus viewport width). Built in `useGSAP`
   with `gsap.matchMedia`, fully reverted on cleanup. No horizontal scrollbar on any width.
4. After fonts and images are ready, call `ScrollTrigger.refresh()` once (debounced).

## Out of scope
Case study pages, real screenshots, the custom cursor "View" label (H06).

## Acceptance
- Desktop: scrolling pans the cards sideways while the section is pinned, then releases cleanly
  into the next section with no gap or jump. Header "Work" link lands on the section.
- 390 px and reduced motion: plain vertical stack, nothing pinned, nothing clipped.
- No console errors; no duplicated triggers after cleanup and re-init.
- `npm run check`, `format:check`, `test:e2e`, axe (both themes) pass.

## Verify
E2E at 1440 px: the track's `transform` changes while scrolling through the section; at 390 px
no transform and `document.documentElement.scrollWidth` equals the viewport width. Screenshots in
both themes.

## Handoff
Follow the Handoff section in `CLAUDE.md`.
