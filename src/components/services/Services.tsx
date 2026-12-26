import { Sideways } from "@/components/sideways/Sideways";
import { serviceList, services } from "@/content/services";
import { ServiceCard } from "./ServiceCard";

/** What a client can hire Asif for. The white ground covers the keyboard. */
export function Services() {
  return (
    <Sideways
      id="services"
      className="bg-white [--side-gap:clamp(14px,2vw,30px)] [--side-panel:min(86vw,1080px)]"
      title={
        <div className="grid h-full content-center gap-6">
          <h2 className="text-display pinned-side:text-[length:min(var(--text-display),15svh)]">
            {services.heading}
          </h2>
          <p className="max-w-[24em] text-lead">{services.lead}</p>
        </div>
      }
      as="ul"
      listClassName="flex gap-(--side-gap)"
      names={serviceList.map(({ shortName }) => shortName)}
      label={services.rowLabel}
      currentKey="hot"
    >
      {serviceList.map((service, index) => (
        <ServiceCard
          key={service.name}
          service={service}
          tone={index % 2 === 0 ? "light" : "dark"}
        />
      ))}
    </Sideways>
  );
}
