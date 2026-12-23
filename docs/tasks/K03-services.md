# K03 Services

**Goal:** the visitor finds the thing they need and sees what they get. White ground, four rows,
as in the reference (`docs/reference/keyboard-v2/`, section `#services`, updated for this task).

## 1. Content (`src/content/services.ts`)
Heading, lead and four services, copied from the reference without rewriting: name, who it is for,
what you get, link, and the labels of its keys. A unit test checks that every key label exists in
`keyRows` and that every link target exists.

Until K04 and K09 are built, "See Legacy Trivia", "See Arnio" and "See the sites" go to `#work`, and
"Ask me about it" to `#contact`. Keep the targets in one place, so later tasks change one line each.

## 2. Section (`src/components/services/`)
- Server Components only. No client JavaScript in this section.
- `h2` in `text-display`, one line at 1440 px, with the lead under it in `text-lead`.
- The rows are a list. Each has a 2 px ink line on top, and two columns from 801 px: left the name
  as `h3` in `text-title` with its keycaps under it, right the rest. Below that, one column in the
  order name, keycaps, who it is for, what you get, link.
- "What you get" is a small bold label over muted text. It is not a heading.
- Keycaps: a list with the accessible name "Built with". They only name tools, so they have no
  hover, press or pointer. Put them in `src/components/ui/KeycapList.tsx`: later sections reuse it.
- Links: bold, orange underline 2 px thick, 44 px high. Each link says where it goes.

## 3. Page
Replace the placeholder `#services` section in `page.tsx`. Keep the opaque ground and `relative z-1`,
so that the keyboard stays hidden behind it.

## Motion
None. Text and rows are simply there. Do not add a reveal, a hover shift or a scroll effect.

## Acceptance
- Matches the reference at 1440, 1024, 800, 390 and 320 px. No overflow, no broken words.
- Heading order is `h1`, `h2`, `h3`. Screen readers get four list items with their keys.
- Initial JS for `/` does not grow.
- axe has no violations. All checks pass.

## Tests
E2E: four rows with name, text and link; links land on their targets; the section is complete with
JavaScript off; no overflow at 320 px. Use the project without 3D (ADR-024).

## Verify
Screenshots of the production build next to the reference at the five widths. Also scroll from the
hero into the section and back, and check that the keyboard is covered and paused, then returns.
