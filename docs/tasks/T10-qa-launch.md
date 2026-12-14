# T10 — QA, polish, launch

**Depends on:** T09 and owner-supplied real content. **Suggested branch (owner creates it):** `task/T10-qa-launch`.

## Goal
A safe public launch on asifzulfiqar.xyz and a repo that reads like a senior engineer's work.

## Scope
1. Cross-browser/device pass: latest Chrome, Safari (macOS and iOS), Firefox, Edge, one Android
   phone. Record exactly what was tested; list what was not. Fix Safari-specific scroll, pin, and
   WebGL issues found.
2. `not-found.tsx` and `error.tsx` that match the design and offer a way home; a custom 500 path.
3. Privacy-friendly analytics decision (one option or none) with an ADR; no cookie banner needed
   if no cookies/personal data; if added, verify the claim from the provider's documentation.
4. Security headers (CSP where feasible, `Referrer-Policy`, `X-Content-Type-Options`,
   `Permissions-Policy`) via `next.config.ts` `headers()`; test they do not break the site.
5. Domain: connect `asifzulfiqar.xyz` on Vercel (owner performs DNS steps; you write exact
   instructions), HTTPS, redirect `www` and the old `asifzulfiqar.vercel.app` per owner choice.
6. Content freeze review with the owner: every claim traced to `source`; drafts removed; the
   owner confirms he has checked his employment contract's disclosure/IP clauses (content-checklist §8).
7. README: architecture diagram (Mermaid), how to add a project, scripts, performance numbers,
   decisions index, "what I would do next". Repo hygiene: issue template off, topics set, a clean
   `main` history.
8. Pre-launch checklist run and a rollback plan (how to revert the Vercel deployment).

## Out of scope
Awwwards submission copy (separate step after launch), blog, newsletter.

## Acceptance criteria
- Production URL serves the latest `main`; HTTPS valid; redirects correct.
- All quality-bar targets hold on the production URL (re-run Lighthouse against it).
- Real-device results documented; no console errors on any route in any tested browser.
- README lets a stranger understand and run the project in 5 minutes.

## Verify
Lighthouse against the live URL; Playwright against the live URL (smoke + axe); manual device
log in the packet; `curl -I` for headers and redirects.

## Handoff
Replace STATE.md ("launched" + live numbers); append LOG.md; final ADR index review. Review packet.
