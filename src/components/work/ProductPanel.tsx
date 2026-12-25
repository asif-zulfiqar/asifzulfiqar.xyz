import Link from "next/link";
import type { ReactNode } from "react";
import { KeycapList } from "@/components/ui/KeycapList";
import { site } from "@/content/site";
import { work, type Product } from "@/content/work";

/**
 * The ground, and what goes with it: the colour of the text, the line and the
 * focus ring, and the hard edge under the grey and white keycaps.
 */
const GROUND = {
  trivia: "bg-trivia [--on-panel:var(--white)] [--panel-edge:var(--edge)]",
  arnio: "bg-arnio [--on-panel:var(--white)] [--panel-edge:var(--edge)]",
  nimbu: "bg-nimbu [--on-panel:var(--ink)] [--panel-edge:var(--nimbu-edge)]",
} as const;
const BUTTON =
  "keycap inline-flex min-h-[50px] items-center rounded-xl px-6 font-bold no-underline focus-visible:outline-(color:--on-panel)";

type ProductPanelProps = {
  product: Product;
  /** The device frames. */
  children: ReactNode;
};

/**
 * One product on its own colour: text left, frames right. While `pinned` it is
 * 260vh tall and its stage sticks to the window. The spacing then follows the
 * window height; text that still does not fit makes the stage taller, so
 * nothing is ever cut.
 */
export function ProductPanel({ product, children }: ProductPanelProps) {
  const { id, live, caseStudy } = product;
  const facts = [
    { label: work.neededLabel, text: product.needed },
    { label: work.builtLabel, text: product.built },
  ];
  return (
    <article
      id={id}
      aria-labelledby={`${id}-name`}
      // Pinned, a link lands where the stage starts to stick: this cancels scroll-padding-top.
      className={`relative z-1 text-(--on-panel) pinned:h-[260vh] pinned:-scroll-mt-[4.5rem] ${GROUND[product.ground]}`}
    >
      <div className="grid gap-x-[clamp(24px,4vw,70px)] gap-y-9 px-gutter pt-16 pb-[72px] min-[901px]:grid-cols-[minmax(0,0.62fr)_minmax(0,1fr)] min-[901px]:items-center pinned:sticky pinned:top-0 pinned:min-h-svh pinned:pt-[86px] pinned:pb-[clamp(16px,3.7svh,34px)]">
        <div>
          <h3
            id={`${id}-name`}
            className="text-title pinned:text-[length:min(var(--text-title),10svh)]"
          >
            {product.name}
          </h3>
          <p className="mt-[22px] mb-6 max-w-[24em] text-[clamp(1.1875rem,1.6vw,1.5rem)] leading-[1.3] tracking-[-0.01em] pinned:mt-[clamp(10px,2.4svh,22px)] pinned:mb-[clamp(12px,2.6svh,24px)] pinned:text-[length:clamp(1.0625rem,min(1.6vw,2.7svh),1.5rem)]">
            {product.summary}
          </p>
          <dl className="grid max-w-[31em] gap-3 border-t border-(--on-panel) pt-4 text-small pinned:gap-[clamp(6px,1.3svh,12px)] pinned:pt-[clamp(8px,1.7svh,16px)]">
            {facts.map(({ label, text }) => (
              <div key={label}>
                <dt className="font-bold">{label}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 pinned:mt-[clamp(12px,2.2svh,20px)]">
            <KeycapList label={work.toolsLabel} keys={product.tools} />
          </div>
          {(caseStudy ?? live) && (
            <div className="mt-6 flex flex-wrap gap-3 pinned:mt-[clamp(16px,2.6svh,24px)]">
              {caseStudy && (
                <Link
                  href={caseStudy}
                  className={`${BUTTON} bg-hot text-on-hot [--key-edge:var(--hot-edge)]`}
                >
                  {work.caseStudyLabel}
                </Link>
              )}
              {live && (
                <a
                  href={live.href}
                  target="_blank"
                  rel="noopener"
                  className={`${BUTTON} bg-white text-ink [--key-edge:var(--panel-edge)]`}
                >
                  {live.label}
                  <span className="sr-only"> {site.newTabHint}</span>
                </a>
              )}
            </div>
          )}
        </div>
        {children}
      </div>
    </article>
  );
}
