/**
 * Still image of the keyboard, over the hero only and in the place where the
 * live one sits. It scrolls with the page, so the stack and contact sections
 * keep their plain ground. The picture is cropped, so its edges fade out.
 */
export function KeyboardPoster() {
  return (
    <div
      aria-hidden="true"
      data-testid="keyboard-poster"
      className="absolute inset-x-0 top-0 h-svh min-h-[600px] overflow-clip"
    >
      <div className="absolute aspect-[1798/992] bg-[url(/keyboard/poster.webp)] mask-r-from-96% mask-b-from-90% mask-l-from-90% bg-contain bg-no-repeat landscape:right-0 landscape:bottom-[-4vw] landscape:w-[min(77vw,118svh)] portrait:top-[calc(50svh-27vw)] portrait:left-[-20vw] portrait:w-[127vw]" />
    </div>
  );
}
