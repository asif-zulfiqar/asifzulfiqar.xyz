import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/** GSAP's default lag smoothing, restored on teardown. */
const DEFAULT_LAG_THRESHOLD = 500;
const DEFAULT_LAG_ADJUSTED = 33;

function isPlainPrimaryClick(event: MouseEvent): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

/** Scrolls same-page `#hash` links with Lenis and moves focus to the target, like a native jump. */
function handleAnchorClick(lenis: Lenis, event: MouseEvent): void {
  if (!isPlainPrimaryClick(event) || !(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
  if (link === null || link.hash.length < 2) return;

  const target = document.getElementById(
    decodeURIComponent(link.hash.slice(1)),
  );
  if (target === null) return;

  event.preventDefault();
  lenis.scrollTo(target);
  if (window.location.hash !== link.hash)
    window.history.pushState(null, "", link.hash);
  if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
  }
  target.focus({ preventScroll: true });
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

  const onClick = (event: MouseEvent) => handleAnchorClick(lenis, event);
  document.addEventListener("click", onClick);

  return () => {
    document.removeEventListener("click", onClick);
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(DEFAULT_LAG_THRESHOLD, DEFAULT_LAG_ADJUSTED);
    stopScrollSync();
    lenis.destroy();
  };
}
