/** The white card with a hard edge. No blurred shadow: it sits over the canvas. */
export const CARD =
  "isolate grid gap-[22px] self-center rounded-[24px] bg-white p-[clamp(20px,2.6vw,40px)] shadow-[0_9px_0_var(--edge)] min-[821px]:my-[70px]";

/** The main button: an orange keycap. */
export const MAIN_KEY =
  "keycap inline-flex min-h-[50px] cursor-pointer items-center rounded-xl bg-hot px-6 font-bold text-on-hot no-underline focus-visible:outline-ink [--key-edge:var(--hot-edge)] aria-disabled:cursor-default";

/** "Copy the email" and "Open in your email app" beside it. No display: each sets its own. */
export const PLAIN_LINK =
  "min-h-11 cursor-pointer items-center font-semibold underline underline-offset-[5px] focus-visible:outline-ink";
