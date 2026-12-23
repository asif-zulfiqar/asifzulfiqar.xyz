"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { pressKeys } from "@/components/keyboard/keyboardControl";
import { useMotionAllowed } from "@/components/motion/useMotionAllowed";
import { hero, heroWordAt } from "@/content/hero";

const WORD_MS = 3_000;
const OUT = { duration: 320, easing: "cubic-bezier(.6,0,.9,.4)" } as const;
const IN = { duration: 650, easing: "cubic-bezier(.16,1,.3,1)" } as const;

/**
 * The large word, changing every three seconds, and its Pause button. It uses
 * the Web Animations API because GSAP is not in the initial JS (ADR-021).
 * The size is `100cqi / 5.05`: "voice agents", the longest word, is 4.999em
 * wide in Inter Tight 600 with -0.06em tracking (measured in Chromium).
 */
export function RotatingWord() {
  const motionAllowed = useMotionAllowed();
  const [paused, setPaused] = useState(false);
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const wordRef = useRef<HTMLSpanElement>(null);
  const running = motionAllowed && !paused;

  useEffect(() => {
    const word = wordRef.current;
    const section = word?.closest("section");
    if (!running || !word || !section) return;
    let timer = 0;
    let inView = false;
    let animation: Animation | null = null;

    const slideIn = () => {
      countRef.current += 1;
      // The new word must be in the page before it starts to slide in.
      flushSync(() => setCount(countRef.current));
      animation?.cancel();
      animation = word.animate(
        [{ transform: "translateY(110%)" }, { transform: "none" }],
        IN,
      );
      pressKeys(heroWordAt(countRef.current).keys);
    };
    const change = () => {
      animation?.cancel();
      animation = word.animate(
        [{ transform: "none" }, { transform: "translateY(-110%)" }],
        { ...OUT, fill: "forwards" },
      );
      animation.onfinish = slideIn;
    };
    const sync = () => {
      window.clearInterval(timer);
      if (inView && !document.hidden) {
        timer = window.setInterval(change, WORD_MS);
      }
    };

    const observer = new IntersectionObserver((entries) => {
      inView = entries.at(-1)?.isIntersecting ?? false;
      sync();
    });
    observer.observe(section);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.clearInterval(timer);
      animation?.cancel();
    };
  }, [running]);

  const { pause, play, what } = hero.rotation;
  return (
    <>
      <div aria-hidden="true" className="@container">
        <div className="-mt-[0.085em] -ml-[0.05em] overflow-y-clip pb-[0.08em] text-[length:min(calc(100cqi/5.05),33svh)] leading-[1.02] font-semibold tracking-[-0.06em] whitespace-nowrap [overflow-clip-margin:0.05em]">
          <span ref={wordRef} className="block">
            {heroWordAt(motionAllowed ? count : 0).text}
          </span>
        </div>
      </div>
      {motionAllowed && (
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          className="absolute top-[calc(var(--hero-top)-9px)] right-[calc(var(--spacing-gutter)-12px)] flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-[10px] bg-ground px-3 text-small text-muted underline underline-offset-[5px] hover:text-ink focus-visible:outline-ink min-[701px]:top-auto min-[701px]:bottom-[30px]"
        >
          {paused ? play : pause}
          <span className="sr-only"> {what}</span>
        </button>
      )}
    </>
  );
}
