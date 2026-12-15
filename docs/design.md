# Design

**Status: starting point approved by the owner (2026-12-15).** The visual reference is
`docs/reference/homepage-design.html` (open it in a browser). It is a prototype to look at and to
port logic from, not code to paste. Expect it to improve; this file is the contract meanwhile.

## Idea: "The Signal"
The site is about software that listens, thinks and speaks. A particle agent in the hero cycles
through those three phases, and the headline words and pills follow it. One drawn line (the
signal) then carries the eye down the page. Cold, precise, engineered. Spend the boldness there;
keep the rest quiet.

## Colour tokens (single source: `src/styles/tokens.css`)
| Token          | Light     | Dark      |
| -------------- | --------- | --------- |
| `--paper`      | `#E8EEF6` | `#070C1B` |
| `--ice`        | `#D2DFEE` | `#101A33` |
| `--ink`        | `#0A1226` | `#E6ECF8` |
| `--muted`      | `#4D5B75` | `#9AA8C4` |
| `--accent`     | `#2B3CFF` | `#7184FF` |
| `--on-accent`  | `#F4F7FF` | `#070C1B` |
| `--line`       | ink at 16% | ink at 16% |

Measured contrast (WCAG): light ink/paper 15.96, muted/paper 5.86, accent/paper 5.63,
on-accent/accent 6.14. Dark ink/paper 16.44, muted/paper 8.14, accent/paper 5.98,
on-accent/accent 5.98. All pass AA. Re-measure if any value changes.

Rules: components use semantic tokens through Tailwind (`bg-paper`, `text-ink`, `text-accent`),
never raw values. The agent canvas reads `--ink` and `--accent` with `getComputedStyle` and
re-reads on theme change. The accent is the only hot colour; the agent shows it only while
"speaking". Light theme default follows `prefers-color-scheme`; the user can override it.

## Type
- Display: Bricolage Grotesque, weight 800, width 75% (condensed), uppercase, line-height about
  0.86. Very large and tight, left-aligned.
- Body: Instrument Sans. Mono (JetBrains Mono) only for the sample call transcript.
- Line length under 80 characters for body copy. Sentence case for everything that is not display.

## Layout and sections (home page, in order)
1. Hero: giant headline, agent canvas, three pills, short line, pause control.
2. About: statement that fills word by word on scroll.
3. "A call, step by step": dark sticky section, a sample call that highlights STT, LLM, TTS.
4. Selected work: pinned horizontal scroll on desktop, vertical stack on touch and narrow screens.
5. What I build: the signal line draws on scroll and links three services.
6. Contact: full-bleed accent block, huge "Let's talk", email as text plus a copy button, socials.
Fixed header: Work, About, AZ mark, PKT clock, theme toggle, "Let's talk".

## Motion
- One orchestrated moment on load (the headline lines rise). Everything else answers scroll or
  pointer. No fade-up on every section, no hover effects on every card.
- Eases: mostly `power3.out`; scrub 0.6 to 1.2. Smooth scroll via Lenis (lerp 0.1).
- Agent: states mirror a voice pipeline: listening (speech to text), thinking (language model),
  speaking (text to speech), driven by a pure state machine in `src/lib`. It repels from the
  cursor and disperses on scroll. Pauses off-screen and on a hidden tab; has a visible pause
  button; static under reduced motion. Starts as a 2D canvas (5,400 dots, 3,000 on small
  screens); a real 3D version is a later upgrade, not part of the first build.
- Complete at rest: nothing is hidden waiting for a scroll trigger when JavaScript or motion is off.

## Inspiration, not imitation
The reference sites' craft (tiny palette plus one hot colour, huge tight type, scroll as story,
personality in details) is the lesson. Never copy another site's illustrations, fonts, photos,
copy or layout.
