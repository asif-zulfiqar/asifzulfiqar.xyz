import { sectionIds, site } from "@/content/site";

export default function HomePage() {
  return (
    // tabIndex -1 lets the skip link move focus here; the container itself needs no ring.
    <main id="top" tabIndex={-1} className="focus:outline-none">
      {/* Temporary until K02 builds the hero. */}
      <div className="px-gutter pt-32 pb-section">
        <h1 className="max-w-[11em] text-display">{site.title}</h1>
      </div>
      {/* Empty targets for the navigation; K03 to K08 fill them. */}
      {sectionIds.map((id) => (
        <section key={id} id={id} className="min-h-svh" />
      ))}
    </main>
  );
}
