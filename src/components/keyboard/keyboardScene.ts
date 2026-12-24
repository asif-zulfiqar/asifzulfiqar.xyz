import {
  Color,
  DirectionalLight,
  Group,
  PCFShadowMap,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
} from "three";
import { CONTACT_KEY } from "@/content/keys";
import { createFrameLoop } from "@/lib/frameLoop";
import { approach, stepKey, type KeyMotion } from "@/lib/keyMotion";
import { createFrameWatch, qualitySteps, stepAfter } from "@/lib/renderQuality";
import {
  buildKeyboard,
  disposeTree,
  type Key,
  type KeyboardColours,
} from "./keyboardModel";
import {
  poseFor,
  SWAY_REACH,
  type KeyboardStage,
  type Pose,
} from "./keyboardPose";
import { contactPose, type ContactRoom } from "./contactPose";
import { runInSlices, warmUpShaders, type Environment } from "./keyboardWarmUp";
import { stackLeans, stackPoses, type Room } from "./stackPose";

export type KeyboardOptions = {
  colours: KeyboardColours;
  /** Canvas backgrounds: `dark` is used on the stack stage. */
  background: { light: string; dark: string };
  /** A resolved CSS font family (next/font renames fonts). */
  fontFamily: string;
  reducedMotion: boolean;
};

export type KeyboardHandle = {
  /**
   * True once the shaders are compiled and the first frame is drawn; only then
   * do the keys drop in. False if it was destroyed before that. Everything
   * else on the handle is safe to call at any time.
   */
  readonly ready: Promise<boolean>;
  setStage(stage: KeyboardStage): void;
  setGroup(group: number): void;
  /** Free space on the stack stage in viewport pixels, or null if unknown. */
  setRoom(room: Room | null): void;
  /** The place of the "Let's talk" key in viewport pixels, or null if unknown. */
  setContactRoom(room: ContactRoom | null): void;
  setHeroProgress(progress: number): void;
  /** Pause drawing while an opaque section covers the canvas. */
  setVisible(visible: boolean): void;
  press(labels: readonly string[]): void;
  /** Label of the key under a viewport point, or null. */
  keyAt(clientX: number, clientY: number): string | null;
  resize(): void;
  /** Advance and draw without the clock, once ready. For tests and still images. */
  settle(seconds: number): void;
  destroy(): void;
};

const MAX_FRAME_SECONDS = 1 / 30;
const FIRST_FRAME_SECONDS = 1 / 60;
const PRESS_SECONDS = 0.34;
const PRESS_STAGGER_SECONDS = 0.09;
const DIMMED = 0.42;
const SHADOW_SIZE = 2048;
const SHADOW_RADIUS = 4;

/**
 * How many quality steps this device had to give up. Kept for the visit, so a
 * new keyboard (motion setting, lost context, coming back) starts where the
 * last one ended instead of measuring its way down again.
 */
let stepsDown = 0;

/** Throws when WebGL is unavailable: the caller keeps the poster image then. */
export function createKeyboard(
  canvas: HTMLCanvasElement,
  { colours, background, fontFamily, reducedMotion }: KeyboardOptions,
): KeyboardHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const lightGround = new Color(background.light);
  const darkGround = new Color(background.dark);

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.z = 16;

  const sun = new DirectionalLight(0xffffff, 2.7);
  sun.position.set(-4, 9, 8);
  sun.castShadow = true;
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
  const root = new Group();
  scene.add(sun, root);

  const keys: Key[] = [];
  const motions: KeyMotion[] = [];
  let environment: Environment | null = null;
  let started = false;
  let destroyed = false;

  let stage: KeyboardStage = "hero";
  let group = 0;
  let room: Room | null = null;
  let stackTargets = stackPoses(1, 1, null);
  let contactRoom: ContactRoom | null = null;
  let contactTarget: Pose | null = null;
  let heroProgress = 0;
  let visible = true;
  let pose: Pose | null = null;
  const queue: { label: string; wait: number }[] = [];
  const pointer = new Vector2(9, 9);
  const sway = new Vector2();
  let hovered: string | null = null;
  /**
   * The pointer or the keyboard moved, so look again which key is under it.
   * Not on every frame: a pointer on the edge of a key pushes the key away
   * from under itself, and the key would go up and down forever.
   */
  let aimed = true;
  const raycaster = new Raycaster();

  const target = (): Pose =>
    (stage === "stack" ? stackTargets[group] : undefined) ??
    (stage === "contact" ? contactTarget : null) ??
    poseFor({
      stage: stage === "contact" ? "contact" : "hero",
      aspect: camera.aspect,
      heroProgress,
    });

  const placeOnStack = () => {
    const { clientWidth: width, clientHeight: height, offsetTop } = canvas;
    if (width === 0 || height === 0) return;
    stackTargets = stackPoses(
      width,
      height,
      // The canvas starts above the screen (ADR-023).
      room && {
        ...room,
        top: room.top - offsetTop,
        bottom: room.bottom - offsetTop,
      },
    );
  };

  const placeContact = () => {
    const { clientWidth: width, clientHeight: height, offsetTop } = canvas;
    contactTarget =
      width === 0 || height === 0 || contactRoom === null
        ? null
        : contactPose(width, height, {
            ...contactRoom,
            // The canvas starts above the screen (ADR-023).
            top: contactRoom.top - offsetTop,
            bottom: contactRoom.bottom - offsetTop,
          });
  };

  const labelAt = (point: Vector2): string | null => {
    raycaster.setFromCamera(point, camera);
    const caps = keys.map((key) => key.cap);
    const label: unknown = raycaster.intersectObjects(caps, false)[0]?.object
      .userData["label"];
    return typeof label === "string" ? label : null;
  };

  /** Returns true while the keyboard as a whole is still on its way. */
  const movePose = (dt: number): boolean => {
    const next = target();
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 5);
    let moved = pose === null;
    pose ??= { ...next };
    const follow = <Axis extends string>(
      now: Record<Axis, number>,
      to: Record<Axis, number>,
      axes: readonly Axis[],
    ) => {
      for (const axis of axes) {
        const value = approach(now[axis], to[axis], ease);
        if (value === now[axis]) continue;
        now[axis] = value;
        moved = true;
      }
    };
    follow(pose, next, Object.keys(next) as (keyof Pose)[]);
    if (!reducedMotion && Math.abs(pointer.x) <= 1) {
      follow(sway, pointer, ["x", "y"]);
    }
    if (!moved) return false;
    aimed = true;
    const still =
      reducedMotion || (stage === "stack" && !stackLeans(canvas.clientWidth));
    const reach = still ? 0 : SWAY_REACH;
    root.position.set(pose.x, pose.y, pose.z);
    root.scale.setScalar(pose.scale);
    root.rotation.set(
      pose.rx - sway.y * reach * 0.6,
      pose.ry + sway.x * reach,
      pose.rz,
    );
    renderer.shadowMap.needsUpdate = true;
    return true;
  };

  const startPresses = (dt: number) => {
    for (let i = queue.length - 1; i >= 0; i -= 1) {
      const item = queue[i];
      if (item === undefined) continue;
      item.wait -= dt;
      if (item.wait > 0) continue;
      const motion = motions[keys.findIndex((k) => k.label === item.label)];
      if (motion !== undefined) motion.held = PRESS_SECONDS;
      queue.splice(i, 1);
    }
  };

  /** Returns true while any key still moves, waits or changes its light. */
  const moveKeys = (dt: number): boolean => {
    startPresses(dt);
    if (aimed) {
      hovered = Math.abs(pointer.x) <= 1 ? labelAt(pointer) : null;
      aimed = false;
    }
    let busy = queue.length > 0;
    keys.forEach((key, index) => {
      const motion = motions[index];
      if (motion === undefined) return;
      const lifted =
        stage === "stack" && key.row === group && key.label !== CONTACT_KEY;
      const moving = stepKey(
        motion,
        {
          lifted,
          hovered: hovered === key.label,
          light: stage === "stack" && !lifted ? DIMMED : 1,
        },
        dt,
        reducedMotion,
      );
      busy ||= moving;

      const shown = motion.delay <= 0;
      const y = 0.2 + motion.y;
      if (key.group.visible !== shown || key.group.position.y !== y) {
        key.group.visible = shown;
        key.group.position.y = y;
        renderer.shadowMap.needsUpdate = true;
      }
      const { material } = key.cap;
      material.color.copy(key.colour).multiplyScalar(motion.light);
      material.envMapIntensity = key.reflect * motion.light;
      key.legend.material.opacity = 0.35 + 0.65 * motion.light;
    });
    return busy;
  };

  /** Moves everything on and draws it. Returns true while there is more to come. */
  const draw = (dt: number): boolean => {
    renderer.setClearColor(stage === "stack" ? darkGround : lightGround, 1);
    const moving = movePose(dt);
    const busy = moveKeys(dt);
    renderer.render(scene, camera);
    return moving || busy;
  };

  const allSteps = () =>
    qualitySteps(
      Math.min(window.devicePixelRatio, canvas.clientWidth < 700 ? 2 : 1.75),
    );

  let lastSize = "";
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (width === 0 || height === 0) return;
    const steps = allSteps();
    const quality = steps[Math.min(stepsDown, steps.length - 1)];
    if (quality === undefined) return;
    const { pixelRatio, shadowSize } = quality;
    // setSize clears the canvas even for the same size, and a phone's address
    // bar fires resize while scrolling.
    const size = `${width} ${height} ${pixelRatio} ${shadowSize}`;
    if (size === lastSize) return;
    lastSize = size;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    // In shadow pixels, so the edge stays as soft at every size.
    sun.shadow.radius = (SHADOW_RADIUS * shadowSize) / SHADOW_SIZE;
    renderer.shadowMap.needsUpdate = true;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    placeOnStack();
    placeContact();
    wake();
  };

  const watch = createFrameWatch();
  /** Something changed since the keyboard was last at rest. */
  let dirty = false;

  const loop = createFrameLoop(
    (interval) => {
      if (!dirty) return watch.resting(interval);
      const down = watch.drawing(interval);
      if (down > 0) {
        stepsDown = stepAfter(allSteps(), stepsDown, down);
        resize(); // Before the draw of this same frame, so nothing flickers.
      }
      dirty = draw(
        interval === null
          ? FIRST_FRAME_SECONDS
          : Math.min(MAX_FRAME_SECONDS, interval / 1000),
      );
      return dirty || watch.resting(null);
    },
    {
      request: (callback) => requestAnimationFrame(callback),
      cancel: (id) => cancelAnimationFrame(id),
    },
  );

  /** Draws until everything is at rest again. */
  const wake = () => {
    dirty = true;
    if (started && visible) loop.wake();
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const x = (event.clientX / window.innerWidth) * 2 - 1;
    const y = 1 - (event.clientY / window.innerHeight) * 2;
    // Browsers also send this when the page moves under a still pointer.
    if (x === pointer.x && y === pointer.y) return;
    pointer.set(x, y);
    aimed = true;
    wake();
  };

  /** Builds and compiles in the background, then starts the show. */
  const prepare = async (): Promise<boolean> => {
    const alive = () => !destroyed;
    const parts = buildKeyboard(root, keys, colours, fontFamily);
    if (!(await runInSlices(parts, alive))) return false;
    const uploads = function* () {
      for (const { legend } of keys) {
        const { map } = legend.material;
        if (map !== null) renderer.initTexture(map);
        yield;
      }
    };
    if (!(await runInSlices(uploads(), alive))) return false;
    environment = await warmUpShaders(
      renderer,
      scene,
      camera,
      keys.map((key) => key.group),
      alive,
    );
    if (environment === null) return false;

    keys.forEach((key, index) =>
      motions.push({
        y: reducedMotion ? 0 : 5 + (index % 5) * 0.5 + key.row * 0.8,
        velocity: 0,
        held: 0,
        delay: reducedMotion ? 0 : 0.15 + ((index % 5) + key.row * 1.3) * 0.07,
        light: 1,
      }),
    );
    started = true;
    draw(0);
    wake();
    return true;
  };

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  return {
    ready: prepare(),
    setStage(next) {
      if (next === stage) return;
      stage = next;
      wake();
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
      if (next === group) return;
      group = next;
      wake();
    },
    setRoom(next) {
      if (
        next?.top === room?.top &&
        next?.right === room?.right &&
        next?.bottom === room?.bottom
      ) {
        return;
      }
      room = next;
      placeOnStack();
      wake();
    },
    setContactRoom(next) {
      if (
        next?.top === contactRoom?.top &&
        next?.left === contactRoom?.left &&
        next?.right === contactRoom?.right &&
        next?.bottom === contactRoom?.bottom
      ) {
        return;
      }
      const before = contactTarget;
      contactRoom = next;
      placeContact();
      const after = contactTarget;
      // Scrolling moves the room: the key goes with the page at once, without
      // easing behind it. A change of size still eases.
      if (
        stage === "contact" &&
        pose !== null &&
        before !== null &&
        after !== null &&
        before.scale === after.scale
      ) {
        pose.x += after.x - before.x;
        pose.y += after.y - before.y;
        pose.z += after.z - before.z;
      }
      wake();
    },
    setHeroProgress(next) {
      const progress = Math.min(1, Math.max(0, next));
      if (progress === heroProgress) return;
      heroProgress = progress;
      wake();
    },
    setVisible(next) {
      if (next === visible) return;
      visible = next;
      if (visible) wake();
      else loop.stop();
    },
    press(labels) {
      if (!started) return;
      labels.forEach((label, index) =>
        queue.push({ label, wait: index * PRESS_STAGGER_SECONDS }),
      );
      wake();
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
      if (!started) return;
      for (let t = 0; t < seconds; t += 1 / 60) {
        movePose(1 / 60);
        moveKeys(1 / 60);
      }
      draw(0);
    },
    destroy() {
      destroyed = true;
      loop.stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      disposeTree(root);
      environment?.dispose();
      sun.dispose();
      renderer.dispose();
    },
  };
}
