"use client";

import dynamic from "next/dynamic";

/**
 * Loads the canvas in its own chunk after hydration, never on the server, so
 * it never delays the headline (the LCP element) or adds to initial JS.
 */
export const AgentCanvasLoader = dynamic(
  () => import("./AgentCanvas").then((module) => module.AgentCanvas),
  { ssr: false },
);
