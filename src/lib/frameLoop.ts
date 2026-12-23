export type FrameScheduler = {
  request(callback: (time: number) => void): number;
  cancel(id: number): void;
};

export type FrameLoop = {
  /** Starts the loop, or does nothing while it is running. */
  wake(): void;
  stop(): void;
};

/**
 * Animation frames on demand. `frame` returns whether it wants another one;
 * when it does not, the loop ends and costs nothing until `wake`. It receives
 * the milliseconds since the frame before, or null for the first after a wake.
 */
export function createFrameLoop(
  frame: (interval: number | null) => boolean,
  { request, cancel }: FrameScheduler,
): FrameLoop {
  let id: number | null = null;
  let last: number | null = null;

  const tick = (time: number) => {
    const interval = last === null ? null : Math.max(0, time - last);
    last = time;
    // Ask first, so that `frame` can call `stop`.
    id = request(tick);
    if (!frame(interval)) stop();
  };
  const stop = () => {
    if (id !== null) cancel(id);
    id = null;
    last = null;
  };

  return {
    wake() {
      id ??= request(tick);
    },
    stop,
  };
}
