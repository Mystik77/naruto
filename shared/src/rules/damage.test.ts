import { describe, expect, it } from "vitest";
import { COUNTER_MULTIPLIER } from "../config";
import { computeDamage } from "./damage";

const fire = { power: 40, element: "fire" as const };

describe("computeDamage", () => {
  it("deals base power with no counter and no guard", () => {
    expect(computeDamage(fire, { lastElement: null, guardReduction: 0 })).toEqual({
      damage: 40,
      counter: false,
      guarded: false,
    });
  });

  it("applies the counter bonus when the attack beats the target's last element", () => {
    expect(computeDamage(fire, { lastElement: "wind", guardReduction: 0 })).toEqual({
      damage: 40 * COUNTER_MULTIPLIER,
      counter: true,
      guarded: false,
    });
    // water is not beaten by fire
    expect(computeDamage(fire, { lastElement: "water", guardReduction: 0 }).counter).toBe(false);
  });

  it("guards reduce damage, and stack with counters", () => {
    expect(computeDamage(fire, { lastElement: null, guardReduction: 0.6 })).toMatchObject({
      damage: 16,
      guarded: true,
    });
    expect(computeDamage(fire, { lastElement: "wind", guardReduction: 0.5 })).toMatchObject({
      damage: 30,
      counter: true,
      guarded: true,
    });
  });

  it("zero-power jutsus deal nothing and report nothing", () => {
    expect(computeDamage({ power: 0, element: "water" }, { lastElement: "fire", guardReduction: 0 })).toEqual({
      damage: 0,
      counter: false,
      guarded: false,
    });
  });

  it("clamps guard reduction to 0..1", () => {
    expect(computeDamage(fire, { lastElement: null, guardReduction: 5 }).damage).toBe(0);
    expect(computeDamage(fire, { lastElement: null, guardReduction: -1 }).damage).toBe(40);
  });
});
