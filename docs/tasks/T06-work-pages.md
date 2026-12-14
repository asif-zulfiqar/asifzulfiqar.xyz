# T06 — Work index and case study pages

**Depends on:** T03, T05. Needs from owner: at least the first real case study (content-checklist §4).
**Suggested branch (owner creates it):** `task/T06-work-pages`.

## Goal
`/work` and `/work/[slug]` that feel like editorial case studies, driven entirely by content data.

## Scope
1. `/work`: index of published projects (large list rows with hover image preview on desktop,
   plain cards on touch), filter by type only if ≥ 5 projects exist.
2. `/work/[slug]`: `generateStaticParams` from published projects; hero image full-bleed; facts rail
   (role, year, stack, links, status); sections from the schema (problem, decisions, build,
   challenges, results, learnings) with real screenshots in an editorial layout; metrics block
   showing each metric with its source on hover/focus (or visible small print); next-project link.
3. `notFound()` for unknown or draft slugs in production; drafts viewable only in development.
4. Per-project `generateMetadata` (title, description, OG image placeholder wired for T08).
5. Cursor "View" label on project links; image reveal using T02 utilities; reduced-motion safe.
6. Insert the owner's first real case study through the content layer only, reading it from
   what he supplied. Do not write or embellish copy: structure and light copyediting for clarity
   only, and flag every claim you could not trace to his input.

## Out of scope
Blog, CMS, comments, filtering with fewer than 5 projects.

## Acceptance criteria
- Adding a new project is only: one content file + images (documented in README).
- Drafts never appear in sitemap, listings, or production routes.
- Every case study page passes axe, Lighthouse targets, and has exactly one `h1`.
- Images have real alt text written from the owner's description of the screenshot.

## Verify
`npm run check`; Playwright: `/work`, one case study, unknown slug 404, draft slug 404 in
production build; Lighthouse mobile on a case study.

## Handoff
Replace STATE.md; append LOG.md; list claims awaiting owner confirmation. Review packet with
recording.
