import type { Metadata } from "next";
import { About } from "@/components/about/About";
import { Contact } from "@/components/contact/Contact";
import { Faq } from "@/components/faq/Faq";
import { Hero } from "@/components/hero/Hero";
import { KeyboardCanvas } from "@/components/keyboard/KeyboardCanvas";
import { Process } from "@/components/process/Process";
import { Services } from "@/components/services/Services";
import { Stack } from "@/components/stack/Stack";
import { Work } from "@/components/work/Work";

// Here and not in the layout, where every other page would inherit it.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    // tabIndex -1 lets the skip link move focus here; the container itself needs no ring.
    <main id="top" tabIndex={-1} className="relative focus:outline-none">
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
