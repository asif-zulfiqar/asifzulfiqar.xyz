import Link from "next/link";
import { KeycapList } from "@/components/ui/KeycapList";
import { services, type Service } from "@/content/services";

/** One service: name and tools on the left, the rest on the right. */
export function ServiceRow({ service }: { service: Service }) {
  const { label, href } = service.link;
  // Links within the page stay plain: only other pages need the router.
  const Anchor = href.startsWith("/") ? Link : "a";
  return (
    <li className="grid gap-x-[clamp(24px,5vw,90px)] gap-y-6 border-t-2 border-ink pt-[clamp(22px,2.6vw,40px)] pb-[clamp(34px,4.6vw,72px)] min-[801px]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-[clamp(20px,2.2vw,34px)]">
        <h3 className="text-title">{service.name}</h3>
        <KeycapList label={services.keysLabel} keys={service.keys} />
      </div>
      <div className="grid content-start justify-items-start gap-[18px]">
        <p className="text-[1.25rem] leading-[1.34] tracking-[-0.01em]">
          {service.audience}
        </p>
        <p className="text-base text-muted">
          <strong className="block font-bold text-ink">
            {services.resultLabel}
          </strong>{" "}
          {service.result}
        </p>
        <Anchor
          href={href}
          className="inline-flex min-h-11 items-center font-bold underline decoration-hot decoration-2 underline-offset-[5px]"
        >
          {label}
        </Anchor>
      </div>
    </li>
  );
}
