import { hero } from "@/content/hero";
import { ContactKeyLink } from "./ContactKeyLink";
import { RotatingWord } from "./RotatingWord";

/** Tighter below 360 px, so both keys stay on one row at 320 px. */
const KEY =
  "keycap inline-flex min-h-[50px] items-center rounded-xl px-3.5 font-bold whitespace-nowrap no-underline focus-visible:outline-ink min-[360px]:px-6";

/**
 * The first screen. It has no ground of its own, so the keyboard shows. The
 * h1 is one plain sentence; the large lines repeat it for the eye only.
 */
export function Hero() {
  return (
    <section
      data-keyboard="hero"
      className="relative z-1 flex h-svh min-h-[600px] flex-col px-gutter pt-(--hero-top) pb-[clamp(14px,calc(8.9svh-45px),30px)] max-[440px]:min-h-[max(600px,172vw)] [--hero-top:clamp(84px,12vh,120px)]"
    >
      <h1 className="sr-only">{hero.heading}</h1>
      <div
        aria-hidden="true"
        className="mb-[clamp(6px,1.4vh,16px)] flex items-end justify-between gap-[30px]"
      >
        <p className="text-[clamp(26px,2.7vw,42px)] leading-none tracking-[-0.02em]">
          {hero.lineAbove}
        </p>
        <p className="hidden max-w-[20em] text-right text-small leading-[1.35] text-muted min-[701px]:block">
          {hero.aside}
        </p>
      </div>
      <RotatingWord />
      <div className="mt-auto grid gap-4 min-[441px]:max-w-[330px] min-[701px]:mb-[clamp(0px,5vh,60px)] min-[701px]:gap-[26px]">
        <p className="text-base leading-[1.32] tracking-[-0.01em] min-[701px]:text-[1.25rem]">
          {hero.sentence}
        </p>
        <div className="relative flex flex-wrap gap-3">
          <a
            href={hero.primary.href}
            className={`${KEY} bg-hot text-on-hot [--key-edge:var(--hot-edge)]`}
          >
            {hero.primary.label}
          </a>
          <a href={hero.secondary.href} className={`${KEY} bg-white text-ink`}>
            {hero.secondary.label}
          </a>
          <ContactKeyLink />
        </div>
      </div>
    </section>
  );
}
