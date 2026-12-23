"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import { scrollToPosition } from "@/components/motion/sectionJump";
import { useNearScreen } from "@/components/motion/useNearScreen";
import { BrowserFrame } from "@/components/ui/BrowserFrame";
import { arnioScreens } from "@/content/work";
import { screenMiddle } from "@/lib/screenProgress";
import { usePinned } from "./usePinned";

const ArnioMotion = dynamic(
  () => import("./ArnioMotion").then((module) => module.ArnioMotion),
  { ssr: false },
);

const { frameLabel, groupLabel, note, list } = arnioScreens;

/**
 * Four screens in one frame. Pinned, the scroll chooses the screen and the
 * buttons scroll to it; otherwise the buttons swap it. All four lines of text
 * share one grid cell, so a change moves nothing. Without JavaScript they are
 * a plain list and the buttons are gone.
 */
export function ArnioScreens() {
  const framesRef = useRef<HTMLDivElement>(null);
  const textId = useId();
  const [current, setCurrent] = useState(0);
  const pinned = usePinned();
  const near = useNearScreen(framesRef);

  const choose = (index: number) => {
    const panel = framesRef.current?.closest("article");
    if (!pinned || !panel) {
      setCurrent(index);
      return;
    }
    const top = panel.getBoundingClientRect().top + window.scrollY;
    const length = panel.offsetHeight - window.innerHeight;
    scrollToPosition(top + length * screenMiddle(index, list.length));
  };

  return (
    <div
      ref={framesRef}
      className="pinned:mx-auto pinned:w-full pinned:max-w-[calc((100svh-265px)*160/106)]"
    >
      <BrowserFrame label={frameLabel} className="max-[640px]:aspect-[4/3]">
        <div className="absolute inset-0 bg-white" />
        {list.map(({ name, picture }, index) => (
          <Image
            key={name}
            {...picture}
            alt={picture.alt}
            sizes="(min-width: 901px) 57vw, (min-width: 641px) 92vw, 193vw"
            className={`absolute top-0 left-0 h-auto w-[210%] max-w-none motion-safe:transition-[opacity,transform,visibility] motion-safe:duration-500 min-[641px]:h-full min-[641px]:w-full min-[641px]:object-cover min-[641px]:object-left-top ${
              index === current
                ? ""
                : "invisible transform-[translateY(34px)_scale(1.03)] opacity-0"
            }`}
          />
        ))}
      </BrowserFrame>
      <div
        role="group"
        aria-label={groupLabel}
        className="mt-[18px] flex flex-wrap gap-2 max-[359px]:grid max-[359px]:grid-cols-2 noscript:hidden"
      >
        {list.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === current}
            aria-describedby={`${textId}-${index}`}
            onClick={() => choose(index)}
            className="min-h-11 cursor-pointer rounded-[10px] border border-white/45 px-4 text-small focus-visible:outline-white aria-pressed:bg-white aria-pressed:font-bold aria-pressed:text-arnio max-[640px]:px-3"
          >
            {name}
          </button>
        ))}
      </div>
      <ul role="list" className="mt-3 grid max-w-[36em] text-base">
        {list.map(({ name, text }, index) => (
          <li
            key={name}
            id={`${textId}-${index}`}
            className={`col-start-1 row-start-1 noscript:visible noscript:row-auto ${index === current ? "" : "invisible"}`}
          >
            <strong className="hidden noscript:inline">{name}: </strong>
            {text}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[0.8125rem]">{note}</p>
      {pinned && near && (
        <ArnioMotion
          framesRef={framesRef}
          count={list.length}
          onScreen={setCurrent}
        />
      )}
    </div>
  );
}
