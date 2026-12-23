import { Euler, Vector3 } from "three";

export type KeyboardStage = "hero" | "stack" | "contact";

export type Pose = {
  x: number;
  y: number;
  z: number;
  scale: number;
  rx: number;
  ry: number;
  rz: number;
};

/** World height of the view at the keyboard's depth (camera z 16, fov 28). */
const VIEW_HEIGHT = 7.98;
/** Centre of the contact key in keyboard space. */
const CONTACT_KEY_POSITION = [2.375, 0.3, 1.56] as const;

export type PoseInput = {
  stage: KeyboardStage;
  /** Canvas width / height. Below 1 the phone poses are used. */
  aspect: number;
  /** 0 at the top of the hero, 1 when it has scrolled away. */
  heroProgress: number;
  /** Active stack group, 0 to 3. */
  group: number;
};

/** Where the keyboard sits for a stage. Tune the look here and nowhere else. */
export function poseFor({
  stage,
  aspect,
  heroProgress,
  group,
}: PoseInput): Pose {
  const phone = aspect < 1;
  const width = VIEW_HEIGHT * aspect;
  const p = heroProgress;

  if (stage === "hero") {
    return phone
      ? {
          x: 0.05,
          y: -0.25 - p * 0.6,
          z: 0,
          scale: Math.min(1, width / 7.3),
          rx: 0.98,
          ry: -0.42,
          rz: 0.1,
        }
      : {
          x: width * 0.155,
          // Wide, low screens: stay clear of the "g" in the large hero word.
          y: -1.62 - Math.min(0.6, Math.max(0, aspect - 1.5) * 2) + p * 1.1,
          z: 0,
          scale: Math.min(1, width / 12.6),
          rx: 0.74 - p * 0.3,
          ry: -0.4 + p * 0.3,
          rz: 0.1,
        };
  }

  if (stage === "stack") {
    return phone
      ? {
          x: 0,
          y: 1.72,
          z: 0,
          scale: width / 8,
          rx: 0.95,
          ry: -0.2 + group * 0.13,
          rz: 0.05,
        }
      : {
          x: -width * 0.238,
          y: -0.1,
          z: 0,
          scale: width / 16.4,
          rx: 0.95,
          ry: 0.34 - group * 0.13,
          rz: -0.07 + group * 0.03,
        };
  }

  // Contact: put the camera on the "Let's talk" key.
  const rotation = { rx: 0.92, ry: 0.3, rz: -0.08 };
  const scale = phone ? width / 2.5 : Math.min(2.9, width / 4.9);
  const key = new Vector3(...CONTACT_KEY_POSITION)
    .multiplyScalar(scale)
    .applyEuler(new Euler(rotation.rx, rotation.ry, rotation.rz));
  return {
    x: (phone ? -0.05 : -width * 0.235) - key.x,
    y: (phone ? 0.9 : -0.5) - key.y,
    z: -key.z,
    scale,
    ...rotation,
  };
}
