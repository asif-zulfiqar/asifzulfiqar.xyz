import { Euler, Vector3 } from "three";
import { STACK_NARROW_MAX } from "@/lib/stackLayout";
import { SWAY_REACH, VIEW_HEIGHT, type Pose } from "./keyboardPose";

/** Free space for the keyboard, in canvas pixels. */
export type Room = {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
};

type Box = { left: number; top: number; right: number; bottom: number };

const CAMERA_Z = 16;
const GROUPS = [0, 1, 2, 3] as const;

/** Half sizes of the case, and of the keys with one row lifted. */
const CORNERS = [
  { x: 3.5, z: 2.33, low: -0.73, high: -0.11 },
  { x: 3.25, z: 2.05, low: -0.06, high: 0.8 },
].flatMap(({ x, z, low, high }) =>
  [low, high].flatMap((y) =>
    [-x, x].flatMap((cx) => [-z, z].map((cz) => new Vector3(cx, y, cz))),
  ),
);

/** The keyboard only leans towards the pointer where it has room to spare. */
export const stackLeans = (width: number) => width > STACK_NARROW_MAX;

/**
 * Where a point of the keyboard is on the canvas, in pixels. `lean` is the
 * pointer, -1 to 1 on both axes with y up, as the scene uses it.
 */
export function project(
  point: Vector3,
  pose: Pose,
  lean: { x: number; y: number },
  width: number,
  height: number,
): { x: number; y: number } {
  const at = point
    .clone()
    .multiplyScalar(pose.scale)
    .applyEuler(
      new Euler(
        pose.rx - lean.y * SWAY_REACH * 0.6,
        pose.ry + lean.x * SWAY_REACH,
        pose.rz,
      ),
    );
  const pixels =
    ((CAMERA_Z / (CAMERA_Z - at.z - pose.z)) * height) / VIEW_HEIGHT;
  return {
    x: width / 2 + (at.x + pose.x) * pixels,
    y: height / 2 - (at.y + pose.y) * pixels,
  };
}

/** Where the keyboard is on the canvas, in pixels, however it leans. */
export function stackBox(pose: Pose, width: number, height: number): Box {
  const leans = stackLeans(width)
    ? [-1, 1].flatMap((x) => [-1, 1].map((y) => ({ x, y })))
    : [{ x: 0, y: 0 }];
  const points = leans.flatMap((lean) =>
    CORNERS.map((corner) => project(corner, pose, lean, width, height)),
  );
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}

function basePose(group: number, width: number, height: number): Pose {
  const view = (VIEW_HEIGHT * width) / height;
  return stackLeans(width)
    ? {
        x: -view * 0.238,
        y: -0.1,
        z: 0,
        scale: view / 16.4,
        rx: 0.95,
        ry: 0.34 - group * 0.13,
        rz: -0.07 + group * 0.03,
      }
    : {
        x: 0,
        y: 1.72,
        z: 0,
        scale: view / 8,
        rx: 0.95,
        ry: -0.2 + group * 0.13,
        rz: 0.05,
      };
}

/** Moves a pose up or down until it is inside the room. */
function moveInto(pose: Pose, room: Room, width: number, height: number): Pose {
  const moved = { ...pose };
  // Perspective makes each step slightly wrong, so take a few.
  for (let i = 0; i < 4; i += 1) {
    const box = stackBox(moved, width, height);
    const down = Math.max(0, room.top - box.top);
    const up = Math.max(0, box.bottom - room.bottom);
    moved.y += ((up - down) * VIEW_HEIGHT) / height;
  }
  return moved;
}

function fits(pose: Pose, room: Room, width: number, height: number): boolean {
  const box = stackBox(pose, width, height);
  return (
    box.bottom - box.top <= room.bottom - room.top &&
    // Beside the text only: above it, the keyboard runs to both screen edges.
    (!stackLeans(width) || box.right <= room.right)
  );
}

/**
 * One pose per group. The keyboard keeps its designed place and size unless it
 * would touch the header, the buttons or the text: then all four get the same
 * smaller scale. Not cheap, so call it only when a size changes.
 */
export function stackPoses(
  width: number,
  height: number,
  room: Room | null,
): readonly Pose[] {
  const poses = GROUPS.map((group) => basePose(group, width, height));
  if (room === null) return poses;
  const at = (share: number) =>
    poses.map((pose) => ({ ...pose, scale: pose.scale * share }));
  const allFit = (share: number) =>
    at(share).every((pose) => fits(pose, room, width, height));
  let share = 1;
  if (!allFit(1)) {
    let low = 0.1;
    let high = 1;
    for (let i = 0; i < 9; i += 1) {
      const middle = (low + high) / 2;
      if (allFit(middle)) low = middle;
      else high = middle;
    }
    share = low;
  }
  return at(share).map((pose) => moveInto(pose, room, width, height));
}
