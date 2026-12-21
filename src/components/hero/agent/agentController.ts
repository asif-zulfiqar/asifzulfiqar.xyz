import {
  PHASE_TARGETS,
  advance,
  clockStep,
  motionStep,
  stepParams,
  type AgentClock,
  type AgentPhase,
} from "@/lib/agentMachine";
import { createSphere, pointCount } from "@/lib/agentGeometry";
import {
  NO_POINTER,
  createScratch,
  type AgentView,
} from "@/lib/agentProjection";
import {
  REDUCED_MOTION_QUERY,
  readAgentColours,
  watchAgentEnvironment,
} from "./agentEnvironment";
import { watchAgentInputs } from "./agentInputs";
import { drawAgent } from "./agentRenderer";

const MAX_DPR = 2;

export type AgentController = {
  setPaused(paused: boolean): void;
  destroy(): void;
};

/**
 * Runs the agent on `canvas`. `host` is the hero section: it is observed for
 * visibility and scroll progress, and receives `data-phase`. `destroy` removes
 * every listener and observer and cancels the frame loop.
 */
export function startAgent(
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  startPaused: boolean,
): AgentController {
  const ctx = canvas.getContext("2d");
  if (ctx === null) return { setPaused: () => {}, destroy: () => {} };

  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  const geometry = createSphere(pointCount(window.innerWidth));
  const scratch = createScratch(geometry.count);
  const clock: AgentClock = { phase: "listening", elapsed: 0 };
  const view: AgentView = {
    width: 1,
    height: 1,
    dpr: 1,
    radius: 1,
    time: 0,
    yaw: 0.6,
    pitch: 0,
    params: { ...PHASE_TARGETS.listening },
    pointerX: NO_POINTER,
    pointerY: NO_POINTER,
    scatter: 0,
    ...readAgentColours(),
  };
  const inputs = watchAgentInputs(canvas);

  let paused = startPaused;
  let onScreen = true;
  let frameId = 0;
  let last = 0;
  let heroTop = 0;
  let heroHeight = 1;

  const draw = () => drawAgent(ctx, geometry, view, scratch);
  const isRunning = () => frameId !== 0;
  const redrawIfStill = () => {
    if (!isRunning()) draw();
  };
  const showPhase = (phase: AgentPhase) => {
    if (host.dataset.phase !== phase) host.dataset.phase = phase;
  };

  /** `dt` drives motion (capped per frame); `clockDt` is real time for the phase clock. */
  const frame = (dt: number, clockDt: number) => {
    const before = clock.phase;
    advance(clock, clockDt, clock);
    if (clock.phase !== before) showPhase(clock.phase);
    stepParams(view.params, PHASE_TARGETS[clock.phase], dt, view.params);
    inputs.step(dt);
    const scrolled = (window.scrollY - heroTop) / heroHeight;
    const progress = Math.min(1, Math.max(0, scrolled));
    view.scatter += (progress - view.scatter) * Math.min(1, dt * 6);
    view.time += dt;
    view.yaw += dt * view.params.spin + inputs.tiltX * 0.35 * dt;
    view.pitch = inputs.tiltY * 0.35;
    view.pointerX = inputs.pointerX;
    view.pointerY = inputs.pointerY;
    draw();
  };

  const loop = (now: number) => {
    const dt = motionStep(now, last);
    const clockDt = clockStep(now, last);
    last = now;
    frame(dt, clockDt);
    frameId = window.requestAnimationFrame(loop);
  };

  /** Starts or stops the loop to match the current conditions. */
  const update = () => {
    const shouldRun =
      !paused && onScreen && !document.hidden && !reducedMotion.matches;
    if (shouldRun && !isRunning()) {
      last = performance.now();
      frameId = window.requestAnimationFrame(loop);
    } else if (!shouldRun && isRunning()) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }
  };

  /** Reduced motion: no loop, no cycling; one still frame in the speaking pose. */
  const applyMotionSetting = () => {
    if (reducedMotion.matches) {
      clock.phase = "speaking";
      clock.elapsed = 0;
      Object.assign(view.params, PHASE_TARGETS.speaking);
      view.time = 1.1;
      view.scatter = 0;
      view.pointerX = NO_POINTER;
      view.pointerY = NO_POINTER;
      showPhase("speaking");
    }
    update();
    redrawIfStill();
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    view.dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    view.width = Math.max(1, rect.width);
    view.height = Math.max(1, rect.height);
    view.radius = Math.min(view.width, view.height) * 0.36;
    canvas.width = Math.round(view.width * view.dpr);
    canvas.height = Math.round(view.height * view.dpr);
    heroTop = host.getBoundingClientRect().top + window.scrollY;
    heroHeight = Math.max(1, host.offsetHeight);
    redrawIfStill();
  };

  const stopWatching = watchAgentEnvironment(canvas, host, {
    onResize: resize,
    onScreenChange: (visible) => {
      onScreen = visible;
      update();
    },
    onVisibilityChange: update,
    onColoursChange: () => {
      Object.assign(view, readAgentColours());
      redrawIfStill();
    },
    onMotionChange: applyMotionSetting,
  });

  showPhase(clock.phase);
  resize();
  applyMotionSetting();

  return {
    setPaused(next) {
      paused = next;
      update();
    },
    destroy() {
      paused = true;
      update();
      stopWatching();
      inputs.destroy();
      delete host.dataset.phase;
    },
  };
}
