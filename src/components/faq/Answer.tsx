import Link from "next/link";
import type { FaqEntry } from "@/content/faq";

/** The short answer, and below it the detail and a link. Large only in the panel. */
export function Answer({ entry }: { entry: FaqEntry }) {
  const { label, href } = entry.link;
  // Links within the page stay plain: only other pages need the router.
  const Anchor = href.startsWith("/") ? Link : "a";
  return (
    <>
      <p className="text-lead font-medium text-balance scripted:text-[length:2rem] scripted:leading-none scripted:tracking-large scripted:min-[861px]:text-[length:clamp(34px,4.3vw,74px)]">
        {entry.answer}
      </p>
      <div>
        <p className="max-w-[32em] text-base leading-[1.45] text-muted min-[861px]:text-[1.125rem] scripted:text-muted-on-ink">
          {entry.detail}
        </p>
        <Anchor
          href={href}
          className="mt-2.5 inline-flex min-h-11 items-center font-semibold underline decoration-hot decoration-2 underline-offset-[5px]"
        >
          {label}
        </Anchor>
      </div>
    </>
  );
}
