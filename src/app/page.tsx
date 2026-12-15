import { About } from "@/components/about/About";
import { CallSection } from "@/components/call/CallSection";
import { Hero } from "@/components/hero/Hero";

export default function HomePage() {
  return (
    // tabIndex -1 lets the skip link move focus here; the container itself needs no ring.
    <main id="top" tabIndex={-1} className="focus:outline-none">
      <Hero />
      <About />
      <CallSection />
    </main>
  );
}
