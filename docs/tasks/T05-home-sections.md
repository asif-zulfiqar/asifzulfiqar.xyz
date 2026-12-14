# T05 — Home page sections

**Depends on:** T02, T03, T04 (hero). Needs from owner: approved positioning, three service lanes,
real stats (see content-checklist). **Suggested branch (owner creates it):** `task/T05-home-sections`.

## Goal
Compose the home page: stats strip, pinned horizontal "What I build", featured work, process, CTA.

## Scope
1. `Stats` strip rendering ONLY metrics that exist in `src/content/profile.ts` with a `source`.
   If fewer than 3 real stats exist, render fewer; never pad.
2. `Services` pinned horizontal section (desktop, `(hover:hover) and (pointer:fine)` + min width
   via `gsap.matchMedia`): ScrollTrigger pin with `containerAnimation`, three panels with
   parallax numerals; below the breakpoint and under reduced motion it is a normal vertical
   stack with identical content. `ScrollTrigger.refresh` after fonts and images.
3. `FeaturedWork`: up to 4 `published` projects from the content layer as large image cards
   (static-import images with blur placeholder, `sizes` set), hover shows the "View" cursor label;
   if no published projects exist, the section is omitted (not faked).
4. `Process`: 4 short steps (Understand → Design → Build → Ship) in the owner's words.
5. `Cta` + footer: large mailto link, copy-email button with confirmation (`aria-live="polite"`),
   social links, PKT clock.
6. Section reveals using the T02 utilities; no new animation primitives.

## Out of scope
Case study pages (T06), About/Services pages (T07), SEO beyond title/description (T08).

## Acceptance criteria
- Pinned section works at 1280, 1440, 1920 widths, resizes without breaking, and degrades to
  vertical stack on mobile and reduced motion with all content reachable by keyboard.
- No invented numbers: grep and `check:content` prove every figure traces to a `source`.
- Lighthouse and axe targets still met; no CLS from images; `npm run check` green.
- Tab order is logical through pinned content (focus never lands off-screen invisibly).

## Verify
`npm run check`; Playwright at three viewport widths + reduced motion; screenshots of each
section desktop and mobile; Lighthouse mobile on `/`.

## Handoff
Replace STATE.md; append LOG.md. Review packet with recording and screenshots; list any content
still placeholder.
