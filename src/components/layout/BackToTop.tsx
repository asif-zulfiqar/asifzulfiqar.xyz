import { site } from "@/content/site";
import { WithFooter } from "./WithFooter";

/**
 * A key just above the footer, at the right gutter. It is there while the footer
 * is on the screen, and always without JavaScript. Hidden, it cannot take the
 * focus. The outer box fades and rises, so the key inside is free to press. It
 * stands on a light ground or on ink, so its focus ring has both colours.
 */
export function BackToTop() {
  return (
    <WithFooter className="absolute right-gutter bottom-full mb-[22px] rounded-[15px] outline-offset-6 outline-ink duration-250 has-focus-visible:outline-3 motion-safe:transition-[opacity,translate,visibility] scripted:data-[shown=false]:invisible scripted:data-[shown=false]:translate-y-6 scripted:data-[shown=false]:opacity-0">
      <a
        href={site.backToTop.href}
        aria-label={site.backToTop.label}
        className="keycap flex h-11 w-12 items-center justify-center bg-white text-ink focus-visible:outline-white"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-6"
        >
          <path d="M12 20V4M5 11l7-7 7 7" />
        </svg>
      </a>
    </WithFooter>
  );
}
