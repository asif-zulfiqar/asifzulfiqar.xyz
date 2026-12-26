# K16 Search and sharing

**Goal:** Google understands who this site is about, and a shared link shows the owner's face, name and work.

The pack brings every picture, finished: do not redraw, resize or recompress them. No visible part of the site changes.
Everything reads `site.url`, so the later move to the own domain stays a change of one line.

## Pictures in the pack
- `src/app/opengraph-image.jpg` (1200 x 630) replaces `opengraph-image.png`. New alt text: "Asif Zulfiqar, full-stack developer, beside
  keys that read Next.js, Voice agents and Node.js. Web apps, dashboards and AI voice agents."
- `public/share/legacy-trivia.jpg` and `arnio.jpg` (1200 x 630) replace the drawn share images of the case studies. Remove
  `work/[slug]/opengraph-image.tsx`, the ttf font only it used, its licence line, `caseLabels.share` if unused, and correct ADR-030.
  `nameWidth` stays: the page uses it.
- `public/share/asif-1x1.jpg` (1200 x 1200), `asif-4x3.jpg` (1200 x 900), `asif-16x9.jpg` (1600 x 900): the portrait without text, for
  structured data only. Google advises against pictures with text there.
- `src/app/favicon.ico` (16, 32, 48). `icon.png` and `apple-icon.png` stay.

## Titles and descriptions
- Homepage `<title>`: "Asif Zulfiqar, full-stack developer | Next.js, React, Node.js". Description: "Full-stack developer in Lahore, working with clients
  worldwide. I build web apps, dashboards, websites and AI voice agents in Next.js, React and Node.js."
- Homepage share title: "Asif Zulfiqar, full-stack developer". Share description: "I design and build web apps, dashboards and AI voice agents.
  40+ web apps and 50+ WordPress sites so far. Tell me what you need." The counts come from `projectCounts`, not typed again.
- Case studies: "Legacy Trivia case study: Next.js and Node.js" and "Arnio case study: Next.js dashboard", then the template. Descriptions stay.
- `og:locale` `en_US`. Every page has `og:image:alt` and `twitter:image:alt`: today the live homepage has none although the alt file exists, so check
  the built HTML, and set the images in the metadata if the file is not picked up.
- `robots`: index, follow, and for Google `max-image-preview: large`, `max-snippet: -1`. A 404 stays noindex.

## Files
- `src/app/robots.ts`: allow everything, name the sitemap.
- `src/app/sitemap.ts`: the homepage and each case study, made from the content, with their pictures. `lastModified` only for case studies, from a new
  `updated` date in their content (2026-12-24). No date on the homepage, no `priority`, no `changeFrequency`: Google ignores the last two, and a
  date that is not true is worse than none.

## Structured data (JSON-LD, one `<script>` per page, server-rendered, `<` escaped)
Build it with pure, tested functions in `src/lib/structuredData.ts` from the typed content. Every statement must also be readable on the page.
- Homepage, one `@graph`:
  - `WebSite`: `name` "Asif Zulfiqar", `alternateName` "Asif Zulfiqar, full-stack developer", `url`.
  - `ProfilePage` with `mainEntity` the person and `primaryImageOfPage` the 16x9 portrait.
  - `Person` (`@id` `/#person`): `name`, `jobTitle` "Full-stack developer", `description`, `url`, `image` (the three portraits), `sameAs` (all of
    `site.profiles`), `address` (Lahore, PK), `knowsAbout` (from the stack content). No employer, no email, no school.
- Case study: `Article` (`headline`, `description`, `image`, `datePublished` 2026-12-24, `author` and `publisher` = the person) and a `BreadcrumbList`
  (home, case study).
- Not wanted: `FAQPage` (Google stopped showing it in May 2026), ratings or reviews (there are none), `llms.txt` (Google says it is not needed),
  a `keywords` tag.

## Ready for Search Console
- `site.googleVerification`, empty for now. When it has a value, the homepage gets the `google-site-verification` tag; when it is empty, no tag.

## Acceptance
- Unit tests: titles at most 65 characters and descriptions at most 160, each unique; the sitemap has exactly the existing pages; the structured data has
  no empty value and only absolute addresses on `site.url` or in `site.profiles`; every share picture exists, is 1200 x 630 and under 300 kB (WhatsApp
  drops heavier ones).
- In the built site: `/robots.txt`, `/sitemap.xml` and `/favicon.ico` answer 200 with the right type; each page has one canonical, one `h1`, one title.
- The visible page is unchanged. Initial JS for `/` does not grow. No e2e specs (rule 6): list the outdated ones in `docs/STATE.md`
  (`smoke.spec.ts` and `case.spec.ts` read the old image addresses).

## Verify
`npm run check` and `npm run format:check`. Then start the build and read the real HTML of the three pages: print title, description, all `og:`
and `twitter:` tags and the JSON-LD in the report.

## docs/STATE.md
Next task: "Launch: Lighthouse, e2e once, real phones". Add to "When the domain is bought": redirect the vercel.app address to it (Vercel, Domains),
add it in Search Console, submit the sitemap, and refresh the link in LinkedIn's Post Inspector.
