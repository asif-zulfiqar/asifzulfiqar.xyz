import Image from "next/image";
import { PhoneFrame } from "@/components/ui/PhoneFrame";
import type { CasePicture } from "@/content/caseStudies";

type Place = CasePicture["place"];

/** Columns out of twelve. Up to 800 px every picture has its own row. */
const COLUMNS: Readonly<Record<Place, string>> = {
  wide: "col-span-full min-[801px]:col-[1/10]",
  phone: "col-[3/11] min-[801px]:col-[10/13]",
  left: "col-span-full min-[801px]:col-[1/8]",
  right: "col-span-full min-[801px]:col-[8/13]",
  middle: "col-span-full min-[801px]:col-[3/11]",
};
const SIZES: Readonly<Record<Place, string>> = {
  wide: "(min-width: 801px) 69vw, 92vw",
  phone: "(min-width: 801px) 22vw, 60vw",
  left: "(min-width: 801px) 53vw, 92vw",
  right: "(min-width: 801px) 37vw, 92vw",
  middle: "(min-width: 801px) 61vw, 92vw",
};

/** Pictures of the product on its own colour. */
export function CaseGallery({
  pictures,
}: {
  pictures: readonly CasePicture[];
}) {
  return (
    <section className="grid grid-cols-12 items-center gap-[clamp(14px,2vw,30px)] bg-(--project) px-gutter py-[clamp(24px,5vw,80px)] text-white">
      {pictures.map(({ picture, caption, place }) => (
        <figure key={picture.src} className={COLUMNS[place]}>
          {place === "phone" ? (
            <div className="relative aspect-[390/800]">
              <PhoneFrame className="inset-0 [--bezel:7px] [--radius:26px]">
                <Image
                  {...picture}
                  alt={picture.alt}
                  sizes={SIZES[place]}
                  className="h-full w-full object-cover object-top"
                />
              </PhoneFrame>
            </div>
          ) : (
            <Image
              {...picture}
              alt={picture.alt}
              sizes={SIZES[place]}
              className="h-auto w-full rounded-xl shadow-[0_24px_50px_var(--shadow-frame)]"
            />
          )}
          {caption !== undefined && (
            <figcaption className="mt-3 text-small">{caption}</figcaption>
          )}
        </figure>
      ))}
    </section>
  );
}
