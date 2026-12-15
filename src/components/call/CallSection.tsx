import { call } from "@/content/home";
import { cx } from "@/lib/cx";
import styles from "./call.module.css";
import { CallStepsLoader } from "./CallStepsLoader";

/**
 * Section 3: a sample call, shown as the three steps of a voice agent next
 * to an invented transcript. Complete as server HTML; CallSteps adds the
 * pinned scroll story on wide screens that allow motion.
 */
export function CallSection() {
  return (
    <section id="call" aria-labelledby="call-title" className={cx(styles.call)}>
      <div className={cx(styles.panel)}>
        <div>
          <h2 id="call-title" className={cx(styles.title, "font-display")}>
            {call.heading}
          </h2>
          <ol aria-label="Voice agent steps" className={cx(styles.steps)}>
            {call.steps.map((step, index) => (
              <li
                key={step.label}
                data-step={index}
                className={cx(styles.chip)}
              >
                {step.label}
              </li>
            ))}
          </ol>
          <p className={cx(styles.caption, "text-paper/75")}>{call.caption}</p>
        </div>
        <ol
          aria-label="Sample call transcript"
          className={cx(styles.transcript, "font-mono")}
        >
          {call.lines.map((line) => (
            <li
              key={line.text}
              data-step={line.step}
              className={cx(styles.line)}
            >
              <span className={cx(styles.speaker)}>
                {line.speaker}
                <span className="sr-only">:</span>
              </span>
              <span>{line.text}</span>
            </li>
          ))}
        </ol>
      </div>
      <CallStepsLoader enhancedClass={styles.enhanced ?? ""} />
    </section>
  );
}
