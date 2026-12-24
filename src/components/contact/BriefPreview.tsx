import { contact } from "@/content/contact";
import { composeBrief, type BriefValues } from "@/lib/brief";

/**
 * The email as it will arrive, written while the visitor types. Only with
 * JavaScript: without it nothing would update.
 */
export function BriefPreview({ values }: { values: BriefValues }) {
  const { subject, body } = composeBrief(values);
  return (
    <div
      role="group"
      aria-label={contact.previewLabel}
      data-testid="brief-preview"
      className="hidden rounded-[14px] bg-ground p-[18px] text-[0.96875rem] leading-[1.45] whitespace-pre-wrap [overflow-wrap:anywhere] scripted:block"
    >
      <strong className="mb-2 block border-b border-line pb-2">
        {subject}
      </strong>
      {body}
    </div>
  );
}
