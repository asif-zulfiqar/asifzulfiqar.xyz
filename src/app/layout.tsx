import type { Metadata } from "next";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";
import { LenisProvider } from "@/components/motion/LenisProvider";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "@/styles/globals.css";

const bricolage = localFont({
  src: "../assets/fonts/bricolage-grotesque-latin-wdth-normal.woff2",
  weight: "200 800",
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
  variable: "--font-bricolage",
  display: "swap",
});

const instrument = localFont({
  src: "../assets/fonts/instrument-sans-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--font-instrument",
  display: "swap",
});

const jetbrains = localFont({
  src: "../assets/fonts/jetbrains-mono-latin-wght-normal.woff2",
  weight: "100 800",
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Asif Zulfiqar",
  description: "Portfolio of Asif Zulfiqar, full-stack and voice-AI developer.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The head script sets data-theme before React hydrates (Next guide:
    // "Preventing flash before hydration"), so <html> must accept the DOM value.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${instrument.variable} ${jetbrains.variable} font-sans antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <SkipLink />
        <SiteHeader />
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
