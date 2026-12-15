# Reference analysis: two26.studio (principles only, nothing to copy)

Observed on 2026-12-15 by rendering the live site (Playwright, 1440x900) and reading its public CSS and
scripts. The owner loves this site and wants the same level of craft with a **different concept** for a
developer. Do not reuse its illustrations, characters, copy, fonts, layout or code. Only the principles below.

## What it is technically
- Built in Webflow, but the motion is ~160 KB of hand-written GSAP 3.15 (ScrollTrigger, SplitText, DrawSVG,
  MotionPath, CustomEase) plus Lenis 1.1 (lerp 0.1, duration 1.7, smooth wheel). So the "feel" is code.
- Easing is mostly `power2.out`/`inOut`; playful moments use `back.out(1.4-2.5)` and `elastic.out(1.1, 0.4)`.
- Scroll scrub values around 0.6-1.2 (scrubbed tweens lag slightly behind the wheel, which feels smooth).
- Fluid sizing system: everything scales from a 1440px design width via one CSS variable, clamped 992-1920px.

## Why it feels premium (the transferable principles)
1. **Tiny palette, one hot color.** Warm paper (#f8eee8), blush (#f9e2e1), near-white (#fdf8f5), black, and
   a single orange (#ff5400). Color is used as an event, not as decoration.
2. **Giant, tight display type** (hero ~128px, section titles ~100px, line-height ~0.8) against small, calm UI
   labels (nav pills, tiny uppercase section labels). The scale contrast does most of the design work.
3. **One ownable visual idea.** A hand-drawn looping line runs through the site (hero, services path). The
   brand has a recognizable gesture, not just a style.
4. **Personality in the details.** Tilted "sticker" pills sitting on top of headlines, playful copy, a hours
   note in the nav. Small human touches repeated consistently.
5. **Scroll tells a story, one beat per screen.** Loader -> hero -> big statement that fills in word by word
   as you scroll -> works marquee/grid -> services along a drawn path -> testimonials -> FAQ -> footer.
6. **Text reveal as scroll progress.** The about statement starts pale and fills to black with the "current"
   words flashing in the accent color. Reading speed = scroll speed.
7. **Restraint in UI.** Rounded pill nav, one dark CTA with an accent circle and arrow, generous whitespace,
   cards with big imagery and small meta rows.
8. **Quality of assets.** Custom type, custom illustration, real photography and video. No stock feel.

## What does NOT transfer
Illustrated characters, brand-packaging photography and a commercial font (Neue Montreal) are the studio's
assets. A developer portfolio needs its own equivalents (see `docs/design-direction.md`).

## How we adapt it (direction to confirm with the owner)
Concept: **"The Signal"**: one continuous line, the voice signal of the AI agent, that begins as the 3D
agent in the hero, then travels down the page as a drawn path linking sections (services, work, contact).
Same craft principles (tiny palette + one hot color, huge tight type, one ownable idea, scroll as story,
personality in details), original look: engineer's notebook and signal-processing language instead of
illustration. Window scroll (not an inner scroller) for accessibility and SEO.
