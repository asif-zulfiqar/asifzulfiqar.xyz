import type { Ref } from "react";
import { contact } from "@/content/contact";
import { CARD } from "./styles";

/** Takes the place of the form once the email has gone. */
export function BriefSent({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div className={CARD}>
      <div
        ref={ref}
        role="status"
        tabIndex={-1}
        className="py-10 focus-visible:outline-ink"
      >
        <p className="text-heading font-semibold">{contact.sent.title}</p>
        <p className="mt-[18px]">{contact.sent.text}</p>
      </div>
    </div>
  );
}
