/** First focusable element; jumps past the header to `<main id="top">`. Hidden until focused. */
export function SkipLink() {
  return (
    <a
      href="#top"
      className="fixed top-3.5 left-3 z-60 inline-flex h-11 -translate-y-[200%] items-center rounded-xl bg-hot px-[18px] font-medium text-on-hot no-underline focus:translate-y-0 focus-visible:outline-ink"
    >
      Skip to content
    </a>
  );
}
