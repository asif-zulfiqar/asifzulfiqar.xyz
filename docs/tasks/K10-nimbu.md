# K10 Nimbu replaces the business sites

**Goal:** three projects, all shown in the same strong way. Ultra Fit Mealz, Xtreme Fence and Wappr go, and
Nimbu becomes the third pinned panel, after Arnio, built like Legacy Trivia.

## Nimbu panel (`#work-nimbu`)
- `ProductPanel` with the screens of Legacy Trivia: a long page in a browser and on a phone, moving with the
  scroll. Make `TriviaScreens` and `TriviaMotion` one shared component with a neutral name that takes its
  pictures as props. No second copy.
- Pictures, in this pack: `/work/nb-home.webp` (1300 x 3650) and `/work/nb-m-home.webp` (485 x 3079). Frame
  label "Home page".
- New token `--nimbu: #c3b1f8`, a light lilac from Nimbu's own colours. It keeps the panel apart from the
  purple of Legacy Trivia and the dark stack section after it.
- Text on lilac is `ink`, so each product now has its own text colour. The line above the facts and the focus
  ring follow it. The other two panels look the same as before.
- Copy:
  - Name: "Nimbu"
  - Summary: "A website for a studio that builds mobile apps for local businesses. One clear offer, two plans
    and a short form."
  - What was needed: "First built for a startup that sells apps by subscription. Shown here with a new brand."
  - What I built: "The whole front end: home, industries, pricing and contact, from phone to desktop, with
    checked forms."
  - Built with: Next.js, React, Tailwind, GSAP
  - Button: "Visit Nimbu", https://nimbu-web.vercel.app. No case study button.
  - Picture texts: "The Nimbu home page, from the hero to the app screens", "The same page on a phone"

## Remove
`Sites`, `SiteRow`, `siteList`, `sites`, their types, tokens, pictures (`ufm`, `ufm-m`, `fence`, `wappr`) and tests.
Nothing unused stays. A search for the three names finds them only in old task files and the reference.

## Links and copy that change
- Work lead: "Three projects. For each one: what was needed, what I built, and which part was mine."
- Services, "Business website": the link becomes "See Nimbu" and goes to the panel.
- FAQ, "Can I edit the site myself?": the link becomes "Ask about your site" and goes to `#contact`.
- `targets.sites` becomes `targets.nimbu`.

## Acceptance
- The panel behaves like Legacy Trivia at 1440 x 900, 1366 x 640, 1024 x 768, 820 x 1180, 390 x 844 and
  320 x 640: pinned and not pinned, reduced motion, no JavaScript.
- "See Nimbu" lands with the panel pinned and its name visible, also after Back from a case study (ADR-031).
- Text on lilac has a contrast of at least 7:1. Heading order is correct. axe has no violations.
- The change from Nimbu to the stack section is clean: the keyboard never shows behind the panel.
- Initial JS for `/` is not larger than before (about 164 kB). Layout shift under 0.05. All checks pass.

## Verify
Screenshots of all three panels at the sizes above, at the start and in the middle of the scroll. Frame rate
through the Nimbu panel. Update `docs/STATE.md` (process steps are confirmed; next task stays "Launch: SEO,
Lighthouse, real phones") and, in `docs/design.md`, any line about the business sites or the text colour on
project panels.
