import { describe, expect, it } from "vitest";
import { resolveVfx } from "../vfx/registry";
import { SPREAD_Y, STAGGER_MS, volleyShots } from "./volley";

describe("volleyShots", () => {
  const target = { x: 500, y: 150 };

  it("fires `count` shots, launched STAGGER_MS apart", () => {
    const shots = volleyShots(5, target);
    expect(shots).toHaveLength(5);
    expect(shots.map((s) => s.delayMs)).toEqual([0, 1, 2, 3, 4].map((i) => i * STAGGER_MS));
  });

  it("spreads the landings evenly around the target, centered on it", () => {
    const ys = volleyShots(5, target).map((s) => s.to.y);
    expect(ys).toEqual([150 - 2 * SPREAD_Y, 150 - SPREAD_Y, 150, 150 + SPREAD_Y, 150 + 2 * SPREAD_Y]);
    expect(volleyShots(5, target).every((s) => s.to.x === target.x)).toBe(true);
  });

  it("a single shot goes straight at the target", () => {
    expect(volleyShots(1, target)).toEqual([{ delayMs: 0, to: target }]);
  });

  it("each shot gets its own landing point (not the caller's object)", () => {
    const [shot] = volleyShots(1, target);
    expect(shot!.to).not.toBe(target);
  });

  it("Hōsenka uses the volley motion", () => {
    expect(resolveVfx("hosenka").motion).toBe("volley");
  });
});
