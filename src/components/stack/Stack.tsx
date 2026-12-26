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
 * until the live canvas draws the same colour behind it, so contrast checkers
 * see it too. Otherwise all four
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
      className="relative z-1 bg-night text-white peer-data-[status=failed]:[--static-keys:visible] pinned-stack:h-[calc(100svh+4*clamp(240px,36svh,340px))] pinned-stack:-scroll-mt-[4.5rem] pinned-stack:peer-[[data-status=live][data-stage=stack]]:bg-transparent"
    >
      <div className="px-gutter py-section pinned-stack:sticky pinned-stack:top-0 pinned-stack:[container:stack-stage/size] pinned-stack:flex pinned-stack:h-svh pinned-stack:flex-col pinned-stack:py-0">
        <h2 className="pinned-stack:mt-[78px] min-[821px]:pinned-stack:mt-[90px] max-[821px]:low-stack:mt-[76px] text-body font-normal min-[821px]:text-lead max-[821px]:low-stack:leading-tight">
          {stack.heading}
        </h2>
        <div
          data-keyboard-room
          className="relative hidden min-h-0 flex-1 pinned-stack:mt-1.5 pinned-stack:mb-2.5 pinned-stack:block min-[821px]:pinned-stack:mb-3 max-[821px]:low-stack:mt-1 max-[821px]:low-stack:mb-1.5 min-[821px]:pinned-stack:w-[calc(100%-min(44vw,600px)-20px)]"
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
          className="hidden gap-0.5 max-[821px]:mt-3 max-[821px]:low-stack:mt-2 min-[1024px]:gap-1.5 min-[821px]:self-start pinned-stack:mb-5 pinned-stack:flex min-[821px]:pinned-stack:mb-[34px] max-[821px]:low-stack:mb-3"
        >
          {stackGroups.map(({ name }, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={index === current}
              onClick={() => scrollToGroup(index)}
              className="keycap keycap-small min-h-11 cursor-pointer keycap-dark px-1 text-[0.875rem] font-semibold focus-visible:outline-white aria-pressed:keycap-hot max-[821px]:flex-1 min-[821px]:min-h-[46px] min-[821px]:px-3 min-[821px]:text-base min-[1024px]:px-[18px]"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
