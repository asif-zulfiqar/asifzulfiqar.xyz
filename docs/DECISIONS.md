# Decisions

One short entry when a choice is not obvious and a future reader would ask "why?".
Entries about the previous design were removed; they are in git history.

**ADR-001 Built by AI sessions from small written task specs.** One task per fresh Claude Code
session, reviewed in a separate chat. Specs are written just before they are needed.

**ADR-002 Stack: Next.js App Router, Tailwind v4, GSAP, Lenis.** GSAP, including ScrollTrigger, is
free under its standard licence.

**ADR-005 Keep Next 16 defaults `cacheComponents` and `partialPrefetching`.** Route changes hide
and re-show pages (React Activity), so every GSAP, Lenis or canvas effect must be teardown-safe.

**ADR-006 Toolchain pins.** ESLint 9 (eslint-config-next does not support 10 yet), `@types/node` 22,
TypeScript 5.9, self-hosted fonts. Revisit in a dependency task, never inside a feature task.

**ADR-007 The owner does all git.** Claude Code edits files and suggests a commit message.

**ADR-008 Foundation details.** Node 26 in `.nvmrc` and CI. `typecheck` runs `next typegen` first.
Prettier ignores `docs/`, `CLAUDE.md` and `AGENTS.md`. `.gitattributes` forces LF.

**ADR-009 One source of colour.** `src/styles/tokens.css`. A test fails on any colour literal
elsewhere, and checks every text and ground pair for AA contrast.

**ADR-011 GSAP and Lenis load after hydration.** They are `import()`ed in effects to keep initial
JS under budget. three.js follows the same rule.

**ADR-015 One light theme.** The design depends on fixed grounds per section and on a lit 3D
object. A dark version would be a second design, so the theme toggle was removed.

**ADR-016 Plain three.js, no React Three Fiber.** One scene with no React state inside it. The
engine is a function that takes a canvas and returns a handle, which is easy to destroy and to
test with `settle()`.

**ADR-017 One fixed canvas, three stages.** Browsers limit WebGL contexts and each keyboard costs
memory, so the hero, stack and contact sections share one canvas behind the page.

**ADR-018 Font loading must not block the keyboard.** `document.fonts.load()` rejects when any
font in the family list fails, including the `local("Arial")` fallback that next/font adds. It is
always caught, and the keyboard is built either way.

**ADR-019 Lenis takes same-page link clicks in the capture phase.** Header links are `next/link`
with `/#id` so they work from case study pages. Link's own onClick calls `preventDefault` and
navigates, so a bubbling listener never saw them. `smoothScroll.ts` listens in the capture phase,
runs first, and Link then skips its navigation because `defaultPrevented` is set (checked in
`next/dist/client/app-dir/link.js`). Link still runs its `onClick` prop, so the phone menu closes.
Which clicks to take is a pure function, `src/lib/sameDocumentHash.ts`: modified and middle clicks,
new tabs and downloads are left to the browser. Under reduced motion there is no Lenis, and Next
does the jump itself (no focus move).

**ADR-020 Case study names are sized in CSS.** `font-size` is the row width (`100cqi`) divided by the name's measured width in em
(`nameWidth`, Inter Tight 600, -0.02em) and by a 0.985 margin. If the font, weight, tracking or name changes, measure again.

**ADR-021 The rotating word uses the Web Animations API.** `useGSAP` imports GSAP statically, which
would put it in the initial JS (ADR-011). One transform on one element does not need it.

**ADR-022 A new canvas for every keyboard.** `renderer.dispose()` keeps the WebGL context, so a second
renderer on the same canvas would inherit its state. Each keyboard gets its own canvas, and destroying
it releases the context. The lost-context listeners are removed first, so our own release is never
taken for a lost context.

**ADR-023 The canvas is sized in `lvh` and `svh`, never by the visible viewport.** The host is `100lvh`,
which a phone's address bar does not change. The canvas inside is `200lvh - 100svh` tall and starts
above the screen by the height of the bar, so its middle is the middle of the hero (`100svh`). The
engine ignores resize events that change nothing, because `setSize` clears the canvas.

**ADR-024 E2E tests run without 3D unless they are about it.** With no GPU one keyboard keeps every core
busy, and unrelated tests time out. `keyboard` and `smoke` run in the `webgl` project: one worker, a
small window, five frames a second (`e2e/slowFrames.ts`). The rest start Chromium with 3D switched off.

**ADR-025 Shaders compile before the first frame, with a rehearsal.** `compileAsync` covers the scene
only. `PMREMGenerator` and the shadow pass own their shaders, and the first draw with each waits for the
graphics driver (over 2 s on an old laptop). The generator is given a proxy of the renderer: the first
run only starts compiling what it would draw, the second run draws. The shadow shader is compiled
through an identical material. Check both when three.js is upgraded: if it draws differently, the page
still works but blocks again at the start.

**ADR-026 The keyboard draws on demand.** Pose, keys and light land exactly on their target, and then the
loop ends. Which key is under the pointer is looked up only when the pointer or the pose moved: a pointer
on the edge of a key would otherwise push it away and let it return forever. The shadow map is drawn only
on frames where something moved.

**ADR-027 Quality only goes down, from measured frame times.** Pixel ratio to 1 in steps of 0.25, then a
1024 shadow map. The median of 30 moving frames must be over 20 ms and 15% over the frame time of the page
without drawing, which is measured at the first rest, so a 30 Hz screen or a power saver is left alone.
The level is kept for the visit. Never going up means it cannot flip back and forth.

**ADR-028 CSS decides whether a panel is pinned.** The `pinned` variant in `globals.css` includes
`scripting: enabled`, so the page has its final height at the first paint, with or without JavaScript, and
nothing shifts when GSAP arrives. `usePinned` repeats the condition for JavaScript and a test compares the
two. A browser that does not know `scripting` gets the unpinned version in both.

**ADR-029 `ensureStatic = "navigation"` on `/work/[slug]`.** `dynamicParams = false` does not exist with
`cacheComponents`, and `notFound()` alone answers the first visit to an unknown address with status 200,
because the empty shell is sent first. With this setting Next waits for the full result: a real 404.

**ADR-030 Share images are finished pictures.** They were drawn at build time with `next/og`, which needed a second font file. Since K16
they are JPEG files in `public/share/` and `src/app/opengraph-image.jpg`, under 300 kB because WhatsApp drops heavier ones. A new
project name or look means drawing the picture again.

**ADR-031 What a page needs to survive Back.** When React shows a hidden page again, the effects of children
run before the ref of their parent is set, so motion code gets its element as state (`ref={setFrames}`), not
as a ref. Lenis lives longer than a page: `RouteScroll` calls `lenis.reset()` after every route change, so a
glide does not go on. Not `scrollTo`, which is limited to the height of the page before.

**ADR-032 A phone's pinned sections go by its device height.** The window height grows when the address bar
hides, so a phone near a `min-height` limit would lose a pinned section in the middle of a scroll. The device height
does not change: `min-device-height: 640px`, for the stack and the sideways sections alike. `min-height: 500px` is only
a floor: an iPhone SE (375 x 667) has 553 px with Safari's bars. The stack had its own limit of 780 px, which gave that
phone the plain list. The feature is deprecated in the standard but supported everywhere, and nothing else in CSS knows
the screen. Positions inside a pinned section are measured against the stage (`100svh`), never the window: the stack is
short, and the 75 px of Safari's bars would change its group.

**ADR-033 The keyboard fits the space the layout leaves.** On the stack stage an empty box
(`data-keyboard-room`) takes what heading, text and buttons do not need. The controller reports it, and
`stackPose.ts` projects the keyboard and scales it down until all four poses fit. Constants for each screen
size would be wrong as soon as a line of text wraps. The same box holds the still keys when 3D cannot start.

**ADR-034 A pressed question is held in place by our own scroll.** On a small screen the answer above closes when
another opens, and the pressed button would jump up. Scroll anchoring does not exist in every browser and picks its
own anchor. So the change is applied with `flushSync`, the heading is measured before and after, and the page
moves by the difference before it is painted. Lenis measures the page up to 250 ms late, so it is told to measure first.

**ADR-035 Sending is decided when the page is built.** `/` is static, so `Contact` reads `RESEND_API_KEY`,
`CONTACT_FROM` and `CONTACT_TO` during the build: all three set, the form shows "Send"; otherwise the visitor's
own email app is the main button and the email field is left out. Adding the key needs a new deploy. The two
versions are two builds, so e2e has two configs: `npm run test:e2e` (no key) and `npm run test:e2e:send`, which
builds with a fake key on port 3001 and sends to `e2e/fakeResend.mjs` through `RESEND_API_URL`. Both write `.next`:
never run them at the same time. With JavaScript, `onSubmit` stops the native submit and calls the action in
`startTransition`: React's own form action resets the radios after a failed send and queues a second send while
one runs. `action={formAction}` stays on the form, so it still posts without JavaScript.

**ADR-036 The contact key follows its room, not a fixed place on the screen.** The reference keeps the key at
one spot of the window. On a phone the form then slides over it, and the key's edges show beside the card. Here
the key is centred on `data-contact-room` (`contactPose.ts`): beside the form from 821 px, where the room is sticky
and one window high, so it looks like the reference; above the form below that. The controller reads the room on
every scroll. When only the room's position changes, the engine moves the current pose by the same amount, so
the key stays with the page instead of easing behind it.

**ADR-037 A key's walls are drawn outside it, and its margin is their room.** The element is the top face, so the
text sits in the middle of what moves. `::after` draws the walls and moves the other way by the same amount: the base
stands still and keeps the pointer, so a pointer on the edge never makes the key flicker. The `keycap` utility sets a
margin of exactly the size of the walls, so rows need no extra gaps; a key must not be `w-full` (use a grid, as in
`FaqList`). The focus ring is the outline of `::after`, in the element's `outline-color`, and the element's own is
off. The walls count as overflow: tests that look for cut text call `hideKeyWalls` first, and a target is measured with them.

**ADR-038 The sideways sections: CSS makes the height, the scroll moves the track.** Panel widths and gaps are variables, and
the section is one screen plus what the track is wider than the window, so nothing shifts at load. `useSideways` measures on
every scroll and keeps no positions. The way is measured against the stage (`100svh`), not the window, which changes with
a phone's address bar. The stage never grows: a window where something would be cut must not match `pinned-side`, so it
gets the plain row. After a change of copy or size, run `e2e/sideways.spec.ts`. A swipe is handled on `pointerup` with
`touch-action: pan-y`, so the browser keeps vertical and slanted ones. It scrolls one frame later, because Lenis ends every
glide on the `touchend` that follows. The pictures are lazy, which is too late inside a clipped stage, so they become eager
after `load`.

**ADR-039 The cable is drawn in pieces that need no measuring.** The steps share two grid rows (`subgrid`), so every drawing
has its centre in the middle of the first row. Each step holds the piece to the next centre, always one step wide; the first
piece is as wide as the way from the left edge to the first centre. The pieces are stretched, the line is not
(`non-scaling-stroke`). A panel gap other than 0 would break the joints.

**ADR-040 A low stage is tightened by a container query, not by a media query.** `max-height` in a media query follows
the window, so the layout would switch when Safari's bars hide. Each pinned stage is a size container of `100svh`, and
the variants `low-side` (under 560 px) and `low-stack` (under 600 px) ask it. The limits are the old ones for pinning, so
every window that was pinned before looks the same. A container is measured without its padding: the stages have none above
and below, their first and last child have margins.

**ADR-041 The footer clock changes only an attribute and transforms.** The digits are strips inside one `role="img"`, and the time is its
`aria-label`: a changed text node would cost a layout every second. React sets the resting transform and the Web Animations API plays the
way to it. Each strip ends with a second 0, so 9 to 0 rolls on and not back through all digits.

**ADR-042 Search metadata belongs to the pages, with the share image named in it.** A 404 inherits the metadata of the layout, so "index" or
the homepage's address there would contradict its `noindex`. The layout holds only the base address and the title template. The Turbopack build
of Next 16.5 ignores `opengraph-image.alt.txt`, so `pageMetadata` names the image with its alt text. The texts are in `content/search.ts`, not
`site.ts`: Client Components import that one. The `datePublished` of a case study is in its structured data but not on the page, by the owner's choice.
