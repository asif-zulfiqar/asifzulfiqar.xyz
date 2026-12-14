# T03 — Typed content layer

**Depends on:** T00 (can run in parallel with T02). **Suggested branch (owner creates it):** `task/T03-content-layer`.

## Goal
Content as validated data so pages are thin, a bad entry fails the build, and no unsourced fact
can reach production.

## Scope
1. `src/content/schema.ts` (zod 4): `Project` { slug, title, summary (≤ 160 chars), year,
   role, stack[], status: `draft | published`, links { live?, repo? }, hero image, gallery[]
   (src import + alt + caption), sections { problem, decisions[], build, challenges, results,
   learnings } (each `{ heading, body }`), metrics[] { label, value, source }, permissionNote,
   order }; `Service`, `Social`, `Profile` (name, role line, bio, location, availability?).
2. `src/content/index.ts`: imports every file, parses with zod, **throws at build time** with a
   readable message naming the file and field; exports typed, sorted, filtered-by-status helpers
   (`getPublishedProjects()`, `getProject(slug)`).
3. Seed data: ONE clearly fake project `sample-project` with `status: 'draft'` and visible
   `[SAMPLE]` text, and placeholder profile fields marked `TODO`. No invented real-sounding
   facts, clients, or numbers anywhere.
4. Image handling: static imports from `src/assets/work/<slug>/`; a tiny dev-only placeholder
   image (flat color) so the pipeline works before real screenshots exist.
5. `scripts/check-content.ts` + `npm run check:content`: fails if any published item has a
   `TODO`, a metric without `source`, an image without `alt`, a missing `permissionNote`, or a
   summary over the limit. Added to `npm run check`.
6. Unit tests: schema accepts a valid fixture; rejects missing `source`, empty alt, over-long
   summary; `getPublishedProjects()` excludes drafts; check-content flags a published TODO.

## Out of scope
Rendering pages (T05/T06), real case studies (owner supplies them; see content-checklist).

## Acceptance criteria
- Breaking any content field fails `npm run build` with a message that points to the file.
- `check:content` proves the integrity rules in CLAUDE.md are machine-enforced.
- Types flow from schema (`z.infer`), no duplicated hand-written interfaces.
- Test coverage ≥ 90% lines for `src/content` and the script.

## Verify
`npm run check`; deliberately break a field temporarily, show the failing output in
the packet, then restore it.

## Handoff
Replace STATE.md; append LOG.md; add to `docs/content-checklist.md` any field the schema
now requires that the checklist lacks. Review packet with the broken-content demo.
