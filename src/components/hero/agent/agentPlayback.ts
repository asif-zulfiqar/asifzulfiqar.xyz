/**
 * Shared pause state between the pause button and the canvas, which are
 * separate client leaves. A tiny external store for `useSyncExternalStore`.
 */
let paused = false;
const listeners = new Set<() => void>();

export function isAgentPaused(): boolean {
  return paused;
}

export function setAgentPaused(next: boolean): void {
  if (next === paused) return;
  paused = next;
  for (const listener of listeners) listener();
}

export function subscribeAgentPlayback(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
