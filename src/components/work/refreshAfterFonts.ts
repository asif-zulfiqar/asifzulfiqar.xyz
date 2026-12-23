import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Text above a panel can change height when the font arrives, which moves the
 * panel. Measures once more then. Returns the undo.
 */
export function refreshAfterFonts(): () => void {
  let cancelled = false;
  if (document.fonts.status !== "loaded") {
    void document.fonts.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });
  }
  return () => {
    cancelled = true;
  };
}
