import Image from "next/image";
import { PhoneFrame } from "@/components/ui/PhoneFrame";
import { site } from "@/content/site";
import { sites, type BusinessSite } from "@/content/work";

const GROUND = { ufm: "bg-ufm", fence: "bg-fence", wappr: "bg-wappr" } as const;

type SiteRowProps = {
  entry: BusinessSite;
  /** Puts the picture on the right on wide screens. */
  pictureRight: boolean;
};

/** One site. The picture runs off the bottom edge of its coloured frame. */
export function SiteRow({ entry, pictureRight }: SiteRowProps) {
  const { name, picture, phone } = entry;
  return (
    <article
      className={`grid items-end gap-[clamp(22px,4vw,64px)] ${
        pictureRight
          ? "min-[801px]:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]"
          : "min-[801px]:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]"
      }`}
    >
      <div
        className={`relative overflow-hidden rounded-[20px] px-[clamp(18px,5vw,74px)] pt-[clamp(18px,5vw,74px)] ${GROUND[entry.ground]} ${pictureRight ? "min-[801px]:order-2" : ""}`}
      >
        <Image
          {...picture}
          alt={picture.alt}
          sizes="(min-width: 801px) 50vw, 85vw"
          className="h-auto w-full rounded-t-[10px] shadow-[0_20px_50px_var(--shadow-frame)]"
        />
        {phone && (
          <PhoneFrame className="right-[5%] bottom-[-6%] w-[23%] [--bezel:5px] [--radius:18px]">
            <Image
              {...phone}
              alt={phone.alt}
              sizes="23vw"
              className="h-auto w-full"
            />
          </PhoneFrame>
        )}
      </div>
      <div>
        <h3 className="mb-[18px] text-heading">{name}</h3>
        <p className="max-w-[26em]">{entry.text}</p>
        <p className="mt-3 max-w-[26em] text-small text-muted">{entry.tools}</p>
        <a
          href={entry.href}
          target="_blank"
          rel="noopener"
          className="mt-2 inline-flex min-h-11 items-center font-bold underline decoration-hot decoration-2 underline-offset-[5px]"
        >
          {sites.linkLabel}
          <span className="sr-only">{` ${name} ${site.newTabHint}`}</span>
        </a>
      </div>
    </article>
  );
}
