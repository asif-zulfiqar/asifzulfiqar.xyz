# K05 Case study pages

**Goal:** two pages that show a client how Asif thinks: `/work/legacy-trivia` and `/work/arnio`. After
reading one, a visitor knows what the problem was, what he decided and why, and which part was his.

The reference was updated for this task (`docs/reference/keyboard-v2/index.html`, the two `.case`
articles; open it with `#case-legacy-trivia` or `#case-arnio`). Every technical claim in it was checked
against the project code. Do not strengthen, extend or rewrite the wording.

## 1. Content (`src/content/caseStudies.ts`)
One typed shape for both: slug, name, ground colour, intro, facts, hero picture, problem, optional
flow, decisions, gallery, result, next case. Copy it from the reference (flow steps are in `content.js`).
Unit tests: slugs match the routes, each "next" exists, every image file exists.

In `src/content/work.ts`: set both `caseStudy` links, and change "What I built" for Legacy Trivia to
"Landing page, waitlist, accounts, onboarding, admin approval and the server that runs every round."

## 2. Pages (`src/app/work/[slug]/page.tsx`, `src/components/case/`)
- Both pages are prerendered at build time. Any other slug gives a real 404 status. Read the Next 16
  guides first: `params` is async and `cacheComponents` is on.
- Server Components, except the play button below.
- Order: back link to `/#work`, `h1`, intro, facts, hero picture, problem, flow (Legacy Trivia only),
  decisions, gallery, result with "Start a project like this" to `/#contact`, then the next case as one
  large link.
- The page name: "Legacy Trivia" fills the page width, sized in CSS as in the footer. "Arnio" is
  limited by the window height. The next case link uses the same.
- Use the tokens, `text-heading`, `text-lead`, and the frames from `src/components/ui/` where a phone
  picture is shown. Decisions are a list with `h3`.
- Header, footer and skip link work as on the homepage. The header links go back to the sections.
- The 3D keyboard is not used here and its code must not load.

## 3. How one answer travels
Five steps in an ordered list that is complete without JavaScript. They look like keycaps. "Play one
answer" lights and presses them one after another, about 0.9 s each, once, then all return. A second
press starts again from the first. The button appears only with JavaScript. With reduced motion the
light moves but nothing shifts. Screen readers get the plain list; do not announce each step.

## 4. Metadata
Per page: title, description of at most 155 characters, canonical address, and its own share image made
with `opengraph-image.tsx`: the project colour, the project name large, "Case study by Asif Zulfiqar"
small, in Inter Tight. It must be generated at build time. If the image renderer cannot read the woff2
font, tell me before adding any dependency or font file.

## 5. Clean up
Delete `lt-onboard.webp`, `lt-m-onboard.webp` and `wappr-m.webp` from `public/work/`. Search for uses first;
the reference may keep a dead link in unused code.

## Motion
Only the five steps, and only when asked. No reveal and no scroll effect.

## Acceptance
- Matches the reference at 1440, 1024, 820, 390 and 320 px. The facts are two columns on phones, the
  flow is one column up to 800 px.
- From the homepage: open a case study, press Back, and land where you were, with the keyboard, the
  rotating word and the pinned panels still working (ADR-005). Test it three times in a row.
- One `h1`, correct heading order, axe without violations on both pages.
- LCP is the page name or the hero picture, under 2.5 s. That picture is preloaded, the others are lazy.
- Initial JS of a case study page is smaller than that of `/`. Report both.
- All checks pass.

## Tests
Unit: content. E2E without 3D: both pages, metadata, 404, back link, next link, the play button with
keyboard and reduced motion, no JavaScript, 320 px without overflow. One test with 3D: homepage, case
study and back, without console errors and with one canvas.

## Verify
Screenshots next to the reference at the five sizes. Look at both share images. Update
`docs/STATE.md`: the stack section is next.
