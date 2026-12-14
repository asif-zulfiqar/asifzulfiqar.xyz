# T07 — Services, About, Contact

**Depends on:** T05. Needs from owner: bio, photo, social links (content-checklist §1-3, §5).
**Suggested branch (owner creates it):** `task/T07-services-about-contact`.

## Goal
Three supporting pages that convert interest into a conversation.

## Scope
1. `/services`: the three lanes with what is delivered, typical project types, stack, and a
   closing CTA. No prices unless the owner supplied them.
2. `/about`: owner's bio (his words), photo with a considered treatment (offset frame, subtle
   reveal; `next/image` with explicit size and meaningful alt), short "how I work" list, timeline
   only if he supplies dated facts, location + availability line, socials.
3. `/contact`: large `mailto:` link, copy-email button, social links, timezone note (PKT clock),
   expected response-time line only if the owner supplies it. No form, no backend.
4. Navigation and footer updated; active-state styling; breadcrumbs not needed.
5. Reuse existing components; no new animation primitives.

## Out of scope
Contact form, booking widget, CMS, testimonials (until real ones exist and are sourced).

## Acceptance criteria
- Every fact on these pages comes from owner-supplied content and lives in `src/content`.
- Email is not exposed in a way that is trivially scraped: build the `mailto` on the client or
  obfuscate the string; the visible text remains accessible. Record the choice in DECISIONS.
- Photo has `alt`, correct dimensions, no CLS; page works without JS; axe clean; targets met.

## Verify
`npm run check`; Playwright route tests; Lighthouse mobile on each page; keyboard test of
copy-email (announces success).

## Handoff
Replace STATE.md; append LOG.md. Review packet with screenshots.
