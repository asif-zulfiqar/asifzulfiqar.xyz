# State (replace this file at the end of every task)

- **Last updated:** 2026-12-24, after K02.
- **Next task:** K03 (services section); its spec is not written yet.

## What exists
- Shell from K01: `SkipLink`, `SiteHeader`, `MobileMenu`, `SiteFooter`, metadata, Lenis.
- Hero (`src/components/hero/`, copy in `src/content/hero.ts`): rotating word with Pause, two keycap
  links, and a "Let's talk" link that shows only on keyboard focus (the 3D key cannot take focus).
- Keyboard (`src/components/keyboard/`): `KeyboardCanvas` is mounted once in `page.tsx`, before the
  sections. `keyboardSession.ts` creates and destroys it, `keyboardController.ts` ties it to scroll,
  clicks and pointer, `keyboardControl.ts` has `pressKeys(labels)` for other components.
- A section shows the keyboard with `data-keyboard="hero" | "stack" | "contact"` and no ground. All
  others need an opaque ground and `relative z-1`. `peer-data-[status=live]:` tells a section that
  the keyboard is running; the stack uses it to keep its night ground without one.
- `jumpToSection(id)` in `src/components/motion/sectionJump.ts` scrolls with Lenis or natively.
- `services`, `work`, `stack`, `about`, `faq`, `contact` are still empty sections.
- `setGroup` on the keyboard handle is not wired yet: the stack task needs it.
- Initial JS for `/`: 145.6 kB gzip. three.js and the engine: 135.7 kB, GSAP and Lenis: 50.4 kB,
  both loaded after hydration.

## Known issues
- First draw blocks the main thread while the GPU driver compiles shaders: 2.4 s on an Intel HD 5500.
  `renderer.compileAsync` in the engine before the first frame should fix it. Not done: needs a task.
- Same GPU, 1440 x 900: about 42 fps (target 50). The cost is pixels and antialiasing, not the CPU.
- Lighthouse has not been run yet.
- Vitest fails from a lowercase `d:\` working directory. Run it from `D:\`.
- Under reduced motion, header links are handled by Next, which scrolls but does not move focus to
  the section (Lenis does when motion is allowed).
- `@gsap/react`, `src/lib/clock.ts`, `cx.ts` and `motion/useClosestSection.ts` are unused until
  later tasks.
- Waiting on the owner: a better photo (`public/about/asif.webp` is a stand-in), confirmation of
  the process steps and FAQ answers.
