# K04 Selected work

**Goal:** the section that sells. Two products shown working inside device frames, each on its own
full-width colour, then three business sites. A visitor learns what was needed, what Asif built
and which part was his, without leaving the page.

The reference was updated for this task (`docs/reference/keyboard-v2/`, `#work`, both `.pj` panels
and `#sites`). The images in `public/work/` were taken again from the live sites. Its case study
buttons and `wappr-m.webp` are not used here.

## 1. Content (`src/content/work.ts`)
Typed, copied from the reference without rewriting. Per product: name, one line, what was needed, what
I built, tools, links, ground colour, screens with alt text. Per site: name, text, tools, link,
frame colour, images. Unit tests: every image file exists, every link is https or a known target.

Give a product an optional `caseStudy` link and leave it empty. The button appears only when the link
exists, so nothing on the live site points to a missing page. The next task fills it.

## 2. Structure (`src/components/work/`)
- `#work`: `h2` and lead on `ink`. Then `#work-legacy-trivia` on `trivia`, `#work-arnio` on `arnio`,
  `#work-sites` on `ground`. All opaque and `relative z-1`.
- Point the three targets in `src/content/services.ts` at these ids.
- Reuse `KeycapList` for the tools of the two products. The sites list theirs as small muted text.
- `BrowserFrame` and `PhoneFrame` in `src/components/ui/`: the case studies need them too. The frame
  is decoration, the picture inside has the alt text.
- Pictures use `next/image` with real sizes and `sizes`. None of them is preloaded.

## 3. Product panels
Text left, frames right from 901 px, one column below. Product name `h3` in `text-title`.
- **Pinned** only when all are true: 901 px or wider, 640 px or taller, motion allowed, JavaScript on.
  The panel is then 260vh with a sticky 100svh stage. Decide this in CSS media queries (including
  `scripting: enabled`), so that the page height never changes after load.
- **Legacy Trivia:** while pinned, scrolling moves the long page inside the browser frame, and its phone
  version inside the phone, from top to bottom.
- **Arnio:** four screens: Inbox, Analytics, Campaigns, Admin. While pinned, scrolling goes through them.
  Buttons under the frame show the current one, with one line of text about it. Pressing a button
  scrolls to that screen when pinned and swaps it otherwise. Use a labelled group of buttons with
  `aria-pressed`; hidden screens are hidden from screen readers. Keep "Screens show demo data."
- **Not pinned, motion allowed, JavaScript on** (phones, short windows): Legacy Trivia still moves. As the
  frames pass through the screen, the long pages move inside them (`scrub: true`, no sticky, no extra
  height). It starts when the frames are well in view and ends before they leave. Arnio's buttons swap.
- **Reduced motion:** Legacy Trivia shows the top of the page in both frames, still. Arnio's buttons swap.
- **No JavaScript:** Legacy Trivia is still, as above. Arnio shows the first screen and all four
  lines of text, without buttons.
- **Phones:** a whole dashboard is unreadable at 340 px. Show Arnio in a frame of about 4:3, zoomed to
  the top left part of each screen.

## 4. Business sites
Three rows, picture and text swapping sides, one column up to 800 px. Each picture sits on its own
colour and runs off the bottom edge of its frame. Only Ultra Fit Mealz also has a phone.
Links open in a new tab and say so to screen readers, as in the footer.

## Motion
- Only what is inside the frames moves. The text beside it never moves, fades or changes size.
- One lazy client leaf per product with `useGSAP` and ScrollTrigger (`scrub: true`, no GSAP pin: the
  sticky is CSS). It loads only when the panel comes near the screen. GSAP must stay out of
  the initial JS (ADR-011). Transform and opacity only.
- Everything is undone on teardown and when the motion setting or the window size changes.

## Acceptance
- Matches the reference at 1440 x 900, 1024 x 768, 820, 390 and 320 px, except where this file differs.
- At 1440 x 900 and 1366 x 640 the whole panel fits on the screen, below the header, with nothing cut.
- Heading order stays correct. The header links and the three service links land with the name visible.
- Layout shift stays under 0.05, also after a reload in the middle of the section.
- Initial JS for `/` within 170 kB. Pictures below the first screen are lazy.
- axe has no violations. All checks pass.

## Tests
Unit: content, and the function that turns scroll progress into a screen. E2E: both panels pinned and
not pinned, Legacy Trivia moving at 390 px, buttons with mouse and keyboard, reduced
motion, no JavaScript, links, 320 px without overflow, no failed picture. Use the project without 3D (ADR-024).

## Verify
Screenshots next to the reference at the five sizes, with each panel at its start, middle and end.
Scroll through the section with 4x CPU slowdown, on a wide screen and at 390 px, and report the
frame rate. Check that the keyboard is still hidden and paused behind the section.
