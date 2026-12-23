# K02 Hero and the live keyboard

**Goal:** the first screen of the reference, with the real-time keyboard behind it. The wiring
must also serve the stack and contact sections later.

The engine is finished: `src/components/keyboard/keyboardScene.ts` exports `createKeyboard`. Read
it first. Change it only to fix a bug, and say so in your report.

## 1. Wiring (`src/components/keyboard/`)
- `KeyboardCanvas.tsx`, client. Renders a fixed, full-viewport, `aria-hidden` canvas behind the
  page. Mounted once in `src/app/page.tsx`, not in the layout.
- After hydration it `import()`s the engine, so three.js stays out of the initial JS. Start it
  when the browser is idle (`requestIdleCallback`, with a timeout fallback).
- Colours come from the tokens with `getComputedStyle`: `light` `--key-light`, `mid` `--key-mid`,
  `dark` `--key-dark`, `hot` `--hot`, `case` `--key-case`, `well` `--key-well`, `ink` `--ink`,
  `onDark` `--white`; background `--ground` and `--night`. `cssTokens.ts` has a reader.
- The font family is the computed `font-family` of `body`. Wait for
  `document.fonts.load("600 68px " + family)`, and always catch it (ADR-018).
- A section shows the keyboard by having no background and `data-keyboard="hero"`, `"stack"` or
  `"contact"`. A small controller finds these sections and, on scroll and resize, sets the stage
  of the one in view, the hero progress, and `setVisible(false)` when none is in view. Put the
  choice of stage in a pure function in `src/lib` with unit tests.
- `keyboardControl.ts`: `pressKeys(labels)` for other components. It does nothing while there is
  no keyboard.
- Clicking a key presses it. Clicking "Let's talk" in the hero scrolls to `#contact`. Clicks on
  links, buttons and form fields are ignored. The pointer becomes a hand over a key.
- Destroy everything on unmount. It must survive Strict Mode, and leaving and returning to the
  page. Pause when the tab is hidden.
- A change of `prefers-reduced-motion` recreates the keyboard with the new setting.

## 2. Hero (`src/components/hero/`)
Server component, copy in `src/content/hero.ts`, layout as in the reference.
- The `h1` holds a visually hidden sentence: "Asif Zulfiqar, full-stack developer. I design and
  build web apps, dashboards, websites and voice agents." The large visible lines are
  `aria-hidden`.
- Visible: "I design and build", then the large word. One font size for all four words, set in CSS
  so that the longest one ("voice agents") fits the page width. No layout shift when it changes.
- No letter may hide a key label. Check the words with a descender ("web apps", "voice agents")
  at every size and move the word or the desktop hero pose if one does.
- `RotatingWord.tsx`, client. Every 3 seconds the word slides up and out of its mask and the next
  slides in, and `pressKeys` presses the matching keys. Words and keys are in the reference
  (`content.js`, `words`). It stops when the hero is out of view or the tab is hidden, and never
  runs with reduced motion.
- There is a visible, quiet "Pause" button for the rotation (WCAG 2.2.2), 44 px, near the right
  edge at the bottom on wide screens and beside the small top line on phones.
- Bottom left: the sentence and the two keycap buttons.
- Phone: word at the top, keyboard in the middle, sentence and buttons at the bottom, all inside
  one screen at 390 x 844. At 390 x 664 nothing may overlap.

## 3. Fallback
If creating the keyboard throws, or JavaScript is off, show `public/keyboard/poster.webp` where
the keyboard would be. Otherwise do not show it: the keys drop in on an empty ground.

## Acceptance
- Matches the reference at 1440 x 900, 1024 x 768, 390 x 844 and 320 x 640.
- LCP is the hero text. The canvas adds no layout shift.
- Initial JS for `/` stays within 170 kB gzip. Report it, and the size of the three.js chunk.
- Reduced motion: keyboard visible and still, first word fixed.
- axe has no violations. All checks pass.

## Tests
Unit: stage choice, word order. E2E: canvas present, word changes and pauses, reduced motion,
no-JavaScript content and poster, "Let's talk" key scrolls to contact, no console errors after
leaving and returning. Give WebGL tests a longer timeout: CI renders in software.

## Verify
On the production build, take screenshots at the four sizes after the keys have landed. Record a
5 second performance profile with 4x CPU slowdown and report the frame rate honestly. If it is
under 50 fps, say what costs most before changing the engine.
