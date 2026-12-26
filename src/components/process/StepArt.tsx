import type { ReactNode } from "react";
import type { ProcessStep } from "@/content/process";

const INK = "fill-on-hot";
const TINT = "fill-tint";
/** An outline without a fill of its own. */
const LINE =
  "stroke-on-hot stroke-[7] [stroke-linecap:round] [stroke-linejoin:round]";
const SHEET = `fill-white ${LINE}`;
const MARK = `fill-none ${LINE}`;

const ART: Record<ProcessStep["art"], { viewBox: string; drawing: ReactNode }> =
  {
    talk: {
      viewBox: "0 0 460 330",
      drawing: (
        <>
          <path
            className={SHEET}
            d="M44 30h246a24 24 0 0 1 24 24v96a24 24 0 0 1-24 24H110l-46 40v-40H44a24 24 0 0 1-24-24V54a24 24 0 0 1 24-24z"
          />
          <path className={MARK} d="M62 78h190M62 114h130" />
          <path
            className={INK}
            d="M190 200h206a24 24 0 0 1 24 24v54a24 24 0 0 1-24 24h-6v24l-34-24H190a24 24 0 0 1-24-24v-54a24 24 0 0 1 24-24z"
          />
          <path
            className="fill-none stroke-white stroke-[22] [stroke-linecap:round]"
            d="M246 251h0M292 251h0M338 251h0"
          />
        </>
      ),
    },
    scope: {
      viewBox: "0 0 400 330",
      drawing: (
        <>
          <path className={SHEET} d="M60 16h210l70 70v228H60z" />
          <path className={`${TINT} ${LINE}`} d="M270 16v70h70" />
          <path
            className={MARK}
            d="M96 126l12 12 22-26M96 176l12 12 22-26M96 226l12 12 22-26M156 128h140M156 178h104M156 228h124"
          />
          <path
            className="stroke-on-hot stroke-[20] [stroke-linecap:round]"
            d="M196 268h108"
          />
        </>
      ),
    },
    build: {
      viewBox: "0 0 480 330",
      drawing: (
        <>
          <rect
            className={SHEET}
            x="16"
            y="22"
            width="448"
            height="286"
            rx="24"
          />
          <path className={LINE} d="M16 80h448" />
          <path
            className="fill-none stroke-on-hot stroke-[18] [stroke-linecap:round]"
            d="M50 51h0M80 51h0M110 51h0"
          />
          <rect
            className={INK}
            x="50"
            y="112"
            width="176"
            height="92"
            rx="12"
          />
          <rect
            className={TINT}
            x="250"
            y="112"
            width="180"
            height="22"
            rx="11"
          />
          <rect
            className={TINT}
            x="250"
            y="148"
            width="130"
            height="22"
            rx="11"
          />
          <rect
            className={TINT}
            x="50"
            y="228"
            width="112"
            height="50"
            rx="12"
          />
          <rect
            className={TINT}
            x="180"
            y="228"
            width="112"
            height="50"
            rx="12"
          />
          <rect
            className={MARK}
            strokeDasharray="14 15"
            x="310"
            y="228"
            width="120"
            height="50"
            rx="12"
          />
          <path
            className={SHEET}
            d="M372 236l0 66 17-15 13 27 15-7-13-27 23-2z"
          />
        </>
      ),
    },
    launch: {
      viewBox: "0 0 400 330",
      drawing: (
        <>
          <rect
            className={INK}
            x="112"
            y="10"
            width="176"
            height="312"
            rx="32"
          />
          <rect
            className="fill-white"
            x="126"
            y="26"
            width="148"
            height="280"
            rx="19"
          />
          <circle className="fill-hot" cx="200" cy="140" r="46" />
          <path
            className="fill-none stroke-on-hot stroke-[11] [stroke-linecap:round] [stroke-linejoin:round]"
            d="M178 141l16 17 30-35"
          />
          <rect
            className={TINT}
            x="152"
            y="212"
            width="96"
            height="14"
            rx="7"
          />
          <rect
            className={INK}
            x="152"
            y="240"
            width="96"
            height="30"
            rx="10"
          />
          <path
            className={MARK}
            d="M70 90L36 70M66 150H26M72 208l-34 20M330 90l34-20M334 150h40M328 208l34 20"
          />
        </>
      ),
    },
  };

/** The drawing of a step. All have one height, so the cable meets their centres. */
export function StepArt({ name }: { name: ProcessStep["art"] }) {
  const { viewBox, drawing } = ART[name];
  return (
    <svg
      aria-hidden="true"
      data-art={name}
      viewBox={viewBox}
      className="block h-[min(34svh,330px)] w-auto max-w-full low-side:max-h-full drop-shadow-[0_10px_0_var(--shadow-art)]"
    >
      {drawing}
    </svg>
  );
}
