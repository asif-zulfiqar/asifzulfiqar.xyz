# T08 — SEO and sharing

**Depends on:** T06, T07. **Suggested branch (owner creates it):** `task/T08-seo`. Read the Next docs in
`node_modules/next/dist/docs/` for the Metadata API of the installed version before coding.

## Goal
Everything search engines and link previews need, generated from content, with nothing indexable
that should not be.

## Scope
1. Root `metadata`: title template, description, `metadataBase` = `https://asifzulfiqar.xyz`,
   canonical per route, `robots`, theme-color for both themes, icons (favicon set from an
   owner-approved mark or a simple wordmark; no stock icons).
2. `opengraph-image` / Twitter image via `next/og`: site default and one per case study (title,
   role, year, hero crop); fonts loaded for the image; verify output dimensions 1200×630.
3. `sitemap.ts` (published routes only) and `robots.ts` (disallow `/styleguide`).
4. JSON-LD (server-rendered, `<script type="application/ld+json">`): `WebSite`, `Person`
   (name, jobTitle, url, sameAs from socials) on home; `CreativeWork` on case studies. Only
   fields backed by content; validate with Google's Rich Results / Schema validator and paste results.
5. Semantic checks: one `h1`, heading order, descriptive link text, `lang`, no duplicate titles.
6. A script/test that crawls the built site's internal links and asserts none are broken and every
   page has title, description, canonical, and OG image.

## Out of scope
Backlink campaigns, keyword stuffing, blog content, analytics.

## Acceptance criteria
- Lighthouse SEO = 100 on `/`, `/work`, case study, `/services`, `/about`, `/contact`.
- Social preview renders correctly (verify with the platforms' official debugger tools or
  record that you could not and why).
- Drafts and `/styleguide` absent from sitemap and marked noindex.
- Unit/e2e tests cover sitemap contents and metadata presence.

## Verify
`npm run check`; fetch `/sitemap.xml`, `/robots.txt`, OG image URLs from `next start`; validator
output pasted in the packet.

## Handoff
Replace STATE.md; append LOG.md. Review packet with validator results.
