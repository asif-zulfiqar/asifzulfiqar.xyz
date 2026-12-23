import {
  BackSide,
  Mesh,
  MeshDepthMaterial,
  PlaneGeometry,
  PMREMGenerator,
  type Camera,
  type Object3D,
  type Scene,
  type Texture,
  type WebGLRenderer,
} from "three";
import { disposeTree, studioRoom } from "./keyboardModel";

/** Work between two pauses, so that input and scrolling stay smooth. */
const SLICE_MS = 12;
const ENVIRONMENT_BLUR = 0.03;
/** Waiting for the GPU only makes the start smoother, so it must end. */
const GPU_TIMEOUT_MS = 2_000;

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve));

/** Runs small steps with pauses in between. False when `alive` ended it early. */
export async function runInSlices(
  steps: Iterable<unknown>,
  alive: () => boolean,
): Promise<boolean> {
  await nextTask();
  if (!alive()) return false;
  let start = performance.now();
  for (const step of steps) {
    void step;
    if (performance.now() - start < SLICE_MS) continue;
    await nextTask();
    if (!alive()) return false;
    start = performance.now();
  }
  await nextTask();
  return alive();
}

/**
 * Resolves when the GPU has worked through everything sent so far. A shader
 * question or an upload in the meantime would wait for it and block the page.
 */
async function gpuIdle(
  renderer: WebGLRenderer,
  alive: () => boolean,
): Promise<void> {
  const gl = renderer.getContext();
  if (!(gl instanceof WebGL2RenderingContext)) return;
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (fence === null) return;
  gl.flush();
  const deadline = performance.now() + GPU_TIMEOUT_MS;
  do {
    await nextTask();
  } while (
    alive() &&
    gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED &&
    performance.now() < deadline
  );
  gl.deleteSync(fence);
}

export type Environment = { readonly texture: Texture; dispose(): void };

/**
 * Compiles every shader the keyboard needs without blocking the page, then
 * bakes the studio environment and lights the scene with it. `parts` are the
 * keys, which it leaves visible. Returns null when
 * `alive` turned false on the way; the caller has destroyed the renderer then.
 *
 * `compileAsync` alone is not enough. PMREMGenerator and the shadow pass own
 * their shaders, and the first draw with each waits for the graphics driver:
 * over two seconds for the environment on an old laptop.
 */
export async function warmUpShaders(
  renderer: WebGLRenderer,
  scene: Scene,
  camera: Camera,
  parts: readonly Object3D[],
  alive: () => boolean,
): Promise<Environment | null> {
  const room = studioRoom();
  const compiling: Promise<unknown>[] = [];
  const seen = new Set<unknown>();
  const compileOnce = (object: Object3D, view: Camera) => {
    // Each cube face draws again with the same material.
    const subject = object instanceof Mesh ? object.material : object;
    if (seen.has(subject)) return;
    seen.add(subject);
    compiling.push(renderer.compileAsync(object, view));
  };
  let rehearsing = true;
  // The generator draws through the renderer it is given. In a rehearsal its
  // draws only start compiling the materials it draws with later.
  const generator = new PMREMGenerator(
    new Proxy(renderer, {
      get: (target, name) =>
        rehearsing && name === "render"
          ? compileOnce
          : Reflect.get(target, name),
    }),
  );
  // The same shader three.js uses for the shadow of a front-sided material.
  const shadowCaster = new Mesh(
    new PlaneGeometry(),
    new MeshDepthMaterial({ side: BackSide }),
  );

  try {
    const placeholder = generator.fromScene(room, ENVIRONMENT_BLUR);
    // Lit by the empty placeholder, the keys get their final shaders already.
    scene.environment = placeholder.texture;
    await nextTask();
    if (!alive()) return null;
    compiling.push(renderer.compileAsync(scene, camera));
    renderer.setRenderTarget(placeholder);
    compiling.push(renderer.compileAsync(shadowCaster, camera, scene));
    renderer.setRenderTarget(null);

    await Promise.all(compiling);
    if (!alive()) return null;

    rehearsing = false;
    const environment = generator.fromScene(room, ENVIRONMENT_BLUR);
    scene.environment = environment.texture;
    placeholder.dispose();
    // Draw once, unseen: the first draw uploads geometry and readies the
    // shaders. One part first, then the rest, each in its own task. This also
    // draws the shadow before its shader loses its only other user.
    for (const complete of [false, true]) {
      await gpuIdle(renderer, alive);
      if (!alive()) {
        environment.dispose();
        return null;
      }
      parts.forEach((part, index) => (part.visible = complete || index === 0));
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
    }
    await gpuIdle(renderer, alive);
    if (alive()) return environment;
    environment.dispose();
    return null;
  } finally {
    generator.dispose();
    disposeTree(room);
    shadowCaster.geometry.dispose();
    shadowCaster.material.dispose();
  }
}
