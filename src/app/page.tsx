import type { Metadata } from "next";
import { About } from "@/components/about/About";
import { Contact } from "@/components/contact/Contact";
import { Faq } from "@/components/faq/Faq";
import { Hero } from "@/components/hero/Hero";
import { KeyboardCanvas } from "@/components/keyboard/KeyboardCanvas";
import { Process } from "@/components/process/Process";
import { JsonLd } from "@/components/seo/JsonLd";
import { Services } from "@/components/services/Services";
import { Stack } from "@/components/stack/Stack";
import { Work } from "@/components/work/Work";
import {
  homeSearch,
  homeSharePicture,
  person,
  portraits,
  widePortrait,
} from "@/content/search";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/pageMetadata";
import { homeStructuredData } from "@/lib/structuredData";

const verification: string = site.googleVerification;

export const metadata: Metadata = {
  ...pageMetadata({
    ...homeSearch,
    title: { absolute: homeSearch.title },
    siteName: site.name,
    path: "/",
    type: "website",
    picture: homeSharePicture,
  }),
  ...(verification !== "" && { verification: { google: verification } }),
};

export default function HomePage() {
  return (
    // tabIndex -1 lets the skip link move focus here; the container itself needs no ring.
    <main id="top" tabIndex={-1} className="relative focus:outline-none">
      <JsonLd
        data={homeStructuredData(site.url, person, portraits, widePortrait)}
      />
      <KeyboardCanvas />
      <Hero />
      <Services />
      <Work />
      <Stack />
      <Process />
      <About />
      <Faq />
      <Contact />
    </main>
  );
}
