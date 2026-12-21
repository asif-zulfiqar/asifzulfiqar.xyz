import { Clock } from "./Clock";
import { ThemeToggle } from "./ThemeToggle";

/**
 * Shared pill look. Display is set per use, so `hidden` never fights `inline-flex`.
 * Below 360 px the padding tightens so the header fits a 320 px screen on one line.
 */
const PILL =
  "h-11 items-center whitespace-nowrap rounded-full border border-line text-[0.9375rem] font-medium no-underline backdrop-blur-[10px] motion-safe:transition-[color,background-color]";
/**
 * Backdrop for header text that is not a button (the mark and the clock). The
 * header floats over every section, including the inverted call band, so this
 * text needs its own ground: paper at 92% keeps muted and accent text at AA
 * even over ink (tested in contrast.test.ts, ADR-014).
 */
const BACKDROP =
  "rounded-full border border-line bg-paper/92 backdrop-blur-[10px]";
const PILL_QUIET = `${PILL} bg-paper/82 px-4 hover:bg-ink hover:text-paper min-[360px]:px-[18px]`;

/** Fixed pill nav. Wide screens (min-[821px], the prototype breakpoint) also show About and the clock, and centre the mark. */
export function SiteHeader() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-1.5 px-3 py-3.5 min-[360px]:gap-2 min-[360px]:px-4 sm:px-[clamp(16px,2vw,28px)]">
      <nav
        aria-label="Primary"
        className="pointer-events-auto flex items-center gap-2"
      >
        <a className={`inline-flex ${PILL_QUIET}`} href="#work">
          Work
        </a>
        <a
          className={`hidden min-[821px]:inline-flex ${PILL_QUIET}`}
          href="#about"
        >
          About
        </a>
      </nav>

      <a
        href="#top"
        aria-label="AZ, Asif Zulfiqar, home"
        className={`pointer-events-auto inline-flex h-11 items-center px-2.5 min-[360px]:px-3.5 ${BACKDROP} font-display text-[1.7rem] font-extrabold tracking-[0.01em] text-accent no-underline [font-stretch:75%] min-[821px]:absolute min-[821px]:left-1/2 min-[821px]:-translate-x-1/2`}
      >
        AZ
      </a>

      <div className="pointer-events-auto flex items-center gap-1.5 min-[360px]:gap-2">
        <Clock
          className={`hidden px-3.5 py-[5px] min-[821px]:block ${BACKDROP}`}
        />
        <ThemeToggle
          className={`inline-flex w-11 justify-center ${PILL} bg-paper/82 hover:bg-ink hover:text-paper`}
        />
        <a
          className={`group inline-flex gap-2 ${PILL} border-paper bg-ink pr-1.5 pl-3.5 text-paper hover:bg-accent hover:text-on-accent min-[360px]:gap-2.5 min-[360px]:pl-[18px]`}
          href="#contact"
        >
          Let&apos;s talk
          <span
            aria-hidden="true"
            className="grid size-[30px] place-items-center rounded-full bg-accent text-[0.95rem] text-on-accent motion-safe:transition-[color,background-color] group-hover:bg-paper group-hover:text-accent"
          >
            ↗
          </span>
        </a>
      </div>
    </header>
  );
}
