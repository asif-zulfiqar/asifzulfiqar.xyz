import { serviceList, services } from "@/content/services";
import { ServiceRow } from "./ServiceRow";

/** What a client can hire Asif for. The white ground covers the keyboard. */
export function Services() {
  return (
    <section
      id="services"
      className="relative z-1 bg-white px-gutter py-section"
    >
      <div className="mb-[clamp(30px,5vw,80px)] grid gap-6">
        <h2 className="text-display">{services.heading}</h2>
        <p className="max-w-[31em] text-lead">{services.lead}</p>
      </div>
      {/* Safari drops the list role from unstyled lists unless it is explicit. */}
      <ul role="list">
        {serviceList.map((service) => (
          <ServiceRow key={service.name} service={service} />
        ))}
      </ul>
    </section>
  );
}
