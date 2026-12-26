import type { Logo as LogoOutline } from "@/icons/logos";

type LogoProps = {
  outline: LogoOutline;
  /** Size and colour. The outline is drawn in `currentColor`. */
  className: string;
};

/** A real logo in one colour. Its name always stands beside it as text. */
export function Logo({ outline, className }: LogoProps) {
  return (
    <svg
      viewBox={outline.viewBox}
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path fill="currentColor" d={outline.path} />
    </svg>
  );
}
