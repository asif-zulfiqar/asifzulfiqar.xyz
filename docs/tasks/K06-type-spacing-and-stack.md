# K06 Letter spacing, then the stack section

Two parts. Finish and check part A before you start part B.

## Part A: looser letter spacing
**Why:** large type is too tight. Letters touch, and "Arnio" reads as "Amio".

- `text-display`, `text-title` and `text-heading`: -0.02em. The hero word, the page-wide names (footer,
  case studies, share images) too. `text-lead` and smaller stay as they are.
- Every size that depends on a measured text width must be measured again: the hero word, the footer
  name, `nameWidth` of both case studies, and the comments that state these numbers. Keep each
  tracking value in one place.
- Check every page at 1440, 1024, 820, 390 and 320 px: no new overflow, no name cut, the panels in Work
  still fit at 1440 x 900 and 1366 x 640, and no hero letter hides a key label.
- Look at both share images: the "r" and "n" in "Arnio" must be clearly two letters.

## Part B: the stack section
**Goal:** the keyboard explains the skills. One row lights up at a time and the text beside it says what
those tools do for the client. The reference is `#stack` in `docs/reference/keyboard-v2/`, updated for this
task.

### Content (`src/content/stack.ts`)
Heading and four groups, copied from the reference: name, one sentence, and tools with what each does.
The groups are in the order of `keyRows`. Unit test: every tool is a key of its own row, and each key of
that row is listed, except "Let's talk".

### Pinned
With JavaScript, motion allowed and room for it (choose the smallest height by measuring, separately for
phones and wide screens), the section is 420vh with a sticky 100svh stage, `data-keyboard="stack"` and no
ground. As in K04, CSS decides this, so nothing shifts after load.
- Wide: keyboard left, text right. Up to 820 px: keyboard above, text below.
- Scroll chooses the group. The text **swaps at once**: no fade and no slide. The keyboard does the
  moving: wire `setGroup`.
- Four keycap buttons at the bottom left (full width on phones) show the current group: orange and
  pressed. Pressing one scrolls to it. A labelled group of buttons with `aria-pressed`.
- Keyboard and list belong together: pointing at a tool in the list presses its key, and clicking a key on
  the 3D keyboard goes to its group. "Let's talk" still goes to contact. The controller already
  handles clicks: extend it through one small callback, not a second listener.
- All four groups stay in the HTML in reading order. Hidden ones are hidden from screen readers.

### Not pinned
Reduced motion, small windows or no JavaScript: an opaque night section with all four groups one after
another (two columns from 901 px), each with its text and list. No 3D keyboard and no buttons.

### If the 3D keyboard cannot start
Keep the pinned layout and show the keys of the current group as large static keycaps where the
keyboard would be. Nothing may jump when this happens.

### Pose
At 1366 x 640 the keyboard touches the buttons in the reference. Limit its scale in `keyboardPose.ts`, so
that it stays clear of the header, the buttons and the text at every pinned size.

## Acceptance
- Matches the reference at 1440 x 900, 1366 x 640, 820 x 1180, 390 x 844 and at the smallest pinned size.
- No text moves or fades. Heading order stays correct. axe has no violations.
- The header link "Stack" lands on the first group, pinned.
- Going in and out of the section in both directions: the right group is lit, the hero and contact
  stages still work, and the keyboard stops drawing when hidden.
- The rules of ADR-031 hold: open a case study from the homepage, go Back, and the stack still works.
- Initial JS for `/` within 170 kB. Layout shift under 0.05. All checks pass.

## Tests
Unit: content, progress to group. E2E without 3D: buttons by mouse and keyboard, not pinned with reduced
motion and without JavaScript, 320 px without overflow. With 3D: scroll changes the lit group, a click on a
key goes to its group, a pointer on a tool presses its key, Back from a case study.

## Verify
Screenshots of part A before and after. For part B next to the reference, all four groups at 1440 x 900 and
two at the other sizes. Frame rate while scrolling through the section. Update `docs/STATE.md`: remove
the live 404 check (done: unknown addresses return an error on the live host), and set "Process and
About" as the next task.
