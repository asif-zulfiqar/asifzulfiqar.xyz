import { siteList, sites } from "@/content/work";
import { SiteRow } from "./SiteRow";

/** Three business sites, picture and text swapping sides. */
export function Sites() {
  return (
    <section
      id={sites.id}
      className="relative z-1 bg-ground px-gutter py-section"
    >
      <h2 className="max-w-[11em] text-display">{sites.heading}</h2>
      <p className="mt-[22px] mb-[clamp(36px,5vw,80px)] max-w-[31em] text-lead">
        {sites.lead}
      </p>
      <div className="grid gap-[clamp(60px,9vw,150px)]">
        {siteList.map((entry, index) => (
          <SiteRow
            key={entry.name}
            entry={entry}
            pictureRight={index % 2 === 1}
          />
        ))}
      </div>
    </section>
  );
}
