"use client";

import {
  useEffect,
  useState,
  type CSSProperties,
  type FocusEvent,
  type ReactNode,
} from "react";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import { useNearScreen } from "@/components/motion/useNearScreen";
import { SIDE_PINNED_QUERY } from "@/lib/sidewaysLayout";
import { useSideways } from "./useSideways";
import { useSwipe } from "./useSwipe";

/** Sizes are CSS only: one screen, plus what the track is wider than the window. */
const SECTION =
  "relative z-1 py-section [--side-title:min(86vw,760px)] pinned-side:-scroll-mt-[4.5rem] pinned-side:h-[max(100svh,calc(100svh+2*var(--spacing-gutter)+var(--side-title)+var(--side-count)*(var(--side-panel)+var(--side-gap))-100vw))] pinned-side:py-0";
/** No padding above and below: a container measures without it. The children have margins. */
const STAGE =
  "pinned-side:sticky pinned-side:top-0 pinned-side:[container:side-stage/size] pinned-side:flex pinned-side:h-svh pinned-side:touch-pan-y pinned-side:touch-pinch-zoom pinned-side:flex-col pinned-side:overflow-clip";
const TRACK =
  "pinned-side:mt-[84px] low-side:mt-[76px] pinned-side:flex pinned-side:min-h-0 pinned-side:w-max pinned-side:flex-1 pinned-side:gap-(--side-gap) pinned-side:px-gutter pinned-side:will-change-transform";
const TITLE =
  "mb-[clamp(30px,5vw,60px)] px-gutter pinned-side:mb-0 pinned-side:w-(--side-title) pinned-side:shrink-0 pinned-side:px-0";
/** Not pinned, this is the row that the visitor swipes. */
const ROW =
  "slim-scrollbar snap-x snap-mandatory scroll-px-gutter overflow-x-auto px-gutter pb-1 focus-visible:-outline-offset-3 pinned-side:overflow-visible pinned-side:p-0";
const KEY_CURRENT = {
  hot: "aria-pressed:keycap-hot",
  white:
    "aria-pressed:bg-white aria-pressed:text-ink aria-pressed:[--key-edge:var(--edge)]",
} as const;

type SidewaysProps = {
  id: string;
  /** The ground, and `--side-panel` and `--side-gap`: the width and the gap of the panels. */
  className: string;
  title: ReactNode;
  as: "ul" | "ol";
  listClassName: string;
  /** The panels: one `li` for each name. */
  children: ReactNode;
  names: readonly string[];
  /** Names the row and the group of keys. */
  label: string;
  currentKey: keyof typeof KEY_CURRENT;
};

/**
 * A heading and a row of panels. While `pinned-side`, the section sticks to the
 * window and scrolling down moves the row sideways, as a whole. Otherwise it is a
 * plain row that scrolls by itself.
 */
export function Sideways({
  id,
  className,
  title,
  as: List,
  listClassName,
  children,
  names,
  label,
  currentKey,
}: SidewaysProps) {
  const [track, setTrack] = useState<HTMLElement | null>(null);
  const pinned = useMediaQuery(SIDE_PINNED_QUERY);
  const near = useNearScreen(track);
  const [current, scrollToPanel] = useSideways(track, pinned);
  const swipe = useSwipe(
    pinned
      ? (step) => scrollToPanel(Math.min(current + step, names.length - 1))
      : null,
  );

  // The browser sees a clipped picture too late to load it before it slides in.
  useEffect(() => {
    if (!near || track === null) return;
    const load = () => {
      for (const picture of track.querySelectorAll("img"))
        picture.loading = "eager";
    };
    // Not before the first screen has everything it needs.
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load);
    return () => window.removeEventListener("load", load);
  }, [near, track]);

  const showFocused = ({ target, currentTarget }: FocusEvent<HTMLElement>) => {
    if (!pinned || !target.matches(":focus-visible")) return;
    // Also when it is in view: a glide that still runs could carry it out again.
    const panels = [...(currentTarget.firstElementChild?.children ?? [])];
    scrollToPanel(panels.findIndex((panel) => panel.contains(target)));
  };

  return (
    <section
      id={id}
      className={`${SECTION} ${className}`}
      style={{ "--side-count": names.length } as CSSProperties}
    >
      <div className={STAGE} {...swipe}>
        <div ref={setTrack} className={TRACK}>
          <div className={TITLE}>{title}</div>
          <div
            onFocus={showFocused}
            className={ROW}
            {...(!pinned && {
              role: "region",
              "aria-label": label,
              tabIndex: 0,
            })}
          >
            {/* Safari drops the list role from unstyled lists unless it is explicit. */}
            <List
              role="list"
              className={`w-max pinned-side:h-full ${listClassName}`}
            >
              {children}
            </List>
          </div>
        </div>
        <div
          role="group"
          aria-label={label}
          className="hidden justify-center gap-0.5 pt-3 min-[821px]:gap-1.5 pinned-side:mb-4 pinned-side:flex low-side:mb-2.5 low-side:pt-1.5"
        >
          {names.map((name, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={index === current}
              onClick={() => scrollToPanel(index)}
              className={`keycap keycap-small min-h-11 min-w-11 cursor-pointer keycap-dark px-2.5 text-[0.875rem] font-semibold focus-visible:outline-ink min-[821px]:px-4 min-[821px]:text-small ${KEY_CURRENT[currentKey]}`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
