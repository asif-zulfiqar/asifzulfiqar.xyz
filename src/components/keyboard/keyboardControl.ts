import type { KeyboardHandle } from "./keyboardScene";

type Connected = Pick<KeyboardHandle, "press" | "setGroup">;

let current: Connected | null = null;
/** Kept here, so that a keyboard which starts later lights the right row. */
let group = 0;
let keyListener: ((label: string) => void) | null = null;
let contactListener: (() => void) | null = null;

/** Makes a keyboard the one the page talks to. Returns the undo. */
export function connectKeyboard(handle: Connected): () => void {
  current = handle;
  handle.setGroup(group);
  return () => {
    if (current === handle) current = null;
  };
}

/** Presses keys by label, one after another. Does nothing without a keyboard. */
export function pressKeys(labels: readonly string[]): void {
  current?.press(labels);
}

/** Lights one row on the stack stage. */
export function showGroup(index: number): void {
  group = index;
  current?.setGroup(index);
}

/** Hears of clicks on keys while the stack is on stage. Returns the undo. */
export function listenForStackKeys(
  listener: (label: string) => void,
): () => void {
  keyListener = listener;
  return () => {
    if (keyListener === listener) keyListener = null;
  };
}

/** Hears of clicks on the "Let's talk" key while contact is on stage. Returns the undo. */
export function listenForContactKey(listener: () => void): () => void {
  contactListener = listener;
  return () => {
    if (contactListener === listener) contactListener = null;
  };
}

/** For the controller: a key was clicked on the stack stage. */
export function reportStackKey(label: string): void {
  keyListener?.(label);
}

/** For the controller: the "Let's talk" key was clicked on the contact stage. */
export function reportContactKey(): void {
  contactListener?.();
}
