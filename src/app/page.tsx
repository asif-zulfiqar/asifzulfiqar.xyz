import { Hero } from "@/components/hero/Hero";
import { KeyboardCanvas } from "@/components/keyboard/KeyboardCanvas";
import { Services } from "@/components/services/Services";
import { Work } from "@/components/work/Work";

export default function HomePage() {
  return (
    // tabIndex -1 lets the skip link move focus here; the container itself needs no ring.
    <main id="top" tabIndex={-1} className="relative focus:outline-none">
      <KeyboardCanvas />
      <Hero />
      <Services />
      <Work />
      {/* Empty targets for the navigation; later tasks fill them. */}
      {/* Night until the live canvas draws the same colour behind it. */}
      <section
        id="stack"
        data-keyboard="stack"
        className="relative z-1 min-h-svh bg-night peer-data-[status=live]:bg-transparent"
      />
      <section id="about" className="relative z-1 min-h-svh bg-ground" />
      <section id="faq" className="relative z-1 min-h-svh bg-white" />
      <section
        id="contact"
        data-keyboard="contact"
        className="relative z-1 min-h-svh"
      />
    </main>
  );
}
