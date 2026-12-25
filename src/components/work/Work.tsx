import {
  arnio,
  nimbu,
  nimbuScreens,
  trivia,
  triviaScreens,
  work,
} from "@/content/work";
import { ArnioScreens } from "./ArnioScreens";
import { LongPageScreens } from "./LongPageScreens";
import { ProductPanel } from "./ProductPanel";

/** Selected work: the intro and three product panels. */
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
        <LongPageScreens screens={triviaScreens} />
      </ProductPanel>
      <ProductPanel product={arnio}>
        <ArnioScreens />
      </ProductPanel>
      <ProductPanel product={nimbu}>
        <LongPageScreens screens={nimbuScreens} />
      </ProductPanel>
    </>
  );
}
