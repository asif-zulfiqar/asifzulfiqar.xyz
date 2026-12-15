/**
 * Seeded pseudo-random number generator (mulberry32).
 *
 * Deterministic for a given seed, so it is safe to use during render where
 * `Math.random()` is not (React purity rule). Not suitable for cryptography.
 */
export type Prng = () => number;

/** Returns a generator that yields floats in [0, 1) for the given 32-bit seed. */
export function mulberry32(seed: number): Prng {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
