import { pressKeys } from "@/components/keyboard/keyboardControl";
import type { StackGroup } from "@/content/stack";

/**
 * One group: name, sentence and tools. Pointing at a tool presses its key.
 * Pinned on a phone, the space between lines follows the window height, so that
 * the keyboard keeps as much room as possible.
 */
export function StackGroupText({ group }: { group: StackGroup }) {
  return (
    <>
      <h3 className="text-title max-[821px]:low-stack:text-[1.875rem] min-[821px]:low-stack:text-[length:min(var(--text-title),10svh)]">
        {group.name}
      </h3>
      <p className="mt-[18px] mb-5 max-w-[27em] text-body leading-[1.35] text-muted-on-ink min-[821px]:text-[1.1875rem] min-[821px]:low-stack:my-2 min-[821px]:low-stack:text-body min-[821px]:low-stack:leading-[1.3] max-[821px]:pinned-stack:my-[clamp(5px,calc((100svh-560px)/14),10px)] max-[821px]:pinned-stack:text-small max-[821px]:pinned-stack:leading-[1.3]">
        {group.summary}
      </p>
      <ul role="list">
        {group.tools.map(({ name, text }) => (
          <li
            key={name}
            onPointerEnter={() => pressKeys([name])}
            className="grid grid-cols-[7.3em_1fr] gap-3 border-t border-line-on-dark py-2.5 text-small leading-[1.36] min-[821px]:grid-cols-[9.2em_1fr] min-[821px]:gap-4 min-[821px]:low-stack:py-[5px] max-[821px]:pinned-stack:grid-cols-[6.9em_1fr] max-[821px]:pinned-stack:gap-2 max-[821px]:pinned-stack:py-[clamp(2px,calc((100svh-590px)/14),6px)] max-[821px]:pinned-stack:text-[0.84375rem] max-[821px]:pinned-stack:leading-[1.25]"
          >
            <strong className="text-[1.0667em] font-bold whitespace-nowrap max-[821px]:pinned-stack:text-[1em]">
              {name}
            </strong>
            <span className="text-muted-on-ink">{text}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
