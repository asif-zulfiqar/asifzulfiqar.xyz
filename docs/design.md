# Design: Keyboard

A light, plain page with one memorable object: a 3D keyboard whose keys are Asif's skills. It
greets you, explains the stack, and at the end becomes the "Let's talk" button. Everything else
stays quiet so that the work and the words are easy to read.

Open `docs/reference/keyboard-v2/index.html` in a browser (it needs internet for three.js). Where
this file and the page disagree, this file wins.

## Type
One family: Inter Tight. The look comes from size contrast: very large next to small, few sizes
in between. Weight 600 for headings, 500 for FAQ answers, 400 for body. Sentence case always.

| Token | Use |
|---|---|
| `text-display` | One heading per section |
| `text-title` | Project, service and stack group names |
| `text-heading` | Case study section headings, process steps |
| `text-lead` | The one sentence beside or under a heading |
| `text-body`, `text-small` | Everything else |

Large type is set at -0.02em, no tighter: letters must not touch ("Arnio" was read as "Amio").
The hero word is sized to the page width. No condensed or stretched type,
no all caps, no small label above headings, no coloured words inside a heading.

## Colour
Tokens are in `src/styles/tokens.css`. Orange belongs to things you press, plus the Process band.
Text on orange is `on-hot`, never white. Each project owns one full-width colour, and with
it the colour of its text, line and focus ring: white on Legacy Trivia and Arnio, `ink` on Nimbu's lilac. The
keycap edge on lilac is `nimbu-edge`, because the grey one does not show there. There is no dark theme.

Order of grounds: hero `ground`, services `white`, work intro `ink`, Legacy Trivia `trivia`,
Arnio `arnio`, Nimbu `nimbu`, stack `night`, process `hot`, about `ground`, FAQ `white`, contact
`ground`, footer `night`.

## Keycaps
Every action button is a key of the 3D keyboard, and nothing else looks like one. A key (`keycap` utility)
has a smaller lit top face and walls around it: 2 px above, 5 px at the sides, 10 px below. Under the pointer
the face sinks 4 px, pressed or selected it goes down 7 px, and the walls stand still. The radius is 10 to 14 px.
Add `keycap-small` for keys in a group (4 px sides, 7 px below). The header key is flatter still. Colours:
`keycap-hot`, `keycap-dark`, or a white or grey face with grey walls. The walls belong to the box of the key: they
start at the gutter line, not outside it. The focus ring goes around the walls.

- **Keys:** "Start a project" in the header, the hero buttons and the focus-only "Let's talk" link, "Read the case
  study", "Visit ...", the Arnio screen buttons, the stack buttons, the questions, the form choices, "Send" or "Open
  in your email app" (one wide key with an Enter arrow), the buttons in the case studies, the four footer links and "Back to top".
- **Not keys:** header links, Menu, links in text, Pause, cards, panels, the tools of a project, the five case
  study steps.

- The current key under Process is white, because orange does not show on orange.

The tools of a project (`ToolList`) are small real logos, 20 px, with their names: no box, no edge, no hover. One colour,
that of the panel's text. Zustand and Recharts have no logo in the set, so they show the name only.
No blurred shadow on elements that sit over the 3D canvas: it can paint black in some browsers.
Large soft shadows are only for device frames inside project panels.

The portrait in About is a photo cut out like paper, with a white border and a dark outline, in front of
an orange keycap with a dot pattern. Marker strokes stand around the head, and two small keycaps, "React"
and "Node.js", lie on the jacket. It is one transparent picture. This cut-out style is for the portrait only.

## Contact form
- **Wells:** a text field is the recess in the case that a key sits in (`well` utility), never a raised key. `card` grey with a darker
  top edge, radius 14 px. Under the pointer `ground`. In focus white with an orange edge, 3 px and 6 px at the top, and an orange
  text cursor: this edge is the focus indicator, fields have no black ring. Wrong: white with a thinner `hot-edge` edge and
  the message in words below. A wrong field in focus shows the focus edge.
- **Display:** the email stands on a `night` display (`lit-display` utility) with an orange block after its last line. The block
  blinks three times after a change, then stands still. It never blinks under reduced motion.
- **After sending:** "Sent." in `text-heading`, one sentence below.

## Footer
One slim row on `night`: four keys at the left, the clock at the right, all 56 px high. No large name.
- **Keys:** "Email me" (orange, drawn envelope), then "Upwork", "LinkedIn", "GitHub" (white), each with its logo, 21 px, in the
  brand colour. Two by two on phones, with the clock below at the right.
- **Clock:** plain text, no box. "Lahore, PK" in 9 px, under it the time in Inter Tight 600, 44 px, with a small AM or PM. Each
  digit rolls on to the next like a counter, never back; it jumps under reduced motion.
- **Back to top:** a white key with an arrow, at the right gutter, 22 px above the footer. It fades and rises in while the footer
  is on the screen. What stands above the footer leaves at least 90 px free there, so that the key covers nothing.

## Selection and scroll bar
- Selected text is `on-hot` on `hot`. On orange (Process, orange keys) it is white on `ink`: `select-on-hot`.
- The scroll bar is 8 px wide, an orange rounded thumb on `ink`, lighter under the pointer (`slim-scrollbar`). The page and the
  sideways plain rows have it. Phones keep their own.

## Sideways sections
Services and Process are one screen each (`Sideways`). Scrolling down moves their panels to the left, 1 px for 1 px, as a
whole: nothing inside a panel moves. The heading comes first, then four panels. Four small keys at the bottom name them; none
is down while the heading shows. On a phone a clear sideways swipe also goes one panel on or back. In a very
small window (under 360 px wide or 500 px high), with reduced motion or without JavaScript it is a plain row to swipe,
with the heading above it.

- **Services:** flat cards on white, `card` grey and `ink` in turn, radius 28 px, no edge. The words are left, a picture of
  the tools as real keys is right; on a phone it is on top. The link is an orange key.
- **Process:** one drawing for each step, its name in very large type below. One cable runs behind all of them, from under
  the heading to "Launch". Drawings use `on-hot`, white and `tint`.

## The keyboard
One fixed, full-viewport canvas behind the page. Sections with an opaque ground cover it. Three
sections are transparent and let it show:

| Stage | What it does |
|---|---|
| `hero` | Keys drop in once. Tilts with the pointer. Keys press when the hero word changes. |
| `stack` | Night ground. The active row lifts and stays lit, the rest dim. Rows answer to scroll, buttons, keys and list items. |
| `contact` | Close-up of the "Let's talk" key. It presses as the form is filled in. |

Poses are in `keyboardPose.ts` and `stackPose.ts`. If WebGL is missing, the hero shows
`public/keyboard/poster.webp`, the stack shows the keys of the current group as large still keycaps, and
contact shows one large still "Let's talk" keycap in the key's place.

## Layout
Content runs to the `gutter` on both sides, with no centred narrow column. Section padding is
`section`. Phone layouts are designed, not only stacked: check 390 px and 320 px every time.
