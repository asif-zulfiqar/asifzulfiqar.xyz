import { describe, expect, it } from "vitest";
import { chooseStage, type StageSection } from "./keyboardStage";

const HEIGHT = 800;

/** Hero, stack and contact, 800 px each, with 800 px opaque gaps, scrolled by `y`. */
function sectionsAt(y: number): StageSection<"hero" | "stack" | "contact">[] {
  return [
    { stage: "hero", top: 0 - y, bottom: 800 - y },
    { stage: "stack", top: 1600 - y, bottom: 2400 - y },
    { stage: "contact", top: 3200 - y, bottom: 4000 - y },
  ];
}
const choose = (y: number) => chooseStage(sectionsAt(y), HEIGHT, HEIGHT);

describe("chooseStage", () => {
  it("starts on the hero with no progress", () => {
    expect(choose(0)).toEqual({ stage: "hero", progress: 0 });
  });

  it("reports how far the hero has scrolled away", () => {
    expect(choose(200)).toEqual({ stage: "hero", progress: 0.25 });
  });

  it("is null while an opaque section covers the viewport", () => {
    expect(choose(800)).toBeNull();
    expect(choose(2400)).toBeNull();
  });

  it("switches as soon as the next section enters from below", () => {
    expect(choose(801)?.stage).toBe("stack");
    expect(choose(801)?.progress).toBe(0);
    expect(choose(2401)?.stage).toBe("contact");
  });

  it("prefers the earlier section when two are in view", () => {
    const both = [
      { stage: "hero", top: -700, bottom: 100 },
      { stage: "stack", top: 100, bottom: 900 },
    ] as const;
    expect(chooseStage(both, HEIGHT, HEIGHT)?.stage).toBe("hero");
  });

  it("keeps progress still when only the viewport height changes", () => {
    const sections = sectionsAt(200);
    expect(chooseStage(sections, 740, HEIGHT)).toEqual(
      chooseStage(sections, 800, HEIGHT),
    );
  });

  it("stays within 0 to 1 and survives an unmeasured canvas", () => {
    const tall = [{ stage: "hero", top: -2000, bottom: 100 }] as const;
    expect(chooseStage(tall, HEIGHT, HEIGHT)?.progress).toBe(1);
    expect(chooseStage(tall, HEIGHT, 0)?.progress).toBe(0);
  });
});
