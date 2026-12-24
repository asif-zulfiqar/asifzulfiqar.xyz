import { faq, faqEntries } from "@/content/faq";
import { Answer } from "./Answer";
import { FaqList } from "./FaqList";

/** What clients ask first. Only the open state runs in the browser. */
export function Faq() {
  return (
    <section id="faq" className="relative z-1 bg-white px-gutter py-section">
      <div className="mb-[clamp(34px,5vw,76px)] grid items-end gap-x-[60px] gap-y-6 min-[861px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <h2 className="text-display">{faq.heading}</h2>
        <p className="max-w-[31em] text-lead">
          {faq.lead}
          <span className="hidden scripted:inline"> {faq.leadAction}</span>
        </p>
      </div>
      <FaqList
        items={faqEntries.map((entry) => ({
          question: entry.question,
          answer: <Answer entry={entry} />,
        }))}
      />
    </section>
  );
}
