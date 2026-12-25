"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { useMotionAllowed } from "@/components/motion/useMotionAllowed";
import { useNearScreen } from "@/components/motion/useNearScreen";
import { BrowserFrame } from "@/components/ui/BrowserFrame";
import { PhoneFrame } from "@/components/ui/PhoneFrame";
import type { LongPages } from "@/content/work";
import { usePinned } from "./usePinned";

const LongPageMotion = dynamic(
  () => import("./LongPageMotion").then((module) => module.LongPageMotion),
  { ssr: false },
);

type LongPageScreensProps = {
  screens: LongPages;
};

/**
 * A long page in a browser and on a phone. Without motion both show the top of
 * the page. With it, scrolling moves the long pages inside their frames.
 */
export function LongPageScreens({ screens }: LongPageScreensProps) {
  const [frames, setFrames] = useState<HTMLDivElement | null>(null);
  const motionAllowed = useMotionAllowed();
  const near = useNearScreen(frames);
  const pinned = usePinned();
  const { frameLabel, page, phone } = screens;
  return (
    <div
      ref={setFrames}
      className="relative max-[900px]:mb-[34px] pinned:mx-auto pinned:grid pinned:h-[calc(100svh-120px)] pinned:w-full pinned:max-w-[calc((100svh-120px)*160/106)] pinned:items-center"
    >
      <BrowserFrame label={frameLabel}>
        <Image
          data-long-page
          {...page}
          alt={page.alt}
          sizes="(min-width: 901px) 57vw, 92vw"
          className="h-auto w-full"
        />
      </BrowserFrame>
      <PhoneFrame className="-right-1 -bottom-[34px] w-[clamp(104px,25%,215px)] [--bezel:7px] [--radius:26px] min-[901px]:-right-2.5 min-[901px]:bottom-[-4%] pinned:bottom-[4%]">
        <Image
          data-long-page
          {...phone}
          alt={phone.alt}
          sizes="(min-width: 901px) 215px, (min-width: 420px) 24vw, 104px"
          className="h-auto w-full"
        />
      </PhoneFrame>
      {motionAllowed && near && (
        <LongPageMotion frames={frames} pinned={pinned} />
      )}
    </div>
  );
}
