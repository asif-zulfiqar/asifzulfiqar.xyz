# State (replace this file at the end of every task)

- **Last updated:** 2026-12-24, after K04 (selected work).
- **Next task:** the two case study pages (Legacy Trivia, Arnio); the spec is not written yet. The stack
  section comes after them.

## What exists
- Shell from K01: `SkipLink`, `SiteHeader`, `MobileMenu`, `SiteFooter`, metadata, Lenis.
- Hero (`src/components/hero/`, copy in `src/content/hero.ts`): rotating word with Pause, two keycap
  links, and a "Let's talk" link that shows only on keyboard focus (the 3D key cannot take focus).
- Keyboard (`src/components/keyboard/`): `KeyboardCanvas` is mounted once in `page.tsx`, before the
  sections. `keyboardSession.ts` creates and destroys it, `keyboardController.ts` ties it to scroll,
  clicks and pointer, `keyboardControl.ts` has `pressKeys(labels)` for other components.
- The engine draws only while something moves (`src/lib/frameLoop.ts`, `keyMotion.ts`), compiles its
  shaders in the background (`keyboardWarmUp.ts`) and lowers its quality on slow devices
  (`renderQuality.ts`). `handle.ready` resolves when the first frame is drawn. A new handle method
  that changes the picture must call `wake()`.
- A section shows the keyboard with `data-keyboard="hero" | "stack" | "contact"` and no ground. All
  others need an opaque ground and `relative z-1`. `peer-data-[status=live]:` tells a section that
  the keyboard is running; the stack uses it to keep its night ground without one.
- `jumpToSection(id)` in `src/components/motion/sectionJump.ts` scrolls with Lenis or natively. It first
  tells Lenis the real position, because Lenis hears of a native scroll one event late.
- Services (`src/components/services/`, copy in `src/content/services.ts`): Server Components, no motion.
  Its link targets are one map, `targets`: the two products point at their panels until their case study
  pages exist.
- Work (`src/components/work/`, copy in `src/content/work.ts`): intro, two `ProductPanel`s, `Sites`. A
  product's case study button appears once its `caseStudy` link is set. No other change is needed there.
- A panel is pinned by the `pinned` CSS variant; `usePinned` is the same condition in JavaScript
  (ADR-028). `TriviaMotion` and `ArnioMotion` hold the GSAP code and load when their panel comes near
  (`useNearScreen`). Unpinned, Legacy Trivia moves as it passes (`passingRange`), Arnio's buttons swap.
- `BrowserFrame` and `PhoneFrame` (`src/components/ui/`) are ready for the case studies.
- `scrollToPosition(top)` in `sectionJump.ts` scrolls to a place that is not an element.
- `KeycapList` (`src/components/ui/`): small static keycaps that name tools. A key that is `hot` in
  `keyRows` is orange. Reuse it in later sections.
- `stack`, `about`, `faq`, `contact` are still empty sections.
- `setGroup` on the keyboard handle is not wired yet: the stack task needs it.
- Initial JS for `/`: about 155 kB gzip (limit 170). three.js and the engine: 135.7 kB, GSAP and Lenis: 50.4 kB,
  both loaded after hydration.

## Known issues
- Accepted by the owner: antialiasing stays on, so the oldest laptop (Intel HD 5500, 1440 x 900) runs
  at about 42 fps while the keyboard moves, at the lowest quality step. Do not reopen this.
- The quality steps start after the first moment of rest, so a pointer that never stops delays them.
- The e2e test "is live, hidden from assistive tech" can pass its 90 s limit on the owner's laptop, where
  3D is drawn in software. It did so before K03 too, and passes on a retry (CI allows two).
- Lighthouse has not been run yet.
- Vitest fails from a lowercase `d:\` working directory. Run it from `D:\`.
- Under reduced motion, header links are handled by Next, which scrolls but does not move focus to
  the section (Lenis does when motion is allowed).
- `src/lib/clock.ts`, `cx.ts` and `motion/useClosestSection.ts` are unused until
  later tasks.
- Waiting on the owner: a better photo (`public/about/asif.webp` is a stand-in), confirmation of
  the process steps and FAQ answers.
