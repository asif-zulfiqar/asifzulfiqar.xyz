import { Logo } from "@/components/ui/Logo";
import { site } from "@/content/site";
import { profileLogos } from "@/icons/logos";
import { BackToTop } from "./BackToTop";
import { LahoreTime } from "./LahoreTime";

/** 56 px high with its walls, like the clock. */
const KEY =
  "keycap flex min-h-11 items-center justify-center gap-2.5 px-3.5 text-base leading-tight font-semibold whitespace-nowrap no-underline focus-visible:outline-white max-[701px]:px-2";

type ProfileLabel = (typeof site.profiles)[number]["label"];

const LOGO_COLOUR: Readonly<Record<ProfileLabel, string>> = {
  Upwork: "text-upwork",
  LinkedIn: "text-linkedin",
  GitHub: "text-ink",
};

function Envelope() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-[21px] shrink-0"
    >
      <path d="M2.5 5h19v14h-19zM3 5.5l9 7.5 9-7.5" />
    </svg>
  );
}

/** One row: contact links as keys, and the time in Lahore. "Back to top" stands above it. */
export function SiteFooter() {
  return (
    <footer className="relative z-1 bg-night px-gutter py-[clamp(40px,5vw,72px)] text-white">
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6 max-[701px]:grid max-[701px]:justify-stretch">
        <ul
          role="list"
          className="flex flex-wrap gap-[9px] max-[701px]:grid max-[701px]:grid-cols-2"
        >
          <li className="grid">
            <a href={`mailto:${site.email}`} className={`${KEY} keycap-hot`}>
              <Envelope />
              {site.emailLabel}
            </a>
          </li>
          {site.profiles.map(({ label, href }) => {
            const outline = profileLogos[label];
            return (
              <li key={href} className="grid">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener"
                  className={`${KEY} bg-white text-ink`}
                >
                  {outline && (
                    <Logo
                      outline={outline}
                      className={`size-[21px] ${LOGO_COLOUR[label]}`}
                    />
                  )}
                  {label}
                  <span className="sr-only"> {site.newTabHint}</span>
                </a>
              </li>
            );
          })}
        </ul>
        <div className="ml-auto">
          <LahoreTime />
        </div>
      </div>
      <BackToTop />
    </footer>
  );
}
