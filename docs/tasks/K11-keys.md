# K11 Buttons are real keys

**Goal:** every action button looks and feels like a key of the 3D keyboard: side walls, a smaller lit top, it sinks
a little under the pointer and goes all the way down when pressed. Nothing else looks like a key.

Reference: `docs/reference/sideways/index.html`, the first two screens. This file wins where they differ.

## The key
Only the `keycap` utility changes, so the buttons that use it keep their classes. The element is the top face and
the walls are drawn outside it. This version was tried in this project and draws correctly. Keep its structure;
sizes and shades may be tuned.

```css
@utility keycap {
  --key-edge: var(--edge);
  --key-hover: 4px;
  --key-down: 7px;
  position: relative;
  isolation: isolate;
  &::before { /* top face */
    content: ""; position: absolute; z-index: -1; inset: 0;
    border-radius: inherit;
    background: inherit;
    background-image: linear-gradient(<ink 5%>, transparent 40%, <white 14%>);
    box-shadow: inset 0 1px 0 <white 50%>;
  }
  &::after { /* walls: stay in place while the face moves */
    content: ""; position: absolute; z-index: -2; inset: -2px -5px -10px;
    border-radius: calc(<radius of the key> + 3px);
    background:
      linear-gradient(transparent calc(100% - 16px), <ink 28%>),
      linear-gradient(90deg, <white 35%>, transparent 7px calc(100% - 7px), <ink 22%>),
      var(--key-edge);
  }
  /* hover, only with (hover: hover): element translateY(--key-hover), ::after translateY(-1 * --key-hover) */
  /* :active, aria-pressed, aria-expanded: the same with --key-down */
}
```
- The shades are colours: they go in `tokens.css`.
- Element and walls move by opposite amounts with the same transition, so the base stands still. The base also
  catches the pointer, so a pointer on the top edge must not make the key flicker.
- No blurred shadow: some keys sit over the canvas (`docs/design.md`).
- A pressed orange key has orange walls: set `--key-edge` together with the colour, also for `aria-pressed` and
  `aria-expanded`.
- The focus ring must stand clear of the walls and be visible on every ground.
- The walls add 5 px at each side and 10 px below. Give groups of keys the room: walls never touch each other,
  text or the gutter line. In the hero (`max-w-[330px]`) both keys stay on one row wherever they do now, also at 320 px.

## Where
- **Keys:** "Start a project" in the header, both hero buttons and the focus-only "Let's talk" link, "Read the case study",
  "Visit ...", the Arnio screen buttons (dark, the current one orange), the stack buttons, the FAQ questions, the form
  choices, "Send", "Open in your email app", "Copy the email" (light), the button in the case study steps.
- **Not keys:** header links, Menu, footer links, links in text, Pause, cards, panels, tool chips (`KeycapList` stays
  as it is), the five case study steps.
- The form choices are labels around a radio: they need the same key with `:has(:checked)` as pressed (dark, as now).
  One source for the look, not a copy.
- The header bar keeps its height. A smaller key (less depth) is fine there.

## Also
- `CLAUDE.md`, section "Every session", add: "While working, run only the e2e specs of the parts you change. Run the
  full e2e suite once, at the end, and only failed specs again after a fix."
- `docs/design.md`, "Keycaps": describe the new key and the list above.

## Acceptance
- No layout shift on hover or press. Text on every key has a contrast of at least 4.5:1, measured on the lit face.
- Reduced motion: the state changes without a transition. Touch: no stuck hover after a tap.
- FAQ on a phone: the pressed question still holds its place (ADR-034). It may measure differently now.
- Targets stay 44 px or more. Works at 320 px. axe has no violations. Initial JS for `/` does not grow.

## Verify
Close screenshots of each colour (orange, white, grey, dark) as normal, hover, pressed and focused, on every ground
it stands on. Then the whole header, hero, a project panel, FAQ and form at 1440 x 900, 390 x 844 and 320 x 640.
Next task in `docs/STATE.md`: K12.
