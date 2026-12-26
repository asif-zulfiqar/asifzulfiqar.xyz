import Image from "next/image";
import Link from "next/link";
import { services, type Service } from "@/content/services";

/** Light grey and ink take turns. The ring around the key follows. */
const TONE = {
  light: "bg-card text-ink [--ring:var(--ink)]",
  dark: "bg-ink text-white [--ring:var(--white)]",
} as const;

type ServiceCardProps = { service: Service; tone: keyof typeof TONE };

/**
 * One service: the words left, its keys as a picture right. On a phone the
 * picture is on top and takes the height that the words leave.
 */
export function ServiceCard({ service, tone }: ServiceCardProps) {
  const { label, href } = service.link;
  // Links within the page stay plain: only other pages need the router.
  const Anchor = href.startsWith("/") ? Link : "a";
  return (
    <li
      className={`grid w-(--side-panel) shrink-0 snap-start gap-x-[clamp(12px,3vw,48px)] gap-y-2 rounded-[28px] p-[clamp(20px,3.4vw,54px)] max-[821px]:grid-rows-[minmax(0,1fr)_auto] min-[821px]:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] min-[821px]:items-center min-[821px]:pinned-side:py-[min(3.4vw,4svh)] max-[821px]:low-side:gap-y-1.5 max-[821px]:low-side:p-4 ${TONE[tone]}`}
    >
      <div>
        <h3 className="text-[length:clamp(2rem,min(4.4vw,9svh),4.125rem)] leading-[1.02] tracking-large">
          {service.name}
        </h3>
        <p className="mt-[clamp(10px,1.8svh,20px)] low-side:mt-1.5 text-[1.0625rem] leading-[1.3] min-[821px]:text-[length:clamp(1.0625rem,min(1.65vw,3svh),1.4375rem)]">
          {service.audience}
        </p>
        <p className="mt-[clamp(8px,1.8svh,20px)] low-side:mt-1.5 text-[0.96875rem] leading-[1.35] min-[821px]:text-body">
          <strong className="block font-bold">{services.resultLabel}</strong>{" "}
          {service.result}
        </p>
        <Anchor
          href={href}
          className="keycap keycap-hot mt-[clamp(12px,2.4svh,26px)] inline-flex min-h-[50px] low-side:mt-2 low-side:min-h-[46px] items-center px-6 font-bold no-underline focus-visible:outline-(color:--ring)"
        >
          {label}
        </Anchor>
      </div>
      <Image
        {...service.picture}
        alt={`${services.keysLabel} ${service.keys.join(", ")}`}
        fetchPriority="low"
        sizes="(min-width: 821px) min(40vw, 490px), calc(86vw - 40px)"
        className="h-auto w-full object-contain max-[821px]:order-first pinned-side:h-full pinned-side:min-h-0 min-[821px]:pinned-side:max-h-[56svh]"
      />
    </li>
  );
}
