// Drawn projectile shapes (used when there's no fx PNG). Origin = center, pointing right.
import { Graphics } from "pixi.js";
import type { VfxDef } from "../vfx/registry";

export function drawShape(vfx: VfxDef, facing: 1 | -1): Graphics {
  const g = new Graphics();
  const { color, accent } = vfx;
  switch (vfx.shape) {
    case "kunai":
      g.poly([0, -4, 26, -2, 34, 0, 26, 2, 0, 4]).fill(0xc9d4dd);
      g.rect(-10, -2, 12, 4).fill(0x3a2a22);
      break;
    case "shuriken":
      g.poly([0, -12, 4, -4, 12, 0, 4, 4, 0, 12, -4, 4, -12, 0, -4, -4]).fill(0xc9d4dd);
      g.circle(0, 0, 2.5).fill(0x2b1e2f);
      break;
    case "fireball":
      g.poly([-30, 0, -6, -13, -6, 13]).fill({ color, alpha: 0.55 }); // flame tail
      g.circle(0, 0, 17).fill({ color, alpha: 0.45 });
      g.circle(0, 0, 12).fill(color);
      g.circle(2, -1, 6).fill(accent);
      break;
    case "waterball":
      g.circle(0, 0, 15).fill({ color, alpha: 0.4 });
      g.circle(0, 0, 10).fill(color);
      g.circle(-3, -4, 3.5).fill({ color: 0xffffff, alpha: 0.8 });
      break;
    case "rock":
      g.poly([-12, -8, -2, -13, 10, -9, 13, 2, 6, 12, -6, 11, -13, 3]).fill(color);
      g.moveTo(-6, -4).lineTo(2, 2).lineTo(0, 8).stroke({ width: 2, color: accent });
      break;
    case "orb":
      g.circle(0, 0, 14).fill({ color, alpha: 0.5 });
      g.circle(0, 0, 8).fill(color);
      g.circle(-2, -2, 3.5).fill({ color: 0xffffff, alpha: 0.7 });
      break;
  }
  g.scale.set(vfx.scale * facing, vfx.scale);
  return g;
}

/** A wall standing on the ground. Origin = bottom center. */
export function drawWall(vfx: VfxDef, kind: "water" | "earth"): Graphics {
  const g = new Graphics();
  if (kind === "water") {
    g.roundRect(-16, -112, 32, 112, 10).fill({ color: vfx.color, alpha: 0.55 });
    g.moveTo(-16, -104)
      .quadraticCurveTo(-8, -116, 0, -104)
      .quadraticCurveTo(8, -92, 16, -104)
      .stroke({ width: 3, color: vfx.accent });
    g.moveTo(-6, -80).lineTo(-6, -30).stroke({ width: 2, color: 0xffffff, alpha: 0.35 });
  } else {
    g.poly([-20, 0, -18, -96, -8, -112, 10, -106, 20, -90, 22, 0]).fill(vfx.color);
    g.moveTo(-10, -84).lineTo(0, -60).lineTo(-6, -36).stroke({ width: 2, color: vfx.accent });
    g.moveTo(8, -96).lineTo(12, -70).stroke({ width: 2, color: vfx.accent });
  }
  return g;
}

/** Sand color for Gaara's jutsus (warmer and lighter than the earth element's brown). */
const SAND = 0xd9b77a;
const SAND_SHADE = 0xa8844e;

/**
 * Something bursting out of the ground under the target (the "ground" motion). Origin = bottom center;
 * about 80 wide and 100 tall, so it wraps a fighter up to the chest. Scale `y` from 0 to 1 to make it rise.
 * - "sand": two sand waves curl up from both sides and close over the target (Sabaku Kyū).
 * - "spikes": a cluster of jagged spikes in the jutsu's color (Tsūga; Lava Burst with fire colors).
 */
export function drawEruption(vfx: VfxDef, kind: "sand" | "spikes"): Graphics {
  const g = new Graphics();
  if (kind === "sand") {
    // Back wave (right side), drawn first so the front wave overlaps it.
    g.moveTo(40, 0)
      .bezierCurveTo(46, -40, 30, -78, 4, -100)
      .bezierCurveTo(18, -74, 20, -40, 12, 0)
      .closePath()
      .fill(SAND_SHADE);
    // Front wave (left side), curling over the top.
    g.moveTo(-42, 0)
      .bezierCurveTo(-48, -46, -26, -88, 8, -96)
      .bezierCurveTo(-12, -80, -18, -40, -10, 0)
      .closePath()
      .fill(SAND);
    // Mound around the feet.
    g.moveTo(-46, 0).bezierCurveTo(-30, -22, 30, -22, 46, 0).closePath().fill(SAND);
    // Flowing lines and loose grains.
    g.moveTo(-34, -10).bezierCurveTo(-38, -40, -22, -72, 0, -88).stroke({ width: 2, color: SAND_SHADE, alpha: 0.7 });
    for (const [x, y, r] of [
      [-20, -104, 2.5],
      [14, -108, 2],
      [26, -94, 1.8],
      [-36, -70, 2],
      [36, -52, 1.6],
    ] as const) {
      g.circle(x, y, r).fill({ color: SAND, alpha: 0.85 });
    }
  } else {
    // [base left, tip x, tip y, base right] — uneven heights so it reads as rough rock, not a comb.
    const spikes = [
      [-40, -32, -46, -22],
      [-28, -14, -92, 2],
      [-8, 2, -70, 12],
      [6, 18, -100, 30],
      [22, 34, -58, 42],
    ] as const;
    for (const [left, tipX, tipY, right] of spikes) {
      g.poly([left, 0, tipX, tipY, right, 0]).fill(vfx.color);
      // Shaded right face for depth.
      g.poly([tipX, tipY, right, 0, (tipX + right) / 2, 0]).fill({ color: vfx.accent, alpha: 0.45 });
    }
    // Rubble at the base.
    g.moveTo(-46, 0).bezierCurveTo(-30, -14, 30, -14, 48, 0).closePath().fill(vfx.accent);
  }
  return g;
}

/** The log left behind by Substitution. */
export function drawLog(): Graphics {
  const g = new Graphics();
  g.roundRect(-12, -46, 24, 46, 6).fill(0x8a6a4a);
  g.ellipse(0, -46, 12, 4).fill(0xc9a66b);
  g.moveTo(-6, -36).lineTo(-6, -8).moveTo(5, -30).lineTo(5, -4).stroke({ width: 2, color: 0x6e5238 });
  return g;
}
