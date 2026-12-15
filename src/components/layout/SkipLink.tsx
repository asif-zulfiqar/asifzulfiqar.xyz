/** First focusable element; jumps past the header to `<main id="top">`. Hidden until focused. */
export function SkipLink() {
  return (
    <a
      href="#top"
      className="fixed top-3.5 left-3 z-60 inline-flex h-11 -translate-y-[200%] items-center rounded-full bg-ink px-[18px] font-medium text-paper no-underline focus:translate-y-0"
    >
      Skip to content
    </a>
  );
}
