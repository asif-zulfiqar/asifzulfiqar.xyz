import { describe, expect, it } from "vitest";
import { contactKeyBox, contactPose, designScale } from "./contactPose";
import { poseFor } from "./keyboardPose";

/** The five sizes of the task, with the room the layout gives the key. */
const SIZES = [
  {
    width: 1440,
    height: 900,
    room: { top: 0, left: 58, right: 691, bottom: 900 },
  },
  {
    width: 1366,
    height: 640,
    room: { top: 0, left: 55, right: 655, bottom: 640 },
  },
  {
    width: 820,
    height: 1180,
    room: { top: 120, left: 33, right: 787, bottom: 651 },
  },
  {
    width: 390,
    height: 844,
    room: { top: 92, left: 18, right: 372, bottom: 472 },
  },
  {
    width: 320,
    height: 640,
    room: { top: 80, left: 18, right: 302, bottom: 368 },
  },
] as const;

describe("contactPose", () => {
  it.each(SIZES)("puts the key in its room at $width x $height", (size) => {
    const { width, height, room } = size;
    const pose = contactPose(width, height, room);
    const box = contactKeyBox(pose, width, height);
    expect(box.left).toBeGreaterThanOrEqual(room.left);
    expect(box.right).toBeLessThanOrEqual(room.right);
    expect(box.top).toBeGreaterThanOrEqual(room.top);
    expect(box.bottom).toBeLessThanOrEqual(room.bottom);
    // Centred, give or take what perspective does to the box.
    const slack = 0.02 * Math.max(width, height);
    const middle = (a: number, b: number) => (a + b) / 2;
    expect(
      Math.abs(middle(box.left, box.right) - middle(room.left, room.right)),
    ).toBeLessThan(slack);
    expect(
      Math.abs(middle(box.top, box.bottom) - middle(room.top, room.bottom)),
    ).toBeLessThan(slack);
    expect(pose.scale).toBeLessThanOrEqual(designScale(width, height));
  });

  it("keeps the design's size and angle where the room allows it", () => {
    const pose = contactPose(1440, 900, {
      top: 0,
      left: 0,
      right: 1440,
      bottom: 900,
    });
    const design = poseFor({ stage: "contact", aspect: 1.6, heroProgress: 0 });
    expect(pose.scale).toBeCloseTo(design.scale);
    expect([pose.rx, pose.ry, pose.rz]).toEqual([
      design.rx,
      design.ry,
      design.rz,
    ]);
  });

  it("moves with the room and keeps its size", () => {
    const room = { top: 92, left: 18, right: 372, bottom: 472 };
    const here = contactPose(390, 844, room);
    const lower = contactPose(390, 844, {
      ...room,
      top: room.top + 100,
      bottom: room.bottom + 100,
    });
    expect(lower.scale).toBe(here.scale);
    expect(lower.x).toBeCloseTo(here.x);
    expect(lower.y).toBeCloseTo(here.y - (100 * 7.98) / 844);
  });

  it("gets smaller in a small room", () => {
    const pose = contactPose(1440, 900, {
      top: 300,
      left: 100,
      right: 400,
      bottom: 500,
    });
    expect(pose.scale).toBeLessThan(designScale(1440, 900) / 2);
  });
});
