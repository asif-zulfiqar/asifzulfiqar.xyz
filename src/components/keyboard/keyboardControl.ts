import type { KeyboardHandle } from "./keyboardScene";

let current: Pick<KeyboardHandle, "press"> | null = null;

/** Makes a keyboard the one `pressKeys` talks to. Returns the undo. */
export function connectKeyboard(
  handle: Pick<KeyboardHandle, "press">,
): () => void {
  current = handle;
  return () => {
    if (current === handle) current = null;
  };
}

/** Presses keys by label, one after another. Does nothing without a keyboard. */
export function pressKeys(labels: readonly string[]): void {
  current?.press(labels);
}
