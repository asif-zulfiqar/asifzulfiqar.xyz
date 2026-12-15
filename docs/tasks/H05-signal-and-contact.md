# H05 — "What I build" (the Signal line) and contact

## Goal
Sections 5 and 6: a line that draws itself down the page and links three services, then the
full-bleed contact block. This finishes the v1 homepage content.

## Read first
`docs/design.md`, `docs/content.md`, and the `.signal` and `.contact` code and the "signal line"
script in `docs/reference/homepage-design.html`. The reference's final geometry is the one to
port (it was fixed after testing; the first version overlapped).

## Scope
1. **Content** in `src/content/home.ts`:
   - Services: "Voice AI and agent apps" / "Agents that talk with customers, plus the web apps
     around them."; "Full-stack web apps" / "Next.js, React and Node. Dashboards, CRMs and internal
     tools."; "Business and shop sites" / "WordPress and Elementor sites that load fast and are
     easy to edit."
   - Contact: email `hello@asifzulfiqar.xyz`, GitHub `https://github.com/asif-zulfiqar`, LinkedIn
     `https://linkedin.com/in/asif-zulfiqar`.
2. **Signal section** (`h2` "What I build"). Progressive enhancement:
   - Default (no JavaScript, reduced motion, or narrow without motion): normal flow, the three
     services stacked as a simple list, no sticky, no line.
   - Motion allowed: JS adds a class for a 340 vh section with a sticky full-viewport panel and an
     SVG line (`stroke` from tokens via Tailwind `stroke-line` and `stroke-accent`, never a literal)
     with a travelling dot. Scroll progress draws the line (`stroke-dashoffset`), the stops light
     up as it passes them (stops at about 17%, 50%, 83% of the path).
   - Two paths: wide (viewBox 0 0 1440 900) and tall (viewBox 0 0 400 900), chosen by width
     (<820 px = tall), `preserveAspectRatio="xMidYMid slice"`. Use the final path strings from the
     reference file.
   - Stop positions come from `getPointAtLength` mapped to screen coordinates with `getScreenCTM`.
     Wide: text sits below and to the right of its marker, clamped inside the viewport. Narrow:
     the line hugs the left edge and the text sits to its right. Markers are circles on the line.
     Recompute after `document.fonts.ready` and on resize (ResizeObserver); throttle properly.
   - The stop text must never overlap another stop or be hidden under the fixed header; check at
     1440x900, 1280x720, 768x1024 and 390x844.
3. **Contact** (`<footer id="contact">`): full-bleed `bg-accent text-on-accent`, giant display
   "Let's talk", the email shown as visible text and as a `mailto:` link, a "Copy email" button
   (Clipboard API in try/catch, polite `aria-live` "Copied" / "Copy failed. Select the address
   above."), GitHub and LinkedIn links (`target="_blank"`, `rel="noopener noreferrer"`), and a
   bottom line with the PKT time (reuse the existing clock logic).
4. Header links now all resolve: Work, About, Let's talk.

## Out of scope
Custom cursor, magnetic buttons, SEO and favicon (H06).

## Acceptance
- With motion: the line draws as you scroll, stops light up in order, no overlaps at the four
  sizes above, no jank on resize. Without motion: clean readable list.
- Copy button works and announces the result. Links open correctly; email visible as text.
- Contrast of text on the accent block passes in both themes (axe).
- `npm run check`, `format:check`, `test:e2e` pass; clean cleanup and re-init.

## Verify
Screenshots at the four sizes in both themes, at three scroll positions in the signal section.
E2E: stroke offset decreases while scrolling; copy button text feedback; axe in both themes.

## Handoff
Follow the Handoff section in `CLAUDE.md`.
