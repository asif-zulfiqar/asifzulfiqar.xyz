import type { Metadata } from "next";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";
import { LenisProvider } from "@/components/motion/LenisProvider";
import { site } from "@/content/site";
import "@/styles/globals.css";

const interTight = localFont({
  src: "../assets/fonts/inter-tight-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter-tight",
  display: "swap",
});

// Image, icon and apple icon come from the files in src/app by name.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${interTight.variable} font-sans antialiased`}>
      <body>
        <SkipLink />
        <SiteHeader />
        <LenisProvider>{children}</LenisProvider>
        <SiteFooter />
      </body>
    </html>
  );
}
