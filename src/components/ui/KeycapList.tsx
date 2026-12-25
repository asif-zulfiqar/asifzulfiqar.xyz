import { keyRows } from "@/content/keys";

const hotKeys = new Set(
  keyRows
    .flat()
    .filter((key) => key.tone === "hot")
    .map((key) => key.label),
);

type KeycapListProps = {
  /** Accessible name of the list. */
  label: string;
  /** Tool names. A key that is orange on the keyboard is orange here. */
  keys: readonly string[];
};

/**
 * Small keycaps that name tools. They do nothing, so they do not use the
 * `keycap` utility, which reacts to the pointer. A coloured panel can set
 * `--panel-edge` where the usual grey edge would not show.
 */
export function KeycapList({ label, keys }: KeycapListProps) {
  return (
    // Safari drops the list role from unstyled lists unless it is explicit.
    <ul role="list" aria-label={label} className="flex flex-wrap gap-[9px]">
      {keys.map((key) => (
        <li
          key={key}
          className={`rounded-[10px] px-3.5 pt-2 pb-[9px] text-small leading-tight font-semibold ${
            hotKeys.has(key)
              ? "bg-hot text-on-hot shadow-[0_4px_0_var(--hot-edge)]"
              : "bg-ground text-ink shadow-[0_4px_0_var(--panel-edge,var(--edge))]"
          }`}
        >
          {key}
        </li>
      ))}
    </ul>
  );
}
