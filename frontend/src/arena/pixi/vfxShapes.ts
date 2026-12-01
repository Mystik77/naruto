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

/** The log left behind by Substitution. */
export function drawLog(): Graphics {
  const g = new Graphics();
  g.roundRect(-12, -46, 24, 46, 6).fill(0x8a6a4a);
  g.ellipse(0, -46, 12, 4).fill(0xc9a66b);
  g.moveTo(-6, -36).lineTo(-6, -8).moveTo(5, -30).lineTo(5, -4).stroke({ width: 2, color: 0x6e5238 });
  return g;
}
