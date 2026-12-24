# K08 Questions (FAQ)

**Goal:** a client who is nearly convinced finds the last answers in one place, without opening and closing
eight rows. The reference is `#faq` in `docs/reference/keyboard-v2/`. Copy comes from there, unchanged.

## First: the portrait
The owner may have replaced `public/about/asif.webp`. Look at it. If the sentence about the portrait in
`docs/design.md` does not describe it, correct that sentence. Change nothing else in About.

## Content (`src/content/faq.ts`)
Heading, lead and eight entries: question, short answer, detail, link text, target. Targets are typed and
shared with the ones in Services where they are the same. "See Arnio" goes to `/work/arnio` with `next/link`.
The others are places on the homepage: `#contact`, `#process`, `#work-sites`, `#about`.

## Layout
- White ground, opaque, `relative z-1`. Title in `text-display`, lead beside it, below it up to 860 px.
- **From 861 px:** eight keycap buttons on the left (41%), one ink panel on the right (55%), as tall as the
  column of buttons. The short answer is large at the top of the panel, detail and link at the bottom.
- **Up to 860 px:** full-width buttons. The answer opens directly under its own button.
- The open question is orange and pressed down. The first one is open at the start.

## Behaviour
- One answer is open at a time. The answers **swap at once**: no fade, no slide, no height animation.
- Pressing the open question on a wide screen changes nothing. On a small screen it closes it.
- On a small screen, opening a question below an open one must not make the pressed button jump away. It
  stays where it is on the screen. Use the scroll helpers in `src/components/motion`, not a second system.
- Buttons with `aria-expanded` and `aria-controls`, real headings around them (`h3`). Closed answers are
  hidden from screen readers and from Tab. Focus stays on the button.
- Only the open state is a Client Component. Questions and answers come from the server as HTML.

## Without JavaScript
All eight questions with their answers are visible, readable one after another, and nothing looks like a
button. CSS decides this with `scripting`, as for pinned sections, so nothing shifts after load.

## Acceptance
- Matches the reference at 1440 x 900, 1024 x 768, 820 x 1180, 390 x 844 and 320 x 640, without overflow.
- The panel has the same height for all eight answers at each width from 861 px, and the longest one fits.
- Header link "Questions" lands on the title. All eight links go to the right place, also after Back from
  the case study (ADR-031).
- Every control is at least 44 px high. Heading order is correct. axe has no violations in either state.
- Initial JS for `/` within 170 kB. Layout shift under 0.05. All checks pass.

## Tests
Unit: content shape, every target exists. E2E: mouse and keyboard, one open at a time, small-screen closing
and position, no JavaScript, links, header link, 320 px, axe.

## Verify
Screenshots beside the reference at the five sizes, with the first and the longest answer open. Update
`docs/STATE.md`: remove `cx.ts` or `useClosestSection.ts` from the unused list if you used them, and set
"Contact and brief form" as the next task.
