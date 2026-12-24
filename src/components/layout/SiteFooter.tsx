import { site } from "@/content/site";
import { LahoreTime } from "./LahoreTime";

const FOOTER_LINK =
  "inline-flex min-h-11 items-center underline underline-offset-[5px]";

/**
 * Ink footer: contact links and the time in Lahore, then the name sized to the content width in CSS.
 * Its font size is `100cqi / 5.24`: "Asif Zulfiqar" is 5.163em wide in
 * Inter Tight 600 with `tracking-large` (measured in Chromium), divided by
 * 0.985, the safety margin the reference uses.
 */
export function SiteFooter() {
  return (
    <footer className="relative z-1 bg-ink px-gutter pt-[clamp(40px,6vw,90px)] pb-10 text-white">
      <ul className="mb-[clamp(34px,6vw,90px)] flex flex-wrap gap-x-[30px] gap-y-1.5">
        <li>
          <a href={`mailto:${site.email}`} className={FOOTER_LINK}>
            {site.email}
          </a>
        </li>
        {site.profiles.map((profile) => (
          <li key={profile.href}>
            <a
              href={profile.href}
              target="_blank"
              rel="noopener"
              className={FOOTER_LINK}
            >
              {profile.label}
              <span className="sr-only"> {site.newTabHint}</span>
            </a>
          </li>
        ))}
        <li>
          <a href={site.backToTop.href} className={FOOTER_LINK}>
            {site.backToTop.label}
          </a>
        </li>
        <li id={site.localTime.id} className="flex min-h-11 items-center">
          <LahoreTime />
        </li>
      </ul>
      <div className="@container">
        <span
          aria-hidden="true"
          className="block text-[length:calc(100cqi/5.24)] leading-[0.86] font-semibold tracking-large whitespace-nowrap"
        >
          {site.name}
        </span>
      </div>
    </footer>
  );
}
