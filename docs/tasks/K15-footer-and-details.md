# K15 Footer, logos, selection and scroll bar

**Goal:** a slim footer with real logos and a live clock the height of a key, and four small details across the site.

Reference: `docs/reference/footer/index.html`, approved by the owner. Hover, wait for the clock, select text, scroll. This file wins
where they differ. The pack brings `src/icons/logos.ts` (outlines of the real logos): use it as it is, do not redraw a logo.

## Footer
- `night` ground, one row: links at the left, clock at the right. **Remove the large name.**
- Four keys in this order: "Email me" (orange, drawn envelope, `mailto:` from `site.email`), "Upwork", "LinkedIn", "GitHub" (white face, grey
  walls). Logo 21 px at the left of the word: Upwork `#14a800`, LinkedIn `#0a66c2`, GitHub `ink`. These are colours, so they go in `tokens.css`.
- Upwork is a new profile in `site.ts`: `https://www.upwork.com/freelancers/~01d9d098817326de17`. New-tab hint as for the others.
- Clock: plain text, no box, no key. "Lahore, PK" in 9 px (the owner's wish), under it hours, minutes and seconds in Inter Tight 600, AM/PM small
  beside it. The whole block is exactly as high as a key. Each digit rolls to the next like a counter, by `transform` only; without a transition
  under reduced motion. The rules of `LahoreTime` stay: time zone text until the browser knows the time, not a live region, ticks only while
  visible, no change of width.
- Phone: links two by two, the clock below at the right.

## Back to top
- Not in the row of links any more. A white key with an arrow, at the right gutter **just above the footer**. It appears when the footer is
  on the screen and goes when it leaves (opacity and a short rise). It never covers a link, the form or the clock.
- Hidden also means: not focusable. Without JavaScript it is simply there. It goes to `#top` and moves the focus as the old link did.
- Case study pages have the same footer: check both.

## Tools of a project
- `KeycapList` in the project panels becomes a list of small logos with their names: no box, no edge, no hover, because they are not
  buttons. Logo 20 px, one colour, `currentColor`: white on Legacy Trivia and Arnio, `ink` on Nimbu.
- Zustand and Recharts have no logo in the set: name only. The list keeps its role and label; the logos are hidden from assistive technology.
- Rename the component and remove what only the old one used, such as `--panel-edge`. Real keys keep their look.

## Selection and scroll bar
- `::selection`: `hot` with `on-hot` text. On orange (the Process band, orange keys): `ink` with white text.
- Page scroll bar: 8 px wide, track `ink`, thumb `hot`, rounded, lighter under the pointer. Use `::-webkit-scrollbar`, and `scrollbar-width: thin` with
  `scrollbar-color` only where that is not supported (Firefox), because Chrome ignores the first when the second is set. The sideways plain
  rows get the same look. Phones keep their own.
- The page gets a few pixels wider. The CSS heights of the sideways sections use `100vw`: the last panel must still stop at the gutter.

## Numbers and facts (from the owner)
- About: "40+" with "Web apps, dashboards and CRMs", and "50+" with "WordPress sites". Same in `docs/content.md`.
- Legacy Trivia: a game developer made the game itself; the whole front end and back end are Asif's. The present text says so. Check that nothing
  on the site or the case study claims more or less.

## Acceptance
- 1440 x 900, 1024 x 768, 390 x 844, 375 x 553, 320 x 640: nothing cut, no sideways overflow, targets at least 44 px.
- Text on keys and panels at least 4.5:1, logos in panels at least 3:1. axe has no violations.
- Initial JS for `/` does not grow by more than 1 kB: the logos are server-rendered, not in a client component.
- The rolling digits cost no layout: transform only, and nothing runs while the footer is off the screen.

## Verify
No e2e: do not run, write or change Playwright specs. `npm run check`, `npm run format:check`, and one short screenshot script on the
finished build with 3D off. The same run checks: no sideways overflow, "Back to top" covers nothing and is not focusable while
hidden, the last sideways panel stops at the gutter. List the e2e specs that are now out of date in `docs/STATE.md`.

Pictures of the footer (hover on one key, digits in the middle of a roll), the three panels, selected text on white, dark and orange, and the scroll bar, at
1440 x 900 and 390 x 844. Update `docs/design.md` (footer, key list, tools, selection, scroll bar) and "What moves" in `CLAUDE.md`: add "the digits
of the footer clock". Next task: "Launch: SEO, Lighthouse, real phones".
