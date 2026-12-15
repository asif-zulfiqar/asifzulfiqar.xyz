import { hero } from "@/content/home";
import { AgentCanvasLoader } from "./agent/AgentCanvasLoader";
import { HeroHeadline } from "./HeroHeadline";
import { PauseButton } from "./PauseButton";
import styles from "./hero.module.css";

/**
 * First screen: headline, sub line and controls are server-rendered and
 * complete without JavaScript. The agent canvas loads after hydration and
 * writes the current phase to `data-phase` on this section.
 */
export function Hero() {
  return (
    <section
      className={styles.hero}
      aria-labelledby="hero-title"
      data-agent-host=""
    >
      <div className={styles.agent} aria-hidden="true">
        <AgentCanvasLoader />
      </div>

      <HeroHeadline />

      <div className="relative z-1 flex flex-wrap items-end justify-between gap-6">
        <p className="max-w-[34ch] text-[clamp(1.05rem,1.4vw,1.3rem)] leading-[1.4]">
          <strong className="font-semibold">{hero.sub.lead}</strong>{" "}
          {hero.sub.rest}
        </p>
        <div className="flex items-center gap-3.5 text-sm text-muted">
          <span className="hidden rounded-full bg-paper/82 px-3 py-1 backdrop-blur-[10px] [@media(hover:hover)]:inline">
            {hero.hint}
          </span>
          <PauseButton
            labels={hero.pause}
            className="inline-flex h-11 items-center rounded-full border border-line bg-paper/82 px-4 whitespace-nowrap backdrop-blur-[10px] motion-safe:transition-[color,background-color] enabled:hover:bg-ink enabled:hover:text-paper"
          />
        </div>
      </div>
    </section>
  );
}
