import type { ReactNode } from "react";

type BrowserFrameProps = {
  /** Small text in the title bar. Decoration: the picture has the alt text. */
  label: string;
  /** Proportions, when they differ from a desktop browser. */
  className?: string;
  children: ReactNode;
};

/** A dark browser window around a screenshot. The picture is cut to fit. */
export function BrowserFrame({
  label,
  className = "",
  children,
}: BrowserFrameProps) {
  return (
    <div
      className={`relative aspect-[160/106] rounded-[14px] bg-device px-[7px] pt-[30px] pb-[7px] shadow-[0_50px_90px_var(--shadow-frame)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[5px] text-center text-[0.8125rem] leading-5 text-white/65"
      >
        <span className="absolute top-1.5 left-3.5 flex gap-1.5">
          <i className="size-[9px] rounded-full bg-white/30" />
          <i className="size-[9px] rounded-full bg-white/30" />
          <i className="size-[9px] rounded-full bg-white/30" />
        </span>
        {label}
      </div>
      <div className="relative h-full overflow-hidden rounded-lg">
        {children}
      </div>
    </div>
  );
}
