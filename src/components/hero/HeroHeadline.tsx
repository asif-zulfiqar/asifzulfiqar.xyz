import { Fragment } from "react";
import { hero } from "@/content/home";
import { cx } from "@/lib/cx";
import styles from "./hero.module.css";

/**
 * The h1 and the phase pills. The h1 is real text in one piece: display lines
 * are spans, with spaces between them so it reads as one sentence. Phase words
 * carry `data-phase-word`; the hero's `data-phase` decides which one is lit.
 */
export function HeroHeadline() {
  return (
    <div className={styles.headlineBlock}>
      <h1 id="hero-title" className={cx("display", styles.headline)}>
        {hero.headline.map((line, index) => {
          const key = line.map((segment) => segment.text).join("");
          return (
            <Fragment key={key}>
              {index > 0 ? " " : null}
              <span className={styles.line}>
                <span className={styles.lineInner}>
                  {line.map((segment) =>
                    segment.kind === "phase" ? (
                      <span
                        key={segment.text}
                        className={styles.word}
                        data-phase-word={segment.phase}
                      >
                        {segment.text}
                      </span>
                    ) : (
                      <Fragment key={segment.text}>{segment.text}</Fragment>
                    ),
                  )}
                </span>
              </span>
            </Fragment>
          );
        })}
      </h1>
      {hero.pills.map((pill) => (
        <span
          key={pill.phase}
          aria-hidden="true"
          data-phase-pill={pill.phase}
          className={cx(styles.pill, styles[pill.phase])}
        >
          {pill.label}
        </span>
      ))}
    </div>
  );
}
