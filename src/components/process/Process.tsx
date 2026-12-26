import { Sideways } from "@/components/sideways/Sideways";
import { process, processSteps } from "@/content/process";
import { Cable } from "./Cable";
import { StepArt } from "./StepArt";

/**
 * How a project runs, in four steps on one cable. All steps share two grid rows,
 * so the drawings are level whatever the text below them needs. The orange
 * ground covers the keyboard.
 */
export function Process() {
  return (
    <Sideways
      id={process.id}
      className="bg-hot select-on-hot text-on-hot [--side-gap:0px] [--side-panel:min(88vw,820px)] [--step-end:clamp(20px,5vw,80px)]"
      title={
        <h2 className="text-display pinned-side:pt-[min(9svh,80px)]">
          {process.heading}
        </h2>
      }
      as="ol"
      listClassName="isolate grid grid-flow-col grid-rows-[minmax(0,1fr)_auto]"
      names={processSteps.map(({ name }) => name)}
      label={process.rowLabel}
      currentKey="white"
    >
      {processSteps.map(({ name, art, text, result }, index) => (
        <li
          key={name}
          className="relative row-span-2 grid w-(--side-panel) snap-start grid-rows-subgrid pr-(--step-end)"
        >
          <div className="grid min-h-0 place-items-center low-side:grid-rows-[minmax(0,1fr)] low-side:py-2.5">
            <StepArt name={art} />
          </div>
          <div>
            <h3 className="text-[length:clamp(3.75rem,min(11.5vw,18svh),10.75rem)] leading-[1.08] tracking-large low-side:text-[length:clamp(2.75rem,min(11.5vw,14svh),4.5rem)]">
              {name}
            </h3>
            <p className="mt-2 max-w-[29em] text-[length:clamp(1rem,1.5vw,1.25rem)] leading-[1.35]">
              {text}
            </p>
            <p className="mt-2 max-w-[29em] text-[length:clamp(1rem,1.5vw,1.25rem)] leading-[1.35] font-bold">
              {process.resultLabel} {result}
            </p>
          </div>
          {/* Placed on the first row, behind the drawings. */}
          <div className="absolute inset-x-0 top-0 -z-1 row-[1/2] h-full">
            {index === 0 && <Cable piece="start" />}
            {index < processSteps.length - 1 && (
              <Cable piece={index % 2 === 0 ? "up" : "down"} />
            )}
          </div>
        </li>
      ))}
    </Sideways>
  );
}
