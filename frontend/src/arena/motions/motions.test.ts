import { describe, expect, it } from "vitest";
import { ELEMENT_ACCENTS, ELEMENT_COLORS, resolveVfx } from "../vfx/registry";
import { SPREAD_Y, STAGGER_MS, volleyShots } from "./volley";
import { WAVE_GAP, waveStopX } from "./wave";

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

describe("wave", () => {
  it("Shock Wave and Mud Flow use the wave motion", () => {
    expect(resolveVfx("shock_wave").motion).toBe("wave");
    expect(resolveVfx("mud_flow").motion).toBe("wave");
  });

  it("Shock Wave is a water wave even though it's a lightning jutsu", () => {
    expect(resolveVfx("shock_wave")).toMatchObject({ color: ELEMENT_COLORS.water, accent: ELEMENT_ACCENTS.water });
  });

  it("Mud Flow keeps its earth colors", () => {
    expect(resolveVfx("mud_flow").color).toBe(ELEMENT_COLORS.earth);
  });

  it("stops WAVE_GAP short of the target, rolling right", () => {
    expect(waveStopX(100, 500, 1)).toBe(500 - WAVE_GAP);
  });

  it("stops WAVE_GAP short of the target, rolling left (opponent's cast)", () => {
    expect(waveStopX(500, 100, -1)).toBe(100 + WAVE_GAP);
  });

  it("never rolls backwards when the target is closer than the gap", () => {
    expect(waveStopX(490, 500, 1)).toBe(490);
    expect(waveStopX(110, 100, -1)).toBe(110);
  });
});
