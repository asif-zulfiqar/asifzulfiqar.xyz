import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "@/content/notFound";

/** Next adds `noindex` itself. */
export const metadata: Metadata = { title: notFound.title };

/** One large key: it is the only thing to do here. */
export default function NotFound() {
  return (
    <main
      id="top"
      tabIndex={-1}
      className="relative z-1 grid min-h-svh content-center justify-items-start gap-[clamp(28px,5vh,56px)] px-gutter pt-32 pb-36 outline-none"
    >
      <h1 className="text-display font-semibold">{notFound.heading}</h1>
      <p className="max-w-[24em] text-lead leading-[1.35]">{notFound.text}</p>
      <Link
        href="/"
        className="keycap flex h-[clamp(150px,15vw,210px)] w-[clamp(210px,21vw,300px)] flex-col justify-between keycap-hot p-[clamp(18px,1.6vw,24px)] no-underline [--key-base:26px] [--key-down:18px] [--key-hover:9px] [--key-radius:22px] [--key-side:12px] [--key-top:4px] focus-visible:outline-ink"
      >
        <span
          aria-hidden="true"
          className="text-[clamp(2.75rem,4.4vw,4rem)] leading-none font-semibold tracking-large"
        >
          {notFound.key.name}
        </span>
        <span className="text-base leading-tight font-semibold min-[821px]:text-[1.125rem]">
          {notFound.key.label}
        </span>
      </Link>
    </main>
  );
}
