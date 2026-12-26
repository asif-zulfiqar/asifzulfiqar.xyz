/** The white card with a hard edge. No blurred shadow: it sits over the canvas. */
export const CARD =
  "isolate grid gap-[22px] self-center rounded-[24px] bg-white p-[clamp(20px,2.6vw,40px)] shadow-[0_9px_0_var(--edge)] min-[821px]:my-[70px]";

const KEY =
  "keycap min-h-[50px] cursor-pointer items-center font-bold no-underline focus-visible:outline-ink";

/** The main button: an orange key. */
export const MAIN_KEY = `${KEY} inline-flex keycap-hot px-6 aria-disabled:cursor-default`;

/** "Copy the email" and "Open in your email app" beside it. No display: each sets its own. */
export const LIGHT_KEY = `${KEY} bg-ground px-[18px] text-ink`;

/** A label that changes. It keeps the width of `data-widest`, so nothing beside it moves. */
export const STEADY_LABEL =
  "text-center before:invisible before:block before:h-0 before:overflow-hidden before:content-[attr(data-widest)]";
