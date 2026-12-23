"use client";

import { useEffect, useRef, useState } from "react";
import { KeyboardPoster } from "./KeyboardPoster";
import { startKeyboardSession, type KeyboardStatus } from "./keyboardSession";

/**
 * The fixed 3D keyboard behind the page. Mount it once, before the sections:
 * it is a Tailwind `peer`, so they can react to `data-status`. The height is
 * `lvh`, which a phone's address bar does not change.
 */
export function KeyboardCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<KeyboardStatus>("loading");

  useEffect(() => {
    const host = hostRef.current;
    if (host === null) return;
    const stop = startKeyboardSession(host, setStatus);
    return () => {
      stop();
      setStatus("loading");
    };
  }, []);

  return (
    <>
      <div
        ref={hostRef}
        aria-hidden="true"
        data-status={status}
        className="peer pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh"
      />
      {status === "failed" && <KeyboardPoster />}
      <noscript>
        <KeyboardPoster />
      </noscript>
    </>
  );
}
