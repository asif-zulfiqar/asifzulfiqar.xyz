import { expect, it } from "vitest";
import { createPressLimit } from "./pressLimit";

it("allows one press, then none until the gap has passed", () => {
  const allow = createPressLimit(500);
  expect([0, 100, 499, 500, 700, 999, 1000].map(allow)).toEqual([
    true,
    false,
    false,
    true,
    false,
    false,
    true,
  ]);
});

it("allows at most two presses a second however fast it is called", () => {
  const allow = createPressLimit(500);
  const presses = Array.from({ length: 1000 }, (_, ms) => allow(ms)).filter(
    Boolean,
  );
  expect(presses).toHaveLength(2);
});
