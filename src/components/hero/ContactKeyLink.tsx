"use client";

import { pressKeys } from "@/components/keyboard/keyboardControl";
import { CONTACT_KEY } from "@/content/keys";
import { hero } from "@/content/hero";

/**
 * The keyboard way to the "Let's talk" key, which is drawn on a canvas that
 * cannot take focus. Out of sight until focused, like the skip link.
 */
export function ContactKeyLink() {
  return (
    <a
      href={hero.contactKeyHref}
      onClick={() => pressKeys([CONTACT_KEY])}
      className="keycap not-focus:sr-only keycap-hot font-bold no-underline focus-visible:outline-ink focus:absolute focus:bottom-full focus:left-0 focus:inline-flex focus:min-h-[50px] focus:items-center focus:px-[18px] max-[701px]:focus:mb-5 min-[701px]:focus:bottom-0 min-[701px]:focus:left-full min-[701px]:focus:whitespace-nowrap"
    >
      {CONTACT_KEY}
    </a>
  );
}
