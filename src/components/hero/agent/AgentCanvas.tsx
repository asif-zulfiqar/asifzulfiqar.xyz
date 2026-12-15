"use client";

import { useEffect, useRef } from "react";
import { startAgent } from "./agentController";
import { isAgentPaused, subscribeAgentPlayback } from "./agentPlayback";

/** The agent canvas. Loaded with `ssr: false` through `AgentCanvasLoader`. */
export function AgentCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.closest<HTMLElement>("[data-agent-host]");
    if (!canvas || !host) return;
    const agent = startAgent(canvas, host, isAgentPaused());
    const unsubscribe = subscribeAgentPlayback(() =>
      agent.setPaused(isAgentPaused()),
    );
    return () => {
      unsubscribe();
      agent.destroy();
    };
  }, []);

  return <canvas ref={canvasRef} className="block size-full" />;
}
