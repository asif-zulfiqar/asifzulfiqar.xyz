/** The movement of one key: a damped spring, a press timer and a light level. */
export type KeyMotion = {
  y: number;
  velocity: number;
  /** Seconds the key stays held down. */
  held: number;
  /** Seconds before it drops in. */
  delay: number;
  /** 1 = lit, lower = dimmed. */
  light: number;
};

export type KeyTarget = {
  /** In the active stack row: lifted. */
  readonly lifted: boolean;
  readonly hovered: boolean;
  readonly light: number;
};

const LIFTED = 0.34;
const HOVER_DEPTH = 0.12;
const PRESSED = -0.2;
const PRESSED_LIFTED = 0.05;
const FLOOR = -0.22;
/** Below this a difference is a small part of a pixel, even in the close-up. */
const STILL = 2e-4;

/** Moves `value` to `target`, landing exactly on it once the rest is too small to see. */
export function approach(value: number, target: number, ease: number): number {
  const next = value + (target - value) * ease;
  return Math.abs(target - next) < STILL ? target : next;
}

/**
 * Advances a key by `dt` seconds. Returns true while it still moves, waits or
 * changes its light, so the caller knows when it may stop drawing.
 */
export function stepKey(
  motion: KeyMotion,
  { lifted, hovered, light }: KeyTarget,
  dt: number,
  reducedMotion: boolean,
): boolean {
  if (motion.delay > 0) {
    motion.delay -= dt;
    return true;
  }
  motion.held = Math.max(0, motion.held - dt);
  const down = motion.held > 0;
  let rest = lifted ? LIFTED : 0;
  if (hovered) rest -= HOVER_DEPTH;
  if (down) rest = lifted ? PRESSED_LIFTED : PRESSED;

  if (reducedMotion) {
    motion.y = rest;
  } else {
    const stiffness = down ? 420 : 190;
    const damping = down ? 34 : 19;
    motion.velocity +=
      ((rest - motion.y) * stiffness - motion.velocity * damping) * dt;
    motion.y += motion.velocity * dt;
    if (motion.y < FLOOR) {
      motion.y = FLOOR;
      motion.velocity *= -0.2;
    }
    if (
      Math.abs(rest - motion.y) < STILL &&
      Math.abs(motion.velocity) < STILL * 10
    ) {
      motion.y = rest;
      motion.velocity = 0;
    }
  }

  motion.light = approach(
    motion.light,
    light,
    reducedMotion ? 1 : Math.min(1, dt * 7),
  );
  return (
    down || motion.y !== rest || motion.velocity !== 0 || motion.light !== light
  );
}
