import type { Metadata } from "next";
import localFont from "next/font/local";
import "@/styles/globals.css";

const bricolage = localFont({
  src: "../assets/fonts/bricolage-grotesque-latin-wght-normal.woff2",
  weight: "200 800",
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
    <html
      lang="en"
      className={`${bricolage.variable} ${instrument.variable} ${jetbrains.variable} font-sans antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
