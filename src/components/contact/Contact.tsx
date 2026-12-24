import { contact } from "@/content/contact";
import { canSendEmail } from "@/lib/sendBrief";
import { ContactForm } from "./ContactForm";
import { StaticContactKey } from "./StaticContactKey";

/**
 * The end of the page: title and lead on the ground, then the stage, where the
 * "Let's talk" key sits close up beside the form (above it on small screens).
 * Links to `#contact` land on the title. Whether the server can send is read
 * from the environment when the page is built, so the page stays static.
 */
export function Contact() {
  const canSend = canSendEmail(process.env);
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="peer-data-[status=failed]:[--static-key:visible] [@media(scripting:none)]:[--static-key:visible]"
    >
      <div className="relative z-1 bg-ground px-gutter pt-section pb-[clamp(24px,3vw,44px)]">
        <h2 id="contact-heading" className="max-w-[11em] text-display">
          {contact.heading}
        </h2>
        <p className="mt-6 max-w-[31em] text-lead">{contact.lead}</p>
      </div>
      <div
        data-keyboard="contact"
        className="relative z-1 grid min-h-svh gap-[clamp(24px,4vw,70px)] px-gutter pt-5 pb-[90px] min-[821px]:grid-cols-2 min-[821px]:py-0"
      >
        <div
          data-contact-room
          className="relative h-[45svh] min-[821px]:sticky min-[821px]:top-0 min-[821px]:h-svh"
        >
          <StaticContactKey />
        </div>
        <ContactForm canSend={canSend} />
      </div>
    </section>
  );
}
