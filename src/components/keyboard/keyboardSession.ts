import { readColourTokens } from "@/lib/cssTokens";
import {
  connectKeyboard,
  reportContactKey,
  reportStackKey,
} from "./keyboardControl";
import { controlKeyboard } from "./keyboardController";
import type { createKeyboard, KeyboardOptions } from "./keyboardScene";

/** `failed` means the poster should stand in for the keyboard. */
export type KeyboardStatus = "loading" | "live" | "failed";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const IDLE_TIMEOUT_MS = 2_000;
/** How long a lost WebGL context may take to come back, with the tab in view. */
const RESTORE_TIMEOUT_MS = 3_000;

function whenIdle(run: () => void): () => void {
  // Safari has no requestIdleCallback.
  if (typeof window.requestIdleCallback !== "function") {
    const timer = window.setTimeout(run, 200);
    return () => window.clearTimeout(timer);
  }
  const id = window.requestIdleCallback(run, { timeout: IDLE_TIMEOUT_MS });
  return () => window.cancelIdleCallback(id);
}

/** A timeout that starts again whenever the tab returns to the foreground. */
function afterVisible(ms: number, run: () => void): () => void {
  let timer = 0;
  const sync = () => {
    window.clearTimeout(timer);
    if (!document.hidden) timer = window.setTimeout(run, ms);
  };
  document.addEventListener("visibilitychange", sync);
  sync();
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", sync);
  };
}

function readOptions(fontFamily: string): KeyboardOptions {
  const style = getComputedStyle(document.documentElement);
  const token = readColourTokens(
    [
      "--key-light",
      "--key-mid",
      "--key-dark",
      "--hot",
      "--key-case",
      "--key-well",
      "--ink",
      "--white",
      "--ground",
      "--night",
    ],
    (name) => style.getPropertyValue(name),
  );
  return {
    colours: {
      light: token["--key-light"],
      mid: token["--key-mid"],
      dark: token["--key-dark"],
      hot: token["--hot"],
      case: token["--key-case"],
      well: token["--key-well"],
      ink: token["--ink"],
      onDark: token["--white"],
    },
    background: { light: token["--ground"], dark: token["--night"] },
    fontFamily,
    reducedMotion: window.matchMedia(REDUCED_MOTION_QUERY).matches,
  };
}

type ContextEvents = { onLost: () => void; onRestored: () => void };

/**
 * One keyboard on its own new canvas. The canvas is never reused: `destroy()`
 * leaves its WebGL context behind, and a second renderer would inherit it.
 * Throws when WebGL is unavailable.
 */
function mountKeyboard(
  host: HTMLElement,
  create: typeof createKeyboard,
  options: KeyboardOptions,
  { onLost, onRestored }: ContextEvents,
): { ready: Promise<boolean>; unmount: () => void } {
  const canvas = document.createElement("canvas");
  // Taller than the lvh host by the height of a phone's address bar, half of
  // it above the screen: the middle of the canvas, where the keyboard sits, is
  // then the middle of the hero (svh). On a desktop both units are the same.
  canvas.className =
    "absolute left-0 top-[calc(100svh-100lvh)] h-[calc(200lvh-100svh)] w-full";
  // Until its first frame a canvas can be black.
  canvas.style.visibility = "hidden";
  host.append(canvas);
  let handle;
  try {
    handle = create(canvas, options);
  } catch (error) {
    canvas.remove();
    throw error;
  }

  const disconnect = connectKeyboard(handle);
  const release = controlKeyboard(host, handle, {
    stackKey: reportStackKey,
    contactKey: reportContactKey,
  });
  let isLost = false;
  const lost = (event: Event) => {
    isLost = true;
    event.preventDefault(); // Without this the browser never restores it.
    disconnect();
    release();
    canvas.style.visibility = "hidden";
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  const ready = handle.ready.then((drawn) => {
    if (!drawn || isLost) return false;
    canvas.style.visibility = "";
    return true;
  });
  const unmount = () => {
    // Listeners go first, so that releasing the context below is not "lost".
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
    disconnect();
    release();
    handle.destroy();
    canvas
      .getContext("webgl2")
      ?.getExtension("WEBGL_lose_context")
      ?.loseContext();
    canvas.remove();
  };
  return { ready, unmount };
}

/**
 * Keeps a keyboard running in `host` until the returned function is called:
 * loads the engine when the browser is idle, and builds a new keyboard when
 * the motion preference changes or a lost WebGL context comes back.
 */
export function startKeyboardSession(
  host: HTMLElement,
  onStatus: (status: KeyboardStatus) => void,
): () => void {
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  let run = 0;
  let unmount: (() => void) | null = null;
  let stopWaiting: (() => void) | null = null;

  const close = () => {
    run += 1; // Anything still loading is now out of date.
    stopWaiting?.();
    stopWaiting = null;
    unmount?.();
    unmount = null;
  };

  const open = async () => {
    close();
    const thisRun = run;
    try {
      const fontFamily = getComputedStyle(document.body).fontFamily;
      const [engine] = await Promise.all([
        import("./keyboardScene"),
        // Rejects if any font in the list fails; build either way (ADR-018).
        document.fonts.load(`600 68px ${fontFamily}`).catch(() => []),
      ]);
      // Running three.js for the first time is one task, WebGL the next.
      await new Promise((resolve) => setTimeout(resolve));
      if (thisRun !== run) return;
      const keyboard = mountKeyboard(
        host,
        engine.createKeyboard,
        readOptions(fontFamily),
        { onLost, onRestored: reopen },
      );
      unmount = keyboard.unmount;
      const drawn = await keyboard.ready;
      if (drawn && thisRun === run) onStatus("live");
    } catch {
      if (thisRun !== run) return;
      close();
      onStatus("failed");
    }
  };
  const reopen = () => void open();

  const onLost = () => {
    onStatus("loading");
    stopWaiting?.();
    // A later restore still brings the keyboard back.
    stopWaiting = afterVisible(RESTORE_TIMEOUT_MS, () => onStatus("failed"));
  };

  const cancelIdle = whenIdle(() => {
    reducedMotion.addEventListener("change", reopen);
    reopen();
  });

  return () => {
    cancelIdle();
    reducedMotion.removeEventListener("change", reopen);
    close();
  };
}
