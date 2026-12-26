import { contact, email } from "@/content/contact";
import { composeBrief, oneLine, type BriefValues } from "@/lib/brief";

/**
 * The email as it will arrive, on a dark display, written while the visitor
 * types. Only with JavaScript: without it nothing would update.
 */
export function BriefPreview({ values }: { values: BriefValues }) {
  const { subject, body } = composeBrief(values);
  const unnamed = oneLine(values.name) === "";
  return (
    <div
      role="group"
      aria-label={contact.previewLabel}
      data-testid="brief-preview"
      className="lit-display hidden wrap-anywhere whitespace-pre-wrap scripted:block"
    >
      <strong className="mb-3 block border-b border-line-on-dark pb-2.5 font-semibold">
        {subject}
      </strong>
      {/* The name is the last line of the email. */}
      {unnamed ? body.slice(0, -email.namePlaceholder.length) : body}
      {unnamed && (
        <span className="text-muted-on-ink">{email.namePlaceholder}</span>
      )}
      {/* The text cursor. A new key starts its blinking again. */}
      <span
        key={subject + body}
        aria-hidden="true"
        className="motion-safe:animate-cursor"
      />
    </div>
  );
}
