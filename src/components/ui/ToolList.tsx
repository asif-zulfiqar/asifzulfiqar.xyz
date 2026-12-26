import { toolLogos } from "@/icons/logos";
import { Logo } from "./Logo";

type ToolListProps = {
  /** Accessible name of the list. */
  label: string;
  tools: readonly string[];
};

/**
 * The tools of a project: small logos with their names, in the colour of the
 * text around them. They are not buttons and do not look like keys. A tool
 * without a logo in the set shows its name only.
 */
export function ToolList({ label, tools }: ToolListProps) {
  return (
    // Safari drops the list role from unstyled lists unless it is explicit.
    <ul
      role="list"
      aria-label={label}
      className="flex flex-wrap gap-x-6 gap-y-3"
    >
      {tools.map((tool) => {
        const outline = toolLogos[tool];
        return (
          <li
            key={tool}
            className="flex items-center gap-2 text-base leading-tight font-semibold"
          >
            {outline && <Logo outline={outline} className="size-5" />}
            {tool}
          </li>
        );
      })}
    </ul>
  );
}
