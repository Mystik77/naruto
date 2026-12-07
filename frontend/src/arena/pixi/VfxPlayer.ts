// Plays one cast's visuals: motion (projectile, slash, bolt, guard, wall, clone, substitution), trail and
// impact. Driven entirely by a VfxDef from the registry; the scene decides what a hit does to HP.
import { type Container, Sprite, Graphics, type Texture } from "pixi.js";
import { easeInQuad, easeOutCubic, linear, type Tweens } from "../tween";
import { rushOffset } from "../motions/rush";
import type { VfxDef, VfxTrail } from "../vfx/registry";
import type { Fighter } from "./Fighter";
import type { EmitOptions, Particles } from "./Particles";
import { drawCracks, drawEruption, drawLog, drawShape, drawVortex, drawWall, drawWave } from "./vfxShapes";
import { volleyShots, VOLLEY_COUNT } from "../motions/volley";
import { waveStopX } from "../motions/wave";
import { shockwaveStopX } from "../motions/shockwave";
import { vortexStopX } from "../motions/vortex";

export interface VfxContext {
  layer: Container;
  tweens: Tweens;
  particles: Particles;
  /** Screen shake (scene px, ms). */
  shake: (px: number, durationMs: number) => void;
  /** Full-scene color flash. */
  flash: (color: number) => void;
}

/** On-screen height of a PNG projectile. */
const FX_ART_HEIGHT = 36;
const UP = -Math.PI / 2;
/** The caster lunges this long before the attack leaves their hand (reads as a wind-up). */
const WINDUP_MS = 120;
/** Rush: the jutsu forms in the hand this long before the caster runs. */
const RUSH_CHARGE_MS = 160;
/** Rush: the run back home after contact. */
const RUSH_RETURN_MS = 380;
/** Ground: grains thrown up by Gaara's sand (same colors as the drawn sand). */
const SAND_DEBRIS = 0xd9b77a;
const SAND_DEBRIS_SHADE = 0xa8844e;

type Point = { x: number; y: number };

export class VfxPlayer {
  private textures = new Map<string, Texture>();

  constructor(private readonly ctx: VfxContext) {}

  setTextures(textures: Map<string, Texture>): void {
    this.textures = textures;
  }

  /**
   * Play a cast. For attacks, `onHit` runs the moment it lands (the scene applies hurt, popup and shake),
   * right before the impact visuals.
   */
  async play(vfx: VfxDef, caster: Fighter, target: Fighter, onHit: () => void): Promise<void> {
    switch (vfx.motion) {
      case "guard":
        return this.guard(vfx, caster);
      case "wall":
        return this.wall(vfx, caster);
      case "substitution":
        return this.substitution(caster);
      case "clone":
        return caster.ghost(this.ctx.layer);
      case "slash":
        await this.windUp(caster);
        await this.slash(vfx, caster, target);
        break;
      case "bolt":
        await this.windUp(caster);
        await this.bolt(vfx, caster, target);
        break;
      case "projectile":
        await this.windUp(caster);
        await this.projectile(vfx, caster, target);
        break;
      case "rush":
        await this.rush(vfx, caster, target);
        break;
      case "volley":
        await this.windUp(caster);
        await this.volley(vfx, caster, target);
        break;
      case "ground":
        await this.ground(vfx, target);
        break;
      case "wave":
        await this.wave(vfx, caster, target);
        break;
      case "shockwave":
        await this.shockwave(vfx, caster, target);
        break;
      case "vortex":
        await this.vortex(vfx, caster, target);
    }
    onHit();
    this.impact(vfx, target.center());
  }

  // ---- motions ----

  private async vortex(vfx: VfxDef, caster: Fighter, target: Fighter): Promise<void> {
    const start = caster.handPoint().x;
    const finish = vortexStopX(start, target.x, caster.facing);
    const vortex = drawVortex(vfx);
    const distance = Math.abs(finish - start);
    vortex.position.set(start, target.groundY);
    vortex.scale.x = caster.facing;
    vortex.scale.y = 0;

    this.ctx.layer.addChild(vortex);

    await this.ctx.tweens.add(vfx.travelMs, (v) => {
      vortex.x = start + distance * v;
      vortex.scale.y = v;
      drawVortex(vfx, 3 * v, vortex);
    });

    void this.ctx.tweens
      .add(120, (v) => {
        vortex.alpha = 1 - v;
      })
      .then(() => vortex.destroy());
  }

  private async shockwave(vfx: VfxDef, caster: Fighter, target: Fighter): Promise<void> {
    const start = caster.handPoint().x;
    const finish = shockwaveStopX(start, target.x, caster.facing);
    const cracks = drawCracks(vfx, 0);
    const distance = Math.abs(finish - start);
    cracks.position.set(start, target.groundY);
    cracks.scale.x = caster.facing;

    this.ctx.layer.addChild(cracks);

    await this.ctx.tweens.add(vfx.travelMs, (v) => {
      drawCracks(vfx, distance * v, cracks); // same Graphics every frame
    });

    void this.ctx.tweens
      .add(120, (v) => {
        cracks.alpha = 1 - v;
      })
      .then(() => cracks.destroy());
  }

  private async wave(vfx: VfxDef, caster: Fighter, target: Fighter): Promise<void> {
    const wave = drawWave(vfx);
    const startFlow = caster.handPoint();
    const endFlow = waveStopX(startFlow.x, target.x, caster.facing);
    wave.position.set(startFlow.x, target.groundY);
    wave.scale.x = caster.facing;
    wave.scale.y = 0;
    this.ctx.layer.addChild(wave);

    await this.ctx.tweens.add(120, (v) => {
      wave.scale.y = v;
    });

    await this.ctx.tweens.add(vfx.travelMs, (v) => {
      wave.x = startFlow.x + (endFlow - startFlow.x) * v;
    });

    void this.ctx.tweens
      .add(120, (v) => {
        wave.scale.y = 1 - v;
        wave.alpha = 1 - v;
      })
      .then(() => wave.destroy());
  }

  /**
   * Something erupts from the ground under the target (Gaara's sand, Tsūga's spikes). Resolves at the
   * peak so `play` applies the hit right then; the shape sinks away afterwards on its own.
   */

  private async ground(vfx: VfxDef, target: Fighter): Promise<void> {
    const eruption = drawEruption(vfx, vfx.eruption);
    const x = target.x;
    eruption.position.set(x, target.groundY);
    eruption.scale.y = 0;
    this.ctx.layer.addChild(eruption);
    const debris: EmitOptions =
      vfx.eruption === "sand"
        ? {
            x,
            y: target.groundY,
            count: 14,
            color: [SAND_DEBRIS, SAND_DEBRIS_SHADE],
            speed: [40, 120],
            angle: [-2.6, -0.5],
            life: [300, 600],
            size: [0.8, 1.6],
            gravity: 300,
          }
        : {
            x,
            y: target.groundY,
            count: 14,
            color: [vfx.color, vfx.accent],
            speed: [60, 140],
            angle: [-2.6, -0.5],
            life: [300, 600],
            size: [0.5, 1],
            gravity: 400,
          };
    this.ctx.particles.emit(debris);

    // Rise out of the ground; returning after this is the moment of the hit.
    await this.ctx.tweens.add(200, (v) => (eruption.scale.y = v), easeOutCubic);

    // Sink away without making `play` wait; destroy only once the sink has finished.
    void this.ctx.tweens
      .add(300, (v) => {
        eruption.scale.y = 1 - v;
        eruption.alpha = 1 - v;
      })
      .then(() => eruption.destroy());
  }

  /** Fly one shape from `from` to `to`; resolves when it lands. */
  private async volley(vfx: VfxDef, caster: Fighter, target: Fighter): Promise<void> {
    const from = caster.handPoint();
    const flights = volleyShots(VOLLEY_COUNT, target.center()).map(async (shot) => {
      await this.ctx.tweens.add(shot.delayMs, () => {});
      await this.flyTo(vfx, caster.facing, from, shot.to, 0.6);
    });
    await flights[0]; // resolve when the first shot lands → play() runs onHit once
  }

  private async flyTo(vfx: VfxDef, facing: 1 | -1, from: Point, to: Point, size = 1): Promise<void> {
    const shot = this.makeProjectile(vfx, facing);
    shot.scale.x *= size;
    shot.scale.y *= size;
    shot.position.set(from.x, from.y);
    this.ctx.layer.addChild(shot);
    await this.ctx.tweens.add(
      vfx.travelMs,
      (v) => {
        shot.x = from.x + (to.x - from.x) * v;
        shot.y = from.y + (to.y - from.y) * v;
        if (vfx.spin) shot.rotation = v * Math.PI * 6 * facing;
        this.trail(vfx, shot.x, shot.y);
      },
      easeInQuad,
    );
    shot.destroy();
  }

  /**
   * Melee signature: the jutsu forms in the caster's hand, they run at the target and resolve at contact
   * (so `play` applies the hit right then), then run back home on their own.
   */
  private async rush(vfx: VfxDef, caster: Fighter, target: Fighter): Promise<void> {
    const release = caster.hold(this.makeProjectile(vfx, caster.facing));
    await this.ctx.tweens.add(RUSH_CHARGE_MS, () => {}); // let it form before running
    const offset = rushOffset(caster.x, target.x, caster.facing);
    await caster.dash(offset, vfx.travelMs, easeInQuad, () => {
      const hand = caster.handPoint();
      this.trail(vfx, hand.x, hand.y);
    });
    release(); // spent on contact; the impact burst takes its place
    void caster.dash(0, RUSH_RETURN_MS, easeOutCubic);
  }

  /** Start the lunge, and launch partway into it. */
  private async windUp(caster: Fighter): Promise<void> {
    void caster.attack();
    await this.ctx.tweens.add(WINDUP_MS, () => {});
  }

  private async projectile(vfx: VfxDef, caster: Fighter, target: Fighter): Promise<void> {
    await this.flyTo(vfx, caster.facing, caster.handPoint(), target.center());
  }

  /** The fx PNG if one was found, else the drawn shape. */
  private makeProjectile(vfx: VfxDef, facing: 1 | -1): Container {
    const texture = this.textures.get(vfx.artKey);
    if (!texture) return drawShape(vfx, facing);
    const sprite = new Sprite(texture);
    sprite.anchor.set(0.5);
    const s = (FX_ART_HEIGHT * vfx.scale) / texture.height;
    sprite.scale.set(s * facing, s); // art points right, like characters
    return sprite;
  }

  /** Three crescent wind blades, staggered. */
  private async slash(vfx: VfxDef, caster: Fighter, target: Fighter): Promise<void> {
    const from = caster.handPoint();
    const to = target.center();
    const blades = [0, 70, 140].map(async (delay, i) => {
      if (delay) await this.ctx.tweens.add(delay, () => {});
      const blade = new Graphics()
        .arc(0, 0, 28, -1.1, 1.1)
        .stroke({ width: 5, color: vfx.accent, alpha: 0.9 })
        .arc(0, 0, 22, -0.9, 0.9)
        .stroke({ width: 3, color: vfx.color, alpha: 0.8 });
      blade.scale.set(vfx.scale * caster.facing, vfx.scale);
      const offsetY = (i - 1) * 14;
      blade.position.set(from.x, from.y + offsetY);
      this.ctx.layer.addChild(blade);
      await this.ctx.tweens.add(
        vfx.travelMs,
        (v) => {
          blade.x = from.x + (to.x - from.x) * v;
          blade.y = from.y + offsetY + (to.y - from.y) * v;
          blade.alpha = 1 - 0.3 * v;
        },
        linear,
      );
      blade.destroy();
    });
    await Promise.all(blades);
  }

  /** A zig-zag bolt that flickers between caster and target. */
  private async bolt(vfx: VfxDef, caster: Fighter, target: Fighter): Promise<void> {
    const from = caster.handPoint();
    const to = target.center();
    const bolt = new Graphics();
    this.ctx.layer.addChild(bolt);
    let lastRedraw = -1;
    await this.ctx.tweens.add(
      vfx.travelMs,
      (v) => {
        const frame = Math.floor(v * 4); // redraw ~4 times = flicker
        if (frame === lastRedraw) return;
        lastRedraw = frame;
        const points = zigzag(from, to, 7, 16 * vfx.scale);
        bolt.clear();
        bolt.poly(points, false).stroke({ width: 9 * vfx.scale, color: vfx.color, alpha: 0.45 });
        bolt.poly(points, false).stroke({ width: 3 * vfx.scale, color: vfx.accent });
      },
      linear,
    );
    bolt.destroy();
  }

  /** A shield bubble that stays up for the guard's duration. */
  private async guard(vfx: VfxDef, fighter: Fighter): Promise<void> {
    const c = fighter.center();
    const bubble = new Graphics()
      .circle(0, 0, 62)
      .fill({ color: vfx.color, alpha: 0.22 })
      .stroke({ width: 3, color: vfx.color });
    bubble.position.set(c.x, c.y);
    this.ctx.layer.addChild(bubble);
    const hold = Math.max(vfx.holdMs, 600);
    await this.ctx.tweens.add(hold, (v) => {
      bubble.scale.set(Math.min(1, 0.8 + v * 4 * 0.2));
      bubble.alpha = v < 0.7 ? 0.9 : 0.9 * (1 - (v - 0.7) / 0.3);
    });
    bubble.destroy();
  }

  /** A wall rises in front of the caster, holds for the guard's duration, then sinks. */
  private async wall(vfx: VfxDef, caster: Fighter): Promise<void> {
    const kind = vfx.element === "earth" ? "earth" : "water";
    const wall = drawWall(vfx, kind);
    const x = caster.x + caster.facing * 58;
    wall.position.set(x, caster.groundY);
    wall.scale.y = 0;
    this.ctx.layer.addChild(wall);
    const debris: EmitOptions =
      kind === "earth"
        ? {
            x,
            y: caster.groundY,
            count: 14,
            color: [0x8a7560, 0x6b5a48],
            speed: [40, 120],
            angle: [-2.6, -0.5],
            life: [300, 600],
            size: [0.8, 1.6],
            gravity: 300,
          }
        : {
            x,
            y: caster.groundY,
            count: 14,
            color: [vfx.color, vfx.accent],
            speed: [60, 140],
            angle: [-2.6, -0.5],
            life: [300, 600],
            size: [0.5, 1],
            gravity: 400,
          };
    this.ctx.particles.emit(debris);

    await this.ctx.tweens.add(200, (v) => (wall.scale.y = v), easeOutCubic);
    await this.ctx.tweens.add(Math.max(vfx.holdMs - 500, 200), () => {});
    await this.ctx.tweens.add(300, (v) => {
      wall.scale.y = 1 - v;
      wall.alpha = 1 - v;
    });
    wall.destroy();
  }

  /** Smoke puff, a log where the caster stood, and the caster blinks. */
  private async substitution(caster: Fighter): Promise<void> {
    const c = caster.center();
    this.ctx.particles.emit({
      x: c.x,
      y: c.y,
      count: 24,
      color: [0xd9d4cc, 0xb9b2a8, 0xf2ebe3],
      speed: [20, 70],
      life: [500, 900],
      size: [1.8, 3],
      gravity: -30,
    });
    void caster.blink();
    const log = drawLog();
    log.position.set(caster.x + caster.facing * 6, caster.groundY - 40);
    this.ctx.layer.addChild(log);
    await this.ctx.tweens.add(
      900,
      (v) => {
        log.y = caster.groundY - 40 + 40 * easeInQuad(Math.min(1, v * 2));
        log.rotation = caster.facing * 0.4 * v;
        log.alpha = v < 0.6 ? 1 : 1 - (v - 0.6) / 0.4;
      },
      linear,
    );
    log.destroy();
  }

  // ---- trails & impacts ----

  private trail(vfx: VfxDef, x: number, y: number): void {
    const trail = TRAILS[vfx.trail];
    if (trail) this.ctx.particles.emit({ ...trail(vfx), x, y });
  }

  private impact(vfx: VfxDef, at: Point): void {
    const { particles } = this.ctx;
    const base = { x: at.x, y: at.y };
    switch (vfx.impact) {
      case "spark":
        this.ring(at, 0xfce3a8, 22 * vfx.scale, 300);
        particles.emit({
          ...base,
          count: 8,
          color: [vfx.color, 0xffffff],
          speed: [60, 140],
          life: [180, 300],
          size: [0.4, 0.8],
        });
        break;
      case "burst":
        this.ring(at, vfx.color, 34 * vfx.scale, 380);
        particles.emit({
          ...base,
          count: 22,
          color: [vfx.color, vfx.accent],
          speed: [80, 200],
          life: [300, 520],
          size: [0.6, 1.4],
          gravity: 120,
          shrink: true,
        });
        break;
      case "splash":
        this.ring(at, vfx.accent, 26 * vfx.scale, 320);
        particles.emit({
          ...base,
          count: 20,
          color: [vfx.color, vfx.accent, 0xffffff],
          speed: [100, 220],
          angle: [-Math.PI, 0],
          life: [400, 620],
          size: [0.5, 1.1],
          gravity: 520,
        });
        break;
      case "dust":
        particles.emit({
          ...base,
          count: 16,
          color: [0x8a7560, 0x6b5a48, 0xa89a8c],
          speed: [40, 120],
          life: [400, 700],
          size: [1, 2],
          gravity: -20,
        });
        particles.emit({
          ...base,
          count: 6,
          color: vfx.color,
          speed: [80, 160],
          angle: [UP - 1.2, UP + 1.2],
          life: [300, 500],
          size: [0.8, 1.2],
          gravity: 500,
        });
        break;
      case "flash":
        this.ctx.flash(vfx.accent);
        this.ring(at, vfx.color, 30 * vfx.scale, 260);
        particles.emit({
          ...base,
          count: 14,
          color: [vfx.color, 0xffffff],
          speed: [120, 260],
          life: [150, 260],
          size: [0.4, 0.8],
        });
        break;
      case "streaks":
        this.streaks(at, vfx);
        break;
    }
  }

  private async ring(at: Point, color: number, radius: number, durationMs: number): Promise<void> {
    const ring = new Graphics().circle(0, 0, radius).stroke({ width: 4, color });
    ring.position.set(at.x, at.y);
    this.ctx.layer.addChild(ring);
    await this.ctx.tweens.add(
      durationMs,
      (v) => {
        ring.scale.set(0.3 + 1.2 * v);
        ring.alpha = 1 - v;
      },
      easeOutCubic,
    );
    ring.destroy();
  }

  private async streaks(at: Point, vfx: VfxDef): Promise<void> {
    const lines = new Graphics();
    lines.position.set(at.x, at.y);
    this.ctx.layer.addChild(lines);
    const angles = Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2 + Math.random() * 0.4);
    await this.ctx.tweens.add(
      260,
      (v) => {
        lines.clear();
        for (const a of angles) {
          const r1 = 10 + 30 * v;
          const r2 = r1 + 18 * (1 - v);
          lines.moveTo(Math.cos(a) * r1, Math.sin(a) * r1).lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        }
        lines.stroke({ width: 3, color: vfx.accent, alpha: 1 - v });
      },
      linear,
    );
    lines.destroy();
  }
}

/** Particle settings per trail type (position is filled in per frame). */
const TRAILS: Record<VfxTrail, ((vfx: VfxDef) => Omit<EmitOptions, "x" | "y">) | null> = {
  none: null,
  embers: (vfx) => ({
    count: 2,
    color: [vfx.color, vfx.accent],
    speed: [10, 40],
    angle: [-Math.PI, 0],
    life: [250, 450],
    size: [0.6, 1.2],
    gravity: -40,
    shrink: true,
  }),
  droplets: (vfx) => ({
    count: 1,
    color: [vfx.color, vfx.accent],
    speed: [10, 30],
    life: [300, 500],
    size: [0.4, 0.8],
    gravity: 320,
  }),
  dust: () => ({
    count: 1,
    color: [0x8a7560, 0x6b5a48],
    speed: [5, 20],
    life: [300, 500],
    size: [0.8, 1.4],
    gravity: -10,
  }),
  chakra: (vfx) => ({ count: 1, color: [vfx.color, vfx.accent], speed: [5, 15], life: [200, 400], size: [0.4, 0.8] }),
};

/** Points of a jagged line from `a` to `b` (flat [x, y, …] list). */
function zigzag(a: Point, b: Point, segments: number, jitter: number): number[] {
  const points = [a.x, a.y];
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    points.push(
      a.x + (b.x - a.x) * t + (Math.random() - 0.5) * jitter,
      a.y + (b.y - a.y) * t + (Math.random() - 0.5) * jitter * 2,
    );
  }
  points.push(b.x, b.y);
  return points;
}
