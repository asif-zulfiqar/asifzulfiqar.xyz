import {
  Color,
  DirectionalLight,
  PCFShadowMap,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
} from "three";
import { CONTACT_KEY } from "@/content/keys";
import {
  buildKeyboard,
  disposeTree,
  studioEnvironment,
  type KeyboardColours,
} from "./keyboardModel";
import { poseFor, type KeyboardStage, type Pose } from "./keyboardPose";

export type KeyboardOptions = {
  colours: KeyboardColours;
  /** Canvas backgrounds: `dark` is used on the stack stage. */
  background: { light: string; dark: string };
  /** A resolved CSS font family (next/font renames fonts). */
  fontFamily: string;
  reducedMotion: boolean;
};

export type KeyboardHandle = {
  setStage(stage: KeyboardStage): void;
  setGroup(group: number): void;
  setHeroProgress(progress: number): void;
  /** Pause drawing while an opaque section covers the canvas. */
  setVisible(visible: boolean): void;
  press(labels: readonly string[]): void;
  /** Label of the key under a viewport point, or null. */
  keyAt(clientX: number, clientY: number): string | null;
  resize(): void;
  /** Advance and draw without the clock. For tests and still images. */
  settle(seconds: number): void;
  destroy(): void;
};

type KeyMotion = {
  y: number;
  velocity: number;
  /** Seconds the key stays held down. */
  held: number;
  /** Seconds before it drops in. */
  delay: number;
  /** 1 = lit, lower = dimmed. */
  light: number;
};

const MAX_FRAME_SECONDS = 1 / 30;
const PRESS_SECONDS = 0.34;
const PRESS_STAGGER_SECONDS = 0.09;
const DIMMED = 0.42;
const LIFTED = 0.34;

/** Throws when WebGL is unavailable: the caller keeps the poster image then. */
export function createKeyboard(
  canvas: HTMLCanvasElement,
  { colours, background, fontFamily, reducedMotion }: KeyboardOptions,
): KeyboardHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const lightGround = new Color(background.light);
  const darkGround = new Color(background.dark);

  const scene = new Scene();
  scene.environment = studioEnvironment(renderer);
  const camera = new PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.z = 16;

  const sun = new DirectionalLight(0xffffff, 2.7);
  sun.position.set(-4, 9, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, {
    left: -9,
    right: 9,
    top: 9,
    bottom: -9,
    near: 1,
    far: 30,
  });
  scene.add(sun);

  const { root, keys } = buildKeyboard(colours, fontFamily);
  scene.add(root);
  const caps = keys.map((key) => key.cap);
  const motions: KeyMotion[] = keys.map((key, index) => ({
    y: reducedMotion ? 0 : 5 + (index % 5) * 0.5 + key.row * 0.8,
    velocity: 0,
    held: 0,
    delay: reducedMotion ? 0 : 0.15 + ((index % 5) + key.row * 1.3) * 0.07,
    light: 1,
  }));

  let stage: KeyboardStage = "hero";
  let group = 0;
  let heroProgress = 0;
  let visible = true;
  let pose: Pose | null = null;
  const queue: { label: string; wait: number }[] = [];
  const pointer = new Vector2(9, 9);
  const sway = new Vector2();
  const raycaster = new Raycaster();

  const target = () =>
    poseFor({ stage, aspect: camera.aspect, heroProgress, group });

  const labelAt = (point: Vector2): string | null => {
    raycaster.setFromCamera(point, camera);
    const label: unknown = raycaster.intersectObjects(caps, false)[0]?.object
      .userData["label"];
    return typeof label === "string" ? label : null;
  };

  const movePose = (dt: number) => {
    const next = target();
    pose ??= { ...next };
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 5);
    for (const axis of Object.keys(next) as (keyof Pose)[]) {
      pose[axis] += (next[axis] - pose[axis]) * ease;
    }
    if (Math.abs(pointer.x) <= 1) {
      sway.lerp(pointer, ease);
    }
    const reach = reducedMotion ? 0 : 0.16;
    root.position.set(pose.x, pose.y, pose.z);
    root.scale.setScalar(pose.scale);
    root.rotation.set(
      pose.rx - sway.y * reach * 0.6,
      pose.ry + sway.x * reach,
      pose.rz,
    );
  };

  const moveKeys = (dt: number) => {
    for (let i = queue.length - 1; i >= 0; i -= 1) {
      const item = queue[i];
      if (item === undefined) continue;
      item.wait -= dt;
      if (item.wait > 0) continue;
      const motion = motions[keys.findIndex((k) => k.label === item.label)];
      if (motion !== undefined) motion.held = PRESS_SECONDS;
      queue.splice(i, 1);
    }

    const hovered = Math.abs(pointer.x) <= 1 ? labelAt(pointer) : null;
    keys.forEach((key, index) => {
      const motion = motions[index];
      if (motion === undefined) return;
      if (motion.delay > 0) {
        motion.delay -= dt;
        key.group.visible = false;
        return;
      }
      key.group.visible = true;
      motion.held = Math.max(0, motion.held - dt);
      const down = motion.held > 0;
      const lit =
        stage === "stack" && key.row === group && key.label !== CONTACT_KEY;
      let rest = lit ? LIFTED : 0;
      if (hovered === key.label) rest -= 0.12;
      if (down) rest = lit ? 0.05 : -0.2;

      if (reducedMotion) {
        motion.y = rest;
      } else {
        const stiffness = down ? 420 : 190;
        const damping = down ? 34 : 19;
        motion.velocity +=
          ((rest - motion.y) * stiffness - motion.velocity * damping) * dt;
        motion.y += motion.velocity * dt;
        if (motion.y < -0.22) {
          motion.y = -0.22;
          motion.velocity *= -0.2;
        }
      }
      key.group.position.y = 0.2 + motion.y;

      const light = stage === "stack" && !lit ? DIMMED : 1;
      motion.light +=
        (light - motion.light) * (reducedMotion ? 1 : Math.min(1, dt * 7));
      const { material } = key.cap;
      material.color.copy(key.colour).multiplyScalar(motion.light);
      material.envMapIntensity = key.reflect * motion.light;
      key.legend.material.opacity = 0.35 + 0.65 * motion.light;
    });
  };

  const draw = (dt: number) => {
    renderer.setClearColor(stage === "stack" ? darkGround : lightGround, 1);
    movePose(dt);
    moveKeys(dt);
    renderer.render(scene, camera);
  };

  let lastSize = "";
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (width === 0 || height === 0) return;
    const ratio = Math.min(window.devicePixelRatio, width < 700 ? 2 : 1.75);
    // setSize clears the canvas even for the same size, and a phone's address
    // bar fires resize while scrolling.
    const size = `${width} ${height} ${ratio}`;
    if (size === lastSize) return;
    lastSize = size;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointer.set(
      (event.clientX / window.innerWidth) * 2 - 1,
      1 - (event.clientY / window.innerHeight) * 2,
    );
  };

  let frame = 0;
  let last = 0;
  const loop = (time: number) => {
    frame = requestAnimationFrame(loop);
    const dt = Math.min(MAX_FRAME_SECONDS, Math.max(0, (time - last) / 1000));
    last = time;
    if (visible) draw(dt);
  };

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  frame = requestAnimationFrame(loop);

  return {
    setStage(next) {
      if (next === stage) return;
      stage = next;
      if (reducedMotion) return;
      // Rise into the new place instead of flying across the page.
      const start = target();
      pose = {
        ...start,
        y: start.y - (next === "contact" ? 1.2 : 2.4),
        rx: start.rx + 0.5,
      };
    },
    setGroup(next) {
      group = next;
    },
    setHeroProgress(next) {
      heroProgress = Math.min(1, Math.max(0, next));
    },
    setVisible(next) {
      visible = next;
    },
    press(labels) {
      labels.forEach((label, index) =>
        queue.push({ label, wait: index * PRESS_STAGGER_SECONDS }),
      );
    },
    keyAt(clientX, clientY) {
      const box = canvas.getBoundingClientRect();
      return labelAt(
        new Vector2(
          ((clientX - box.left) / box.width) * 2 - 1,
          1 - ((clientY - box.top) / box.height) * 2,
        ),
      );
    },
    resize,
    settle(seconds) {
      for (let t = 0; t < seconds; t += 1 / 60) {
        movePose(1 / 60);
        moveKeys(1 / 60);
      }
      draw(0);
    },
    destroy() {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      disposeTree(root);
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
