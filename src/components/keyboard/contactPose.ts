import { Euler, Vector3 } from "three";
import { CONTACT_KEY_POSITION, VIEW_HEIGHT, type Pose } from "./keyboardPose";
import { project } from "./stackPose";

/** The space kept for the "Let's talk" key, in canvas pixels. */
export type ContactRoom = {
  readonly top: number;
  readonly left: number;
  readonly right: number;
  readonly bottom: number;
};

type Box = ContactRoom;

const ROTATION = { rx: 0.92, ry: 0.3, rz: -0.08 } as const;
/** How much of the room the key itself may take; its neighbours fill the rest. */
const FILL = { width: 0.82, height: 0.62 } as const;
/** Half sizes of the key cap, from its centre. */
const HALF = { x: 0.84, y: 0.26, z: 0.485 } as const;

const CORNERS = [-1, 1].flatMap((sx) =>
  [-1, 1].flatMap((sy) =>
    [-1, 1].map(
      (sz) =>
        new Vector3(
          CONTACT_KEY_POSITION[0] + sx * HALF.x,
          CONTACT_KEY_POSITION[1] + sy * HALF.y,
          CONTACT_KEY_POSITION[2] + sz * HALF.z,
        ),
    ),
  ),
);

/** The size the design gives the key, before the room has a say. */
export function designScale(width: number, height: number): number {
  const view = (VIEW_HEIGHT * width) / height;
  return width < height ? view / 2.5 : Math.min(2.9, view / 4.9);
}

/**
 * A pose with the key's centre at a canvas point. The key sits at depth 0,
 * where one unit is `height / VIEW_HEIGHT` pixels.
 */
function poseAt(
  scale: number,
  x: number,
  y: number,
  width: number,
  height: number,
): Pose {
  const key = new Vector3(...CONTACT_KEY_POSITION)
    .multiplyScalar(scale)
    .applyEuler(new Euler(ROTATION.rx, ROTATION.ry, ROTATION.rz));
  const unit = height / VIEW_HEIGHT;
  return {
    x: (x - width / 2) / unit - key.x,
    y: (height / 2 - y) / unit - key.y,
    z: -key.z,
    scale,
    ...ROTATION,
  };
}

/** Where the key cap is on the canvas, in pixels. */
export function contactKeyBox(pose: Pose, width: number, height: number): Box {
  const points = CORNERS.map((corner) =>
    project(corner, pose, { x: 0, y: 0 }, width, height),
  );
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}

/**
 * The close-up of the "Let's talk" key: centred on its room, at the design's
 * size unless that would not fit the room.
 */
export function contactPose(
  width: number,
  height: number,
  room: ContactRoom,
): Pose {
  const x = (room.left + room.right) / 2;
  const y = (room.top + room.bottom) / 2;
  let scale = designScale(width, height);
  // Perspective makes one step slightly wrong, so take two.
  for (let i = 0; i < 2; i += 1) {
    const box = contactKeyBox(
      poseAt(scale, x, y, width, height),
      width,
      height,
    );
    const share = Math.min(
      1,
      (FILL.width * (room.right - room.left)) / (box.right - box.left),
      (FILL.height * (room.bottom - room.top)) / (box.bottom - box.top),
    );
    scale *= share;
  }
  return poseAt(scale, x, y, width, height);
}
