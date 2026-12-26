/** The white card with a hard edge. No blurred shadow: it sits over the canvas. */
export const CARD =
  "isolate grid gap-[26px] self-center rounded-[28px] bg-linear-to-b from-white to-key-light p-[clamp(20px,2.6vw,40px)] shadow-[0_10px_0_var(--edge)] min-[821px]:mt-[70px] min-[821px]:mb-[100px]";

/** The one key of the form. It fills the card because it is a direct grid child (ADR-037). */
export const MAIN_KEY =
  "keycap keycap-hot flex min-h-16 cursor-pointer items-center justify-between gap-4 px-6 text-left text-[clamp(1.125rem,4.9vw,1.3125rem)] leading-tight font-semibold no-underline focus-visible:outline-ink aria-disabled:cursor-default";
