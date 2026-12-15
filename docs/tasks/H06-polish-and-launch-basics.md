# H06 — Finishing touches, SEO basics, quality pass (closes v1)

## Goal
The cursor and button details from the design, the basics search engines and link previews need,
and a measured performance and accessibility pass. After this, v1 is done and the owner starts
section-by-section improvements.

## Scope
1. **Custom cursor and magnetic buttons** (fine pointers, motion allowed only): a ring and dot
   with mix-blend difference; over elements marked `data-cursor` the ring grows into an
   accent-coloured disc with a label ("Talk" on the contact link and closing work card). Magnetic
   pull on the header CTA, theme toggle and Copy button. Colours from tokens. Touch, keyboard and
   reduced motion get none of it, and the native cursor is never hidden for keyboard users.
2. **Metadata:** title "Asif Zulfiqar, full-stack and voice-AI developer" (<= 60 chars), description
   (<= 155 chars, plain words, follows `docs/content.md`), canonical, Open Graph and Twitter tags,
   `metadataBase` for https://asifzulfiqar.xyz, a generated Open Graph image with `next/og`
   in the site's look. `next/og` cannot use CSS variables, so read the colour values from
   `src/styles/tokens.css` at build time (with `fs`) instead of typing any literal.
3. **Search basics:** `robots.ts`, `sitemap.ts` (only `/`), JSON-LD `Person` and `WebSite`
   (name, url, sameAs: GitHub and LinkedIn, jobTitle; no invented facts), `<html lang>` set.
4. **Favicon:** replace the scaffold icon with a simple AZ mark (SVG icon plus the Next
   `icon`/`apple-icon` conventions).
5. **404 page:** useful, on-brand, with a link home.
6. **Quality pass on a production build:** Lighthouse mobile (Performance >= 90, Accessibility 100,
   Best Practices >= 95, SEO 100), LCP < 2.5 s, CLS < 0.05, initial JS <= 170 kB gzip. If the hero
   misses the target, fix in this order: later canvas mount, fewer dots, lower dpr, static
   frame on low-end devices. Record the numbers in the Handoff. Run axe in both themes with
   motion on and off, and keyboard-test the whole page.
7. **Real-device note:** list what could only be checked on a real phone so the owner can test it.

## Out of scope
Case study pages, analytics, a contact form, blog.

## Acceptance
Targets in item 6 met or each miss explained with numbers; all earlier acceptance still passes;
`npm run check`, `format:check`, `test:e2e` pass; link preview card renders (show the image).

## Handoff
Follow the Handoff section in `CLAUDE.md`. In STATE.md mark v1 complete and list the owner's
improvement notes as the next work.
