import Image from "next/image";
import { about, learningPath, portrait, projectCounts } from "@/content/about";
import { LahoreClock } from "./LahoreClock";

/** Who does the work. Only the clock runs in the browser. */
export function About() {
  return (
    <section id="about" className="relative z-1 bg-ground px-gutter py-section">
      <h2 className="text-display">{about.heading}</h2>
      <div className="mt-[clamp(36px,5vw,80px)] grid items-start gap-[clamp(28px,6vw,110px)] min-[801px]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <Image
          {...portrait}
          alt={portrait.alt}
          sizes="(min-width: 1454px) 500px, (min-width: 801px) 35vw, (min-width: 544px) 500px, 92vw"
          className="h-auto w-full max-w-[500px]"
        />
        <div>
          <p className="max-w-[31em] text-lead">{about.lead}</p>
          <p className="mt-[22px] max-w-[36em]">{about.text}</p>
          <ul
            role="list"
            className="my-[clamp(30px,4vw,60px)] flex flex-wrap gap-[clamp(24px,4vw,70px)]"
          >
            {projectCounts.map(({ count, label }) => (
              <li key={label}>
                <strong className="block text-[length:clamp(76px,10vw,168px)] leading-[0.86] font-semibold tracking-large">
                  {count}
                </strong>{" "}
                <span className="mt-3.5 block text-base">{label}</span>
              </li>
            ))}
          </ul>
          <ol role="list">
            {learningPath.map(({ name, text }) => (
              <li
                key={name}
                className="grid gap-x-5 gap-y-0.5 border-t border-line py-3.5 min-[801px]:grid-cols-[minmax(0,11em)_1fr]"
              >
                <strong className="text-[1.1875rem] font-bold tracking-[-0.01em]">
                  {name}
                </strong>{" "}
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="mt-[clamp(40px,6vw,90px)] grid items-center gap-x-[clamp(24px,5vw,80px)] gap-y-4 rounded-[22px] bg-ink p-[clamp(22px,3vw,44px)] text-white min-[801px]:grid-cols-[auto_1fr]">
        <LahoreClock />
      </div>
    </section>
  );
}
