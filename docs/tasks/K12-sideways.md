# K12 Services and process move sideways

**Goal:** "What you can hire me for" and "How it goes" are one pinned screen each. Scrolling down moves their panels
sideways, on desktop and on phones. The copy does not change.

Reference: `docs/reference/sideways/index.html`, from the third screen on (it uses the pictures in `public/services`).
The owner approved it: match its look, order, sizes and speed. Rebuild it with our rules.

## Shared mechanism (one component, used twice)
- A tall section, a sticky stage of `100svh`, a track that moves with `translate3d` as the page scrolls. 1 px of scroll is
  about 1 px of track. Panels move as a whole; nothing inside them animates.
- **The height comes from CSS, not from JavaScript**, so nothing shifts at load: panel widths and gaps are CSS
  variables and the section height is a `calc()` of them. JavaScript only reads the scroll position and moves the track.
- The scroll position is the only source of the current panel, read when needed, as in `useStackGroup`. Safe for resize,
  late fonts and Back (ADR-031).
- Four small keys at the bottom name the panels. The current one is down. A key scrolls to its panel, centred.
  Short labels, new content fields. Services: Web app, Dashboard, Website, Voice. Process: the step names.
- Server Components pass the panels as children; only the mechanism is a Client Component. No GSAP is needed.
- The stage uses `overflow: clip`. When the keyboard focus enters a panel that is out of view, the page scrolls to that
  panel. Tab and Shift+Tab through all four service links must always show the focused one.
- `#services` lands with the stage pinned and the heading visible, from the header, by address and after Back.

**When it is pinned:** a new CSS variant with a tested JavaScript twin, as for the stack (ADR-032): motion allowed,
scripting on, window at least 560 px high, at least 360 px wide, and up to 820 px wide a `min-device-height` of 640 px.
**Otherwise** (reduced motion, no JavaScript, small or low window): a plain row that the visitor swipes or scrolls
sideways, with scroll snap, natural height and no bottom keys. All text is readable there and the row can be
reached and scrolled with the keyboard.

## Services
- White ground. First the heading and lead, then four **flat** cards: light grey, `ink`, light grey, `ink`. Radius 28 px, no key
  look, no edge. The grey needs a token: the white keys in the pictures must stand out on it.
- Card: name, audience, "What you get" and result, then the link as an orange key. Picture at the right; on a
  phone, on top, taking the height that is left.
- Pictures: `/services/web.webp`, `dashboard.webp`, `website.webp`, `voice.webp`, sizes in that order: 1000x608, 1000x623, 1000x623, 1000x608. They replace the tool chips. The alt text
  names the tools, built from `keys`, so the names stay in one place.
- A picture must be there before its card slides in: the browser does not lazy-load clipped images early enough.

## Process
- Orange ground, heading first, then Talk, Scope, Build, Launch: a drawing, the name in very large type, text, "You get:".
- The four drawings and the one cable that runs behind all steps are inline SVG, server-rendered, from the
  reference, with token colours and hidden from assistive technology. The cable must meet every drawing at every
  size: find a way that does not measure in JavaScript (for example one piece of cable per step, joined at fixed points).
- The current key at the bottom is white, because orange does not show on orange.
- Keep the list roles and heading order: the four steps are still an `ol`.

## Acceptance
- 1440 x 900, 1920 x 1080, 1366 x 640, 1024 x 768, 820 x 1180, 390 x 844, 390 x 660, 360 x 640: nothing is cut, nothing lies under the
  header or the keys, and the first and last panel stop at the gutter.
- 320 x 640, 844 x 390, reduced motion and no JavaScript: the plain row.
- The change from hero to services, Nimbu to stack to process, and process to about is clean; the 3D keyboard never
  shows behind either section.
- 60 fps on the owner's laptop while the track moves. Layout shift under 0.05. axe has no violations. Initial JS for
  `/` stays under 167 kB.

## Verify
Screenshots at those sizes at the start, in the middle and at the end of both sections. Frame rate in both. Add to the
phone checklist in `docs/STATE.md`: scroll slowly through both sections while the address bar hides and returns.
Update `docs/design.md` (sideways sections, services pictures) and the "What moves" line in `CLAUDE.md`: add "the panels of
Services and Process, sideways and as a whole". Next task: "Launch: SEO, Lighthouse, real phones".
