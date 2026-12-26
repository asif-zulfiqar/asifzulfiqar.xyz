# K13 Small phones get the full site, and the stack answers to one scroll

**Goal:** an iPhone SE (375 x 667, Safari) shows the same moving sections as a Pixel 7. And in the stack section one
normal scroll shows the next group.

The owner tested both phones. On the Pixel 7 he loves the site. On his iPhone SE (2020) Services and Process are rows he
has to swipe, and the stack is a plain list without the keyboard, because the window is below our limits.

## 1. Small phones
- Lower the limits of `pinned-side` and `pinned-stack` (CSS, the JavaScript twins and their tests): window at least 500 px
  high, and up to 820 px wide a `min-device-height` of 640 px. Widths stay as they are. The stack loses its own 780 px rule:
  update the text about ADR-032.
- Tried in this repo with only those limits changed: nothing is cut at 375 x 553 (the iPhone with its bars) or at
  360 x 512. What is left is the look on a window lower than about 600 px:
  - Services: the picture is only 64 px high at 375 x 553. Give it at least 100 px there, by tightening padding, gaps, the
    height of the key and, last, the text (body never under 15 px).
  - Stack: the keyboard room is 122 px high at 375 x 553. Give it at least 150 px in the same way.
  - Process: drawing, name and text keep a clear gap; the name may be smaller there.
  - At 360 x 512 the picture may stay small, but nothing touches or is cut.
- Phones and windows that were pinned before look the same as now.
- Windows below the limits, reduced motion and no JavaScript keep the plain versions.
- Safari's bars change the window height while scrolling. The pinned state must not switch on or off because of that on a
  375 x 667 phone (window 553 to about 630 px high), and nothing may jump.

## 2. Stack: one scroll, one group
- Measured at 1440 x 900: a group now needs 7 notches of a mouse wheel (700 px). The section is 420vh.
- New length: `100svh + 4 * clamp(240px, 36svh, 340px)`. Tried here: 3 notches a group, which is one normal flick.
- Smooth, not hurried: the keyboard glides from one row to the next as it does now, also when the next change comes before
  it has finished. No scroll-jacking: the page keeps following the finger or wheel, and someone who scrolls fast can
  pass through.
- The last group stays on the screen as long as the others before the section lets go.
- Buttons, keys on the keyboard and `#stack` still land in the right place.

## Acceptance
- 375 x 553 and 375 x 628 (device 375 x 667), 360 x 512 (device 360 x 640), 390 x 660, 412 x 785 (device 412 x 915), 1440 x 900 and
  1366 x 640: Services, stack and Process pinned, nothing cut or under the header or keys.
- A change of the window from 553 to 628 px in the middle of each section moves nothing sideways and changes no group.
- One group per 240 to 340 px of scroll. All earlier checks pass. Initial JS for `/` stays under 167 kB.

## Verify
Screenshots of the three sections at 375 x 553 (start, middle, end), and the stack at 1440 x 900 after each 300 px. Put both
in the handoff. Phone checklist in `docs/STATE.md`: iPhone SE, all three sections, slowly and fast.
Next task: K14, the contact form.
