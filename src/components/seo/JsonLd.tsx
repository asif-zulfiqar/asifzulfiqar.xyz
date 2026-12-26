import { toScriptText, type JsonLdGraph } from "@/lib/structuredData";

/** Structured data for search engines. Visitors see nothing of it. */
export function JsonLd({ data }: { data: JsonLdGraph }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: toScriptText(data) }}
    />
  );
}
