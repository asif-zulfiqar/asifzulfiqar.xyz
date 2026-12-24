import { process, processSteps } from "@/content/process";

/** How a project runs, in four steps. The orange ground covers the keyboard. */
export function Process() {
  return (
    <section
      id={process.id}
      className="relative z-1 bg-hot px-gutter py-section text-on-hot"
    >
      <h2 className="text-display">{process.heading}</h2>
      {/* Safari drops the list role from unstyled lists unless it is explicit. */}
      <ol
        role="list"
        className="mt-[clamp(40px,6vw,100px)] grid gap-[clamp(20px,3vw,48px)] min-[521px]:grid-cols-2 min-[901px]:grid-cols-4"
      >
        {processSteps.map(({ name, text, result }) => (
          <li key={name} className="border-t-3 border-on-hot pt-[18px]">
            <h3 className="mb-4 text-heading">{name}</h3>
            <p>{text}</p>
            <p className="mt-3 font-bold">
              {process.resultLabel} {result}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
