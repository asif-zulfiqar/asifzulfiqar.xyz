/**
 * Lets something happen at most once per `gap` milliseconds. Call the result
 * with the current time; it answers whether to go ahead now.
 */
export function createPressLimit(gap: number): (now: number) => boolean {
  let last = Number.NEGATIVE_INFINITY;
  return (now) => {
    if (now - last < gap) return false;
    last = now;
    return true;
  };
}
