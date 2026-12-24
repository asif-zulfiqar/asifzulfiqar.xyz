"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import {
  listenForStackKeys,
  showGroup,
} from "@/components/keyboard/keyboardControl";
import { stack, stackGroups } from "@/content/stack";
import { StackGroupText } from "./StackGroupText";
import { StaticKeys } from "./StaticKeys";
import { useStackGroup } from "./useStackGroup";

/**
 * What each row of the keyboard does for the client. While `pinned-stack`, the
 * scroll chooses one group and the keyboard lights its row; the ground is night
 * until the live canvas draws the same colour behind it. Otherwise all four
 * groups are a plain list on night.
 */
export function Stack() {
  const [section, setSection] = useState<HTMLElement | null>(null);
  const [current, scrollToGroup] = useStackGroup(section, stackGroups.length);
  const currentGroup = stackGroups[current];

  // Before paint, so that text, buttons and keyboard change together.
  useLayoutEffect(() => showGroup(current), [current]);
  useEffect(
    () =>
      listenForStackKeys((label) => {
        const index = stackGroups.findIndex(({ tools }) =>
          tools.some(({ name }) => name === label),
        );
        if (index >= 0) scrollToGroup(index);
      }),
    [scrollToGroup],
  );

  return (
    <section
      ref={setSection}
      id="stack"
      data-keyboard="stack"
      // Pinned, a link lands where the stage starts to stick: this cancels scroll-padding-top.
      className="relative z-1 bg-night text-white peer-data-[status=failed]:[--static-keys:visible] pinned-stack:h-[420vh] pinned-stack:-scroll-mt-[4.5rem] pinned-stack:peer-data-[status=live]:bg-transparent"
    >
      <div className="px-gutter py-section pinned-stack:sticky pinned-stack:top-0 pinned-stack:flex pinned-stack:h-svh pinned-stack:flex-col pinned-stack:pt-[78px] pinned-stack:pb-5 min-[821px]:pinned-stack:pt-[90px] min-[821px]:pinned-stack:pb-[34px]">
        <h2 className="text-body font-normal min-[821px]:text-lead">
          {stack.heading}
        </h2>
        <div
          data-keyboard-room
          className="relative hidden min-h-0 flex-1 pinned-stack:mt-1.5 pinned-stack:mb-2.5 pinned-stack:block min-[821px]:pinned-stack:mb-3 min-[821px]:pinned-stack:w-[calc(100%-min(44vw,600px)-20px)]"
        >
          {currentGroup && <StaticKeys group={currentGroup} />}
        </div>
        <div className="mt-[clamp(36px,5vw,80px)] grid gap-x-[clamp(24px,5vw,90px)] gap-y-14 min-[901px]:grid-cols-2 pinned-stack:mt-0 pinned-stack:grid-cols-1 max-[821px]:pinned-stack:items-end min-[821px]:pinned-stack:absolute min-[821px]:pinned-stack:inset-y-0 min-[821px]:pinned-stack:right-gutter min-[821px]:pinned-stack:w-[min(44%,600px)] min-[821px]:pinned-stack:items-center">
          {stackGroups.map((group, index) => (
            <div
              key={group.name}
              className={`pinned-stack:col-start-1 pinned-stack:row-start-1 ${index === current ? "" : "pinned-stack:invisible"}`}
            >
              <StackGroupText group={group} />
            </div>
          ))}
        </div>
        <div
          role="group"
          aria-label={stack.buttonsLabel}
          className="hidden gap-1.5 max-[821px]:mt-3 min-[821px]:gap-2.5 min-[821px]:self-start pinned-stack:flex"
        >
          {stackGroups.map(({ name }, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={index === current}
              onClick={() => scrollToGroup(index)}
              className="keycap min-h-11 cursor-pointer rounded-[11px] bg-key-dark px-1 text-[0.875rem] font-semibold [--key-edge:var(--edge-ink)] focus-visible:outline-white aria-pressed:bg-hot aria-pressed:text-on-hot max-[821px]:flex-1 min-[821px]:min-h-[46px] min-[821px]:px-3 min-[821px]:text-base min-[1024px]:px-[18px]"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
