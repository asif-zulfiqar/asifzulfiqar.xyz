# State (replace this file at the end of every task)

- **Last updated:** 2026-12-23, after K01.
- **Next task:** `docs/tasks/K02-hero-and-keyboard.md`

## What exists
- The old "Signal" design is gone. The repo builds green on the keyboard design's tokens and Inter Tight.
- Shell: `SkipLink` (orange), `SiteHeader` (ink bar; below 821 px the links move into the
  `MobileMenu` client component), and `SiteFooter` (links + the name sized with `cqi`, ADR-020).
  Copy and links are in `src/content/site.ts`.
- Metadata: title and template, description, Open Graph, Twitter card. Image, icon and apple icon come
  from `src/app/*.png`, and the image alt from `opengraph-image.alt.txt`.
- `src/app/page.tsx` is a placeholder: a temporary `h1` and empty `min-h-svh` sections
  (`services`, `work`, `stack`, `about`, `faq`, `contact`) as link targets. K02 replaces the h1.
- Lenis handles `/#id` and `#id` clicks in the capture phase (ADR-019, `src/lib/sameDocumentHash.ts`).
- Supplied and not mounted yet: `src/components/keyboard/`, `src/content/keys.ts`, `public/`.
- Initial JS for `/`: 138.1 kB gzip (7 scripts, the `noModule` polyfills excluded).

## Known issues
- Vitest fails from a lowercase `d:\` working directory. Run it from `D:\`.
- Under reduced motion, header links are handled by Next, which scrolls but does not move focus to
  the section (Lenis does when motion is allowed).
- `@gsap/react`, `src/lib/clock.ts`, `cx.ts` and `motion/useClosestSection.ts` are unused until
  later tasks.
- Waiting on the owner: a better photo (`public/about/asif.webp` is a stand-in), confirmation of
  the process steps and FAQ answers.
