import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const ticker = vi.hoisted(() => ({
  callbacks: new Set<(time: number) => void>(),
  lagSmoothing: vi.fn(),
}));
const lenisInstances = vi.hoisted(
  () => [] as Array<{ destroyed: boolean; raf: unknown }>,
);

vi.mock("gsap", () => ({
  gsap: {
    registerPlugin: vi.fn(),
    ticker: {
      add: (fn: (time: number) => void) => ticker.callbacks.add(fn),
      remove: (fn: (time: number) => void) => ticker.callbacks.delete(fn),
      lagSmoothing: ticker.lagSmoothing,
    },
  },
}));

vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: { update: vi.fn() } }));

vi.mock("lenis", () => ({
  default: class {
    destroyed = false;
    raf = vi.fn();
    listeners = new Set<unknown>();
    constructor() {
      lenisInstances.push(this);
    }
    on(_event: string, fn: unknown) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
    destroy() {
      this.destroyed = true;
    }
  },
}));

const { startSmoothScroll } = await import("./smoothScroll");

/** Keyed like the DOM: a listener is identified by type, function and capture flag. */
const documentListeners = new Map<unknown, string>();

function listenerKey(type: string, options: unknown): string {
  const capture =
    typeof options === "object" && options !== null && "capture" in options
      ? Boolean(options.capture)
      : Boolean(options);
  return `${type}:${capture ? "capture" : "bubble"}`;
}

beforeEach(() => {
  ticker.callbacks.clear();
  lenisInstances.length = 0;
  documentListeners.clear();
  vi.stubGlobal("document", {
    addEventListener: (type: string, fn: unknown, options?: unknown) =>
      documentListeners.set(fn, listenerKey(type, options)),
    removeEventListener: (type: string, fn: unknown, options?: unknown) => {
      if (documentListeners.get(fn) === listenerKey(type, options))
        documentListeners.delete(fn);
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("startSmoothScroll", () => {
  it("drives Lenis from the GSAP ticker in milliseconds", () => {
    const stop = startSmoothScroll();
    expect(ticker.callbacks.size).toBe(1);
    const [tick] = [...ticker.callbacks];
    tick?.(1.5);
    expect(lenisInstances[0]?.raf).toHaveBeenCalledWith(1500);
    expect(ticker.lagSmoothing).toHaveBeenCalledWith(0);
    stop();
  });

  it("handles link clicks in the capture phase, before next/link", () => {
    const stop = startSmoothScroll();
    expect([...documentListeners.values()]).toEqual(["click:capture"]);
    stop();
  });

  it("tears everything down", () => {
    const stop = startSmoothScroll();
    stop();
    expect(ticker.callbacks.size).toBe(0);
    expect(documentListeners.size).toBe(0);
    expect(lenisInstances[0]?.destroyed).toBe(true);
    expect(ticker.lagSmoothing).toHaveBeenLastCalledWith(500, 33);
  });

  it("leaves exactly one ticker callback after a Strict Mode start, stop, start", () => {
    const first = startSmoothScroll();
    first();
    const second = startSmoothScroll();
    expect(ticker.callbacks.size).toBe(1);
    expect(documentListeners.size).toBe(1);
    expect(
      lenisInstances.filter((instance) => !instance.destroyed),
    ).toHaveLength(1);
    second();
  });
});
