import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { sameDocumentHashTarget } from "@/lib/sameDocumentHash";
import { jumpToElement, registerScroller } from "./sectionJump";

/** GSAP's default lag smoothing, restored on teardown. */
const DEFAULT_LAG_THRESHOLD = 500;
const DEFAULT_LAG_ADJUSTED = 33;

/** Capture phase: runs before `next/link`, which skips its own navigation once `defaultPrevented` is set (ADR-019). */
const CAPTURE = { capture: true } as const;

/**
 * Scrolls same-page hash links (`#work` and `/#work` alike) with Lenis and
 * moves focus to the target, like a native jump. Modified and middle clicks,
 * new tabs and downloads are left to the browser.
 */
function handleAnchorClick(event: MouseEvent): void {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest("a[href]");
  if (!(link instanceof HTMLAnchorElement)) return;

  const id = sameDocumentHashTarget(
    {
      href: link.href,
      target: link.target,
      download: link.hasAttribute("download"),
      button: event.button,
      modified:
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey,
      defaultPrevented: event.defaultPrevented,
    },
    window.location.href,
  );
  const target = id === null ? null : document.getElementById(id);
  if (target === null) return;

  event.preventDefault();
  jumpToElement(target);
}

/**
 * Starts the single Lenis instance, driven by the GSAP ticker and synced with
 * ScrollTrigger (CLAUDE.md, Motion). Returns a function that undoes everything,
 * so it is safe under Strict Mode and React Activity (ADR-005).
 */
export function startSmoothScroll(): () => void {
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
  const stopScrollSync = lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const unregister = registerScroller({
    scrollTo: (target) => {
      // Lenis hears of a native scroll one event late. A link that is scrolled into
      // view and pressed at once would be measured from the old position.
      lenis.scrollTo(window.scrollY, { immediate: true });
      lenis.scrollTo(target);
    },
    place: (top) => {
      // Lenis measures the page late and would limit the target to the old height.
      lenis.resize();
      lenis.scrollTo(top, { immediate: true });
    },
    // Not `scrollTo`: that is limited to the height of the page before (ADR-031).
    settle: () => lenis.reset(),
  });
  document.addEventListener("click", handleAnchorClick, CAPTURE);

  return () => {
    document.removeEventListener("click", handleAnchorClick, CAPTURE);
    unregister();
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(DEFAULT_LAG_THRESHOLD, DEFAULT_LAG_ADJUSTED);
    stopScrollSync();
    lenis.destroy();
  };
}
