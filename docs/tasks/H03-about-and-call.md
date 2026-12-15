# H03 — About statement and "A call, step by step"

## Goal
Sections 2 and 3 of the design: a statement whose words fill in as you scroll, then a dark
sticky section that walks through a sample voice call.

## Read first
`docs/design.md`, `docs/content.md`, and the `.about` and `.call` code in
`docs/reference/homepage-design.html`.

## Scope
1. **Content** in `src/content/home.ts`:
   - About statement: "I'm a self-taught full-stack developer. I build web apps in Next.js and Node,
     and voice agents that hold a conversation. So far that is 25+ MERN projects and 75+ WordPress
     sites." (the counts are the owner's own numbers; keep a `source: "owner"` field on each).
     Two small pills: "Self-taught", "Based in Lahore".
   - Sample call: three lines (Caller: "Hi, I need to move my appointment to Thursday." / Agent:
     "Checking Thursday for you." / Agent: "I have 10:30 or 2:15. Which works better?"), each tied
     to a step (speech to text, language model, text to speech), plus the caption "Sample call
     with invented dialogue. It shows how a voice agent turns speech into text, decides what to
     say, then speaks." The dialogue is invented and the caption must stay visible.
2. **About** (`id="about"`): the statement in an `h2`, split into word spans on the server.
   Pills are decorative (`aria-hidden`), hidden on narrow screens. Progressive enhancement: with
   JavaScript off or reduced motion, every word is full ink. With motion allowed, a GSAP
   ScrollTrigger (created in `useGSAP`, scoped, fully cleaned up) dims the words to 20% and fills
   them in one by one, scrubbed. No "draft" text in the UI.
3. **Call section** (`id="call"`): inverted band (`bg-ink text-paper`). Left: the `h2` "A call, step
   by step", the three step chips, the caption. Right: the transcript in the mono font.
   - Default (no JavaScript, reduced motion, narrow): normal height, all lines and chips visible.
   - With motion allowed and width >= 900 px, JS adds a class that makes the section 260 vh tall
     with a sticky inner panel; scroll progress highlights step 1, 2, 3 (thresholds about 0.28 and
     0.52) and dims the rest. Use `gsap.matchMedia` so it reverts cleanly (Activity safety).
   - Check both themes. In dark mode the band inverts to a light panel; if it looks wrong or axe
     reports contrast, fix it with existing tokens and say what you changed.
4. Page order: Hero, About, Call. Do not add empty `#work` or `#contact` anchors; H04 and H05 add them.

## Out of scope
Work and contact sections, cursor effects.

## Acceptance
- Everything readable and complete with JavaScript off and with reduced motion.
- Word fill and step highlighting are smooth and scrub with scroll; no jump on Lenis start. After
  the component unmounts and mounts again (Strict Mode in dev does this), there is exactly one
  ScrollTrigger per effect (check `ScrollTrigger.getAll().length` and report it).
- About link in the header now scrolls to `#about`.
- `npm run check`, `format:check`, `test:e2e`, axe in both themes: all pass.

## Verify
E2E: with reduced motion all words have full opacity; with motion, scrolling through the section
changes the opacity of the last word from low to 1; the call chips change with scroll position.
Screenshots at 1440 and 390 px, both themes.

## Handoff
Follow the Handoff section in `CLAUDE.md`.
