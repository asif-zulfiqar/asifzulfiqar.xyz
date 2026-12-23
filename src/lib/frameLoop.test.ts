import { describe, expect, it } from "vitest";
import { createFrameLoop } from "./frameLoop";

/** Runs requested frames by hand, 16 ms apart. */
function fakeScheduler() {
  const queue = new Map<number, (time: number) => void>();
  let nextId = 0; // The first id is 0 on purpose: it must count as an id.
  let time = 1000;
  return {
    request: (callback: (time: number) => void) => {
      queue.set(nextId, callback);
      return nextId++;
    },
    cancel: (id: number) => void queue.delete(id),
    pending: () => queue.size,
    run(frames: number) {
      for (let i = 0; i < frames; i += 1) {
        time += 16;
        const due = [...queue.values()];
        queue.clear();
        for (const callback of due) callback(time);
      }
    },
    pass: (ms: number) => void (time += ms),
  };
}

describe("createFrameLoop", () => {
  it("does nothing until woken", () => {
    const scheduler = fakeScheduler();
    createFrameLoop(() => true, scheduler);
    expect(scheduler.pending()).toBe(0);
  });

  it("stops by itself once a frame wants no more, and wakes again", () => {
    const scheduler = fakeScheduler();
    let left = 3;
    let drawn = 0;
    const loop = createFrameLoop(() => {
      drawn += 1;
      left -= 1;
      return left > 0;
    }, scheduler);

    loop.wake();
    scheduler.run(10);
    expect(drawn).toBe(3);
    expect(scheduler.pending()).toBe(0);

    left = 2;
    loop.wake();
    scheduler.run(10);
    expect(drawn).toBe(5);
    expect(scheduler.pending()).toBe(0);
  });

  it("runs one loop however often it is woken", () => {
    const scheduler = fakeScheduler();
    const loop = createFrameLoop(() => true, scheduler);
    loop.wake();
    loop.wake();
    expect(scheduler.pending()).toBe(1);
    scheduler.run(1);
    loop.wake();
    expect(scheduler.pending()).toBe(1);
  });

  it("does not count the time it slept", () => {
    const scheduler = fakeScheduler();
    const intervals: (number | null)[] = [];
    const loop = createFrameLoop((interval) => {
      intervals.push(interval);
      return intervals.length % 2 === 1;
    }, scheduler);
    loop.wake();
    scheduler.run(2);
    scheduler.pass(60_000);
    loop.wake();
    scheduler.run(2);
    expect(intervals).toEqual([null, 16, null, 16]);
  });

  it("can be stopped from outside and from inside a frame", () => {
    const scheduler = fakeScheduler();
    const loop = createFrameLoop(() => {
      loop.stop();
      return true;
    }, scheduler);
    loop.wake();
    scheduler.run(1);
    expect(scheduler.pending()).toBe(0);
    loop.wake();
    loop.stop();
    expect(scheduler.pending()).toBe(0);
  });
});
