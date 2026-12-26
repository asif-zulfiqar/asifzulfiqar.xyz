import Link from "next/link";
import { site } from "@/content/site";
import { MobileMenu } from "./MobileMenu";

/**
 * One item in the ink bar. 44 px tall (the reference has 40, CLAUDE.md needs
 * 44).
 * Below 360 px the padding and size tighten so the phone bar fits 320 px.
 */
const BAR_ITEM =
  "flex min-h-11 items-center whitespace-nowrap rounded-[10px] px-2.5 text-[0.875rem] no-underline focus-visible:outline-white min-[360px]:px-3.5 min-[360px]:text-small";
const BAR_LINK = `${BAR_ITEM} hover:bg-white/12`;
/** A flat key: 44 px with its walls, so its ring ends at the edge of the bar. */
const BAR_KEY =
  "keycap flex min-h-[37px] items-center keycap-hot px-2 text-[0.875rem] font-bold whitespace-nowrap no-underline [--key-base:6px] [--key-down:4px] [--key-hover:2px] [--key-radius:9px] [--key-side:4px] [--key-top:1px] focus-visible:outline-white min-[360px]:px-3 min-[360px]:text-small";

/**
 * Fixed ink bar, centred 14 px from the top. Wide screens show every link;
 * below 821 px the links move into MobileMenu. The name sits on the left and
 * the Menu button appears inside the right group, beside "Start a project",
 * so nothing moves when it hydrates.
 */
export function SiteHeader() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-3.5 z-50 flex justify-center px-3">
      <nav
        aria-label="Main"
        className="pointer-events-auto relative flex w-full items-center justify-between gap-1 rounded-[15px] bg-ink p-1.5 text-white min-[821px]:w-auto"
      >
        <Link href={site.homeHref} className={`${BAR_LINK} font-semibold`}>
          {site.name}
        </Link>
        <div className="flex items-center gap-1">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${BAR_LINK} hidden min-[821px]:flex`}
            >
              {item.label}
            </Link>
          ))}
          <MobileMenu
            label={site.menuLabel}
            links={site.nav}
            itemClassName={BAR_LINK}
          />
          <Link href={site.cta.href} className={BAR_KEY}>
            {site.cta.label}
          </Link>
        </div>
      </nav>
    </header>
  );
}
