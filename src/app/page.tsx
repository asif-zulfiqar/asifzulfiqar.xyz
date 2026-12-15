export default function HomePage() {
  return (
    // tabIndex -1 lets the skip link move focus here; the container itself needs no ring.
    <main
      id="top"
      tabIndex={-1}
      className="min-h-svh px-[clamp(16px,2vw,28px)] pt-32 pb-16 focus:outline-none"
    >
      <h1 className="display text-[clamp(3.5rem,17vw,16rem)]">Asif Zulfiqar</h1>
    </main>
  );
}
