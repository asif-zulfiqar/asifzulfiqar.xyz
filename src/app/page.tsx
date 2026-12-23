import { Hero } from "@/components/hero/Hero";
import { KeyboardCanvas } from "@/components/keyboard/KeyboardCanvas";
import { Services } from "@/components/services/Services";

export default function HomePage() {
  return (
    // tabIndex -1 lets the skip link move focus here; the container itself needs no ring.
    <main id="top" tabIndex={-1} className="relative focus:outline-none">
      <KeyboardCanvas />
      <Hero />
      <Services />
      {/* Empty targets for the navigation; K04 to K08 fill them. */}
      <section id="work" className="relative z-1 min-h-svh bg-ink" />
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
