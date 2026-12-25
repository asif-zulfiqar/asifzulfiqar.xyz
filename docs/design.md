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
The hero word and the footer name are sized to the page width. No condensed or stretched type,
no all caps, no small label above headings, no coloured words inside a heading.

## Colour
Tokens are in `src/styles/tokens.css`. Orange belongs to things you press, plus the Process band.
Text on orange is `on-hot`, never white. Each project owns one full-width colour, and with
it the colour of its text, line and focus ring: white on Legacy Trivia and Arnio, `ink` on Nimbu's lilac. The
keycap edge on lilac is `nimbu-edge`, because the grey one does not show there. There is no dark theme.

Order of grounds: hero `ground`, services `white`, work intro `ink`, Legacy Trivia `trivia`,
Arnio `arnio`, Nimbu `nimbu`, stack `night`, process `hot`, about `ground`, FAQ `white`, contact
`ground`, footer `ink`.

## Keycaps
Buttons and chips look like keycaps: 10 to 14 px radius and a hard edge under them (`keycap`
utility, set `--key-edge`). Pressed or selected means down. Cards do not get this effect.
Small keycaps (4 px edge) that name a tool, as in Services, are plain list items: no hover, no press,
no pointer. They use the ground colour; only "Voice agents" is orange, like its key.
No blurred shadow on elements that sit over the 3D canvas: it can paint black in some browsers.
Large soft shadows are only for device frames inside project panels.

The portrait in About is a photo cut out like paper, with a white border and a dark outline, in front of
an orange keycap with a dot pattern. Marker strokes stand around the head, and two small keycaps, "React"
and "Node.js", lie on the jacket. It is one transparent picture. This cut-out style is for the portrait only.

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
