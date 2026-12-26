import type { CSSProperties } from "react";
import { keyRows, type KeyTone } from "@/content/keys";
import type { StackGroup } from "@/content/stack";

const TONE: Readonly<Record<KeyTone, string>> = {
  light: "bg-key-light text-ink [--key-edge:var(--edge)]",
  mid: "bg-key-mid text-ink [--key-edge:var(--muted)]",
  dark: "bg-key-dark text-white [--key-edge:var(--edge-ink)]",
  hot: "bg-hot select-on-hot text-on-hot [--key-edge:var(--hot-edge)]",
};
const keys = keyRows.flat();

/**
 * The keys of a group as large still keycaps, for when the 3D keyboard cannot
 * start. The section shows them with `--static-keys`. They fill the space kept
 * for the keyboard, so nothing moves. The list beside them has the same words.
 */
export function StaticKeys({ group }: { group: StackGroup }) {
  return (
    <div
      aria-hidden="true"
      data-testid="static-keys"
      className="absolute inset-0 flex [visibility:var(--static-keys,hidden)] flex-wrap content-center gap-x-2.5 gap-y-4 [container-type:size]"
    >
      {group.tools.map(({ name }) => {
        const key = keys.find(({ label }) => label === name);
        if (key === undefined) return null;
        const style: CSSProperties & Record<"--units", number> = {
          "--units": key.width,
        };
        return (
          <span
            key={name}
            style={style}
            className={`h-[min(38cqh,24cqw,120px)] basis-[calc(var(--units)*21cqw)] rounded-[14px] px-[0.7em] py-[0.5em] text-[length:min(4.4cqw,1.5rem)] leading-tight font-semibold whitespace-nowrap shadow-[0_8px_0_var(--key-edge)] ${TONE[key.tone]}`}
          >
            {name}
          </span>
        );
      })}
    </div>
  );
}
