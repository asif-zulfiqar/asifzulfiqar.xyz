type Scroller = {
  /** Scrolls to an element, or to a distance from the top of the page. */
  scrollTo: (target: HTMLElement | number) => void;
  /** Ends a glide where the page is now. Must not move the page itself. */
  settle: () => void;
};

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
  else smoothScroller.scrollTo(target);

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
  else smoothScroller.scrollTo(top);
}

/** After a route change: a glide that began on the old page must not go on. */
export function settleScroll(): void {
  smoothScroller?.settle();
}

export function jumpToSection(id: string): void {
  const target = document.getElementById(id);
  if (target !== null) jumpToElement(target);
}
