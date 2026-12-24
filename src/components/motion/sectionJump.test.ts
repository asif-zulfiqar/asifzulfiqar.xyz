import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { keepInPlace, registerScroller } from "./sectionJump";

const scrollTo = vi.fn();

/** An element at 300 px that a change moves to another place. */
function movedTo(top: number) {
  let place = 300;
  const element = {
    getBoundingClientRect: () => ({ top: place }),
  } as Element;
  return [element, () => void (place = top)] as const;
}

beforeEach(() => vi.stubGlobal("window", { scrollY: 1000, scrollTo }));
afterEach(() => {
  vi.unstubAllGlobals();
  scrollTo.mockReset();
});

it("scrolls at once by the distance the element moved", () => {
  keepInPlace(...movedTo(80));
  expect(scrollTo).toHaveBeenCalledWith({ top: 780, behavior: "instant" });
});

it("does not scroll when the element did not move", () => {
  keepInPlace(...movedTo(300));
  expect(scrollTo).not.toHaveBeenCalled();
});

it("leaves the scrolling to Lenis while it runs", () => {
  const place = vi.fn();
  const undo = registerScroller({ scrollTo: vi.fn(), settle: vi.fn(), place });
  keepInPlace(...movedTo(80));
  undo();
  expect(place).toHaveBeenCalledWith(780);
  expect(scrollTo).not.toHaveBeenCalled();
});
