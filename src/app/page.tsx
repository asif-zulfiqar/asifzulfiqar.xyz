import { About } from "@/components/about/About";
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
      {/* Empty targets for the navigation; later tasks fill them. */}
      <section id="faq" className="relative z-1 min-h-svh bg-white" />
      <section
        id="contact"
        data-keyboard="contact"
        className="relative z-1 min-h-svh"
      />
    </main>
  );
}
