/** Scrolls to an element, or to a distance from the top of the page. */
type Scroller = (target: HTMLElement | number) => void;

let smoothScroller: Scroller | null = null;

/** Lets the Lenis instance do the scrolling while it runs. Returns the undo. */
export function registerScroller(scroller: Scroller): () => void {
  smoothScroller = scroller;
  return () => {
    if (smoothScroller === scroller) smoothScroller = null;
  };
}

/**
 * Scrolls to an element, sets the hash and moves focus, like a native anchor
 * jump. Without Lenis the browser scrolls (instantly under reduced motion).
 */
export function jumpToElement(target: HTMLElement): void {
  if (smoothScroller === null) target.scrollIntoView();
  else smoothScroller(target);

  const hash = `#${encodeURIComponent(target.id)}`;
  if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
  }
  target.focus({ preventScroll: true });
}

/** Scrolls to a distance from the top of the page. Focus and hash stay. */
export function scrollToPosition(top: number): void {
  if (smoothScroller === null) window.scrollTo({ top });
  else smoothScroller(top);
}

export function jumpToSection(id: string): void {
  const target = document.getElementById(id);
  if (target !== null) jumpToElement(target);
}
