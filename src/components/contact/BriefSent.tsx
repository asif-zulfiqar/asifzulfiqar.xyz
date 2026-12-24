import type { Ref } from "react";
import { contact } from "@/content/contact";
import { CARD } from "./styles";

/** Takes the place of the form once the email has gone. */
export function BriefSent({ ref }: { ref: Ref<HTMLParagraphElement> }) {
  return (
    <div className={CARD}>
      <p
        ref={ref}
        role="status"
        tabIndex={-1}
        className="text-lead focus-visible:outline-ink"
      >
        {contact.sent}
      </p>
    </div>
  );
}
