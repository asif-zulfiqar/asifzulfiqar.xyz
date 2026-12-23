import type { ReactNode } from "react";

type PhoneFrameProps = {
  /** Position and width. `--radius` and `--bezel` change for a small phone. */
  className: string;
  children: ReactNode;
};

/** A dark phone around a screenshot. The picture is cut to fit. */
export function PhoneFrame({ className, children }: PhoneFrameProps) {
  return (
    <div
      className={`absolute aspect-[390/800] rounded-(--radius) bg-device p-(--bezel) shadow-[0_30px_60px_var(--shadow-phone)] ${className}`}
    >
      <div className="h-full overflow-hidden rounded-[calc(var(--radius)-var(--bezel)+1px)]">
        {children}
      </div>
    </div>
  );
}
