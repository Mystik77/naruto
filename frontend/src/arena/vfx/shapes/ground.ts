// Drawn ground things: walls, eruptions, waves, the vortex, cracks and the substitution log.
// Origin = bottom center, facing right (mirror with scale.x = facing).
import { Graphics } from "pixi.js";
import type { VfxDef } from "../registry";
import { SAND, SAND_SHADE, ellipseArc, seededRandom } from "./shared";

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

/**
 * A wave rolling along the ground (the "wave" motion: Shock Wave, Mud Flow). Origin = bottom center,
 * facing right (crest at the front); about 80 wide and 66 tall. Painted in `vfx.color` with `vfx.accent`
 * foam, so the registry decides water blue or mud brown. Mirror it with `scale.x = facing`.
 */
export function drawWave(vfx: VfxDef): Graphics {
  const g = new Graphics();
  // Body: a long back slope rising to a crest at the front, the tip curling forward and down.
  g.moveTo(-40, 0)
    .bezierCurveTo(-34, -18, -14, -44, 10, -56)
    .bezierCurveTo(22, -62, 36, -56, 38, -44)
    .bezierCurveTo(39, -36, 32, -32, 26, -36)
    .bezierCurveTo(22, -26, 30, -12, 38, 0)
    .closePath()
    .fill(vfx.color);
  // Shadow inside the curl, for depth.
  g.moveTo(26, -36).bezierCurveTo(22, -26, 30, -12, 38, 0).lineTo(30, 0).bezierCurveTo(22, -14, 18, -28, 26, -36).fill({
    color: 0x000000,
    alpha: 0.18,
  });
  // Foam along the top of the crest, and spray flying off it.
  g.moveTo(-30, -14)
    .bezierCurveTo(-18, -32, -2, -48, 12, -55)
    .bezierCurveTo(24, -60, 34, -54, 37, -45)
    .stroke({ width: 3, color: vfx.accent, cap: "round" });
  for (const [x, y, r] of [
    [30, -64, 2.5],
    [40, -58, 2],
    [18, -66, 1.8],
    [44, -50, 1.5],
  ] as const) {
    g.circle(x, y, r).fill(vfx.accent);
  }
  // Froth where it meets the ground.
  g.moveTo(-44, 0).bezierCurveTo(-20, -9, 20, -9, 44, 0).closePath().fill({ color: vfx.accent, alpha: 0.6 });
  return g;
}

/** Height of the vortex column, so a motion can place things at its top. */
export const VORTEX_HEIGHT = 110;

/**
 * A spinning column travelling along the ground (the "vortex" motion: Firestorm). Origin = bottom center;
 * about 60 wide at the top and 110 tall, narrow at the base like a tornado. Body in `vfx.color`, swirl
 * bands in `vfx.accent`.
 *
 * To spin it, draw it again every frame into the same Graphics with a growing `phase` (one full turn
 * per 1.0), like the bolt redraws itself: `drawVortex(vfx, v * 3, column)`.
 */
export function drawVortex(vfx: VfxDef, phase = 0, g = new Graphics()): Graphics {
  g.clear();
  const h = VORTEX_HEIGHT;
  // Outer funnel, then a denser core.
  g.moveTo(-8, 0)
    .bezierCurveTo(-14, -40, -18, -80, -30, -h)
    .bezierCurveTo(-10, -h - 8, 10, -h - 8, 30, -h)
    .bezierCurveTo(18, -80, 14, -40, 8, 0)
    .closePath()
    .fill({ color: vfx.color, alpha: 0.4 });
  g.moveTo(-4, 0)
    .bezierCurveTo(-7, -40, -10, -80, -16, -h + 4)
    .lineTo(16, -h + 4)
    .bezierCurveTo(10, -80, 7, -40, 4, 0)
    .closePath()
    .fill({ color: vfx.color, alpha: 0.55 });
  // Swirl bands: the front half of an ellipse at each height, each starting a bit further round.
  const bands = 7;
  for (let i = 0; i < bands; i++) {
    const y = -8 - i * 16;
    const rx = 9 + (i / (bands - 1)) * 21;
    const start = phase * Math.PI * 2 + i * 0.9;
    g.poly(ellipseArc(rx, rx * 0.22, y, start, start + Math.PI * 1.1), false).stroke({
      width: 2.5,
      color: vfx.accent,
      alpha: 0.85,
      cap: "round",
    });
  }
  // Debris swirling at the base.
  g.ellipse(0, 0, 24, 5).fill({ color: vfx.color, alpha: 0.35 });
  return g;
}

/**
 * Cracks racing along the ground from the origin toward +x (the "shockwave" motion: Ōka Shōten).
 * Origin = the caster's feet; draw at `target.groundY` and mirror with `scale.x = facing`. A glowing seam
 * in `vfx.color`, side branches, and rock slabs pushed up along it.
 *
 * To make the cracks run, draw them again every frame into the same Graphics with a growing `length`:
 * `drawCracks(vfx, distance * v, cracks)`. The same `seed` gives the same crack every frame, so it
 * grows instead of flickering.
 */
export function drawCracks(vfx: VfxDef, length: number, g = new Graphics(), seed = 7): Graphics {
  g.clear();
  const rand = seededRandom(seed);
  const step = 14;
  const seam = [0, 0];
  const branches: [number, number, number, number][] = [];
  const slabs: [number, number][] = [];
  let y = 0;
  for (let x = step; x < length; x += step) {
    // Always draw the same number of random values per step, so earlier steps never change.
    const [dy, branchRoll, branchSide, branchLength, slabRoll] = [rand(), rand(), rand(), rand(), rand()];
    y = Math.max(-4, Math.min(5, y + (dy - 0.5) * 6));
    seam.push(x, y);
    if (branchRoll < 0.4) {
      const side = branchSide < 0.5 ? -1 : 1;
      branches.push([x, y, x + 8 + branchLength * 10, y + side * (3 + branchLength * 4)]);
    }
    if (slabRoll < 0.3) slabs.push([x, y]);
  }
  if (length > 0) seam.push(length, y);

  g.poly(seam, false).stroke({ width: 7, color: vfx.color, alpha: 0.35, cap: "round", join: "round" });
  g.poly(seam, false).stroke({ width: 2.5, color: 0x1e1510, cap: "round", join: "round" });
  for (const [x0, y0, x1, y1] of branches) {
    g.moveTo(x0, y0).lineTo(x1, y1).stroke({ width: 1.5, color: 0x1e1510, cap: "round" });
  }
  for (const [x, sy] of slabs) {
    g.poly([x - 6, sy, x - 3, sy - 9, x + 4, sy - 11, x + 7, sy]).fill(vfx.accent);
    g.poly([x + 4, sy - 11, x + 7, sy, x + 2, sy]).fill({ color: 0x000000, alpha: 0.25 });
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
