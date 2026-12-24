import { describe, expect, it } from "vitest";
import { stackBox, stackPoses, type Room } from "./stackPose";

/** Window, and the free space there: header and heading, text, buttons. */
const SIZES: readonly (readonly [number, number, Room])[] = [
  [1440, 900, { top: 131, right: 762, bottom: 808 }],
  [1366, 640, { top: 129, right: 691, bottom: 548 }],
  [1024, 1366, { top: 120, right: 513, bottom: 1274 }],
  [821, 600, { top: 120, right: 407, bottom: 508 }],
  [820, 1180, { top: 110, right: 787, bottom: 840 }],
  [390, 844, { top: 110, right: 372, bottom: 490 }],
  [360, 620, { top: 110, right: 342, bottom: 270 }],
];

describe("stackPoses", () => {
  it.each(SIZES)("stays inside the room at %d x %d", (width, height, room) => {
    const poses = stackPoses(width, height, room);
    expect(poses).toHaveLength(4);
    for (const pose of poses) {
      const box = stackBox(pose, width, height);
      expect(box.top).toBeGreaterThanOrEqual(room.top - 1);
      expect(box.bottom).toBeLessThanOrEqual(room.bottom + 1);
      if (width > 820) expect(box.right).toBeLessThanOrEqual(room.right + 1);
      expect(box.bottom - box.top).toBeGreaterThan(100);
    }
    expect(new Set(poses.map((pose) => pose.scale)).size).toBe(1);
  });

  it("keeps the designed size when there is room", () => {
    const free = stackPoses(1440, 900, null);
    const roomy = stackPoses(1440, 900, { top: 0, right: 1440, bottom: 900 });
    expect(roomy).toEqual(free);
  });
});
