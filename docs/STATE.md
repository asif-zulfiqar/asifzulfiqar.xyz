# State (replace this file at the end of every task)

- **Last updated:** 2026-12-24, after K02 and the keyboard performance pass.
- **Next task:** K03 (services section); its spec is not written yet.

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
- `jumpToSection(id)` in `src/components/motion/sectionJump.ts` scrolls with Lenis or natively.
- `services`, `work`, `stack`, `about`, `faq`, `contact` are still empty sections.
- `setGroup` on the keyboard handle is not wired yet: the stack task needs it.
- Initial JS for `/`: 145.6 kB gzip. three.js and the engine: 135.7 kB, GSAP and Lenis: 50.4 kB,
  both loaded after hydration.

## Known issues
- Intel HD 5500, 1440 x 900, while the keyboard moves: about 42 fps (target 50) at the lowest quality
  step. Antialiasing is what is left: 57 fps without it. It is fixed when the canvas is created and
  changes the look, so it is the owner's decision.
- The quality steps start after the first moment of rest, so a pointer that never stops delays them.
- Lighthouse has not been run yet.
- Vitest fails from a lowercase `d:\` working directory. Run it from `D:\`.
- Under reduced motion, header links are handled by Next, which scrolls but does not move focus to
  the section (Lenis does when motion is allowed).
- `@gsap/react`, `src/lib/clock.ts`, `cx.ts` and `motion/useClosestSection.ts` are unused until
  later tasks.
- Waiting on the owner: a better photo (`public/about/asif.webp` is a stand-in), confirmation of
  the process steps and FAQ answers.
