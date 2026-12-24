import { About } from "@/components/about/About";
import { Faq } from "@/components/faq/Faq";
import { Hero } from "@/components/hero/Hero";
import { KeyboardCanvas } from "@/components/keyboard/KeyboardCanvas";
import { Process } from "@/components/process/Process";
import { Services } from "@/components/services/Services";
import { Stack } from "@/components/stack/Stack";
import { Work } from "@/components/work/Work";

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
      {/* Empty target for the navigation; the next task fills it. */}
      <section
        id="contact"
        data-keyboard="contact"
        className="relative z-1 min-h-svh"
      />
    </main>
  );
}
