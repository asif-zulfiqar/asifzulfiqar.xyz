import { arnio, trivia, work } from "@/content/work";
import { ArnioScreens } from "./ArnioScreens";
import { ProductPanel } from "./ProductPanel";
import { Sites } from "./Sites";
import { TriviaScreens } from "./TriviaScreens";

/** Selected work: the intro, two product panels and the business sites. */
export function Work() {
  return (
    <>
      <section
        id="work"
        className="relative z-1 bg-ink px-gutter pt-section pb-[clamp(40px,6vw,90px)] text-white"
      >
        <h2 className="max-w-[11em] text-display">{work.heading}</h2>
        <p className="mt-6 max-w-[31em] text-lead text-muted-on-ink">
          {work.lead}
        </p>
      </section>
      <ProductPanel product={trivia}>
        <TriviaScreens />
      </ProductPanel>
      <ProductPanel product={arnio}>
        <ArnioScreens />
      </ProductPanel>
      <Sites />
    </>
  );
}
