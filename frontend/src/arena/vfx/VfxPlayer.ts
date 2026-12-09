// Plays one cast's visuals: the motion (from the MOTIONS table in ./motions), then, for attacks, the hit
// and the impact. Driven entirely by a VfxDef from the registry; the scene decides what a hit does to HP.
import { Graphics, type Texture } from "pixi.js";
import type { Fighter } from "../pixi/Fighter";
import { easeOutCubic, linear } from "../tween";
import type { Point, VfxContext } from "./context";
import { MOTIONS } from "./motions";
import { createMotionKit, type MotionKit } from "./motions/kit";
import type { VfxDef } from "./registry";

const UP = -Math.PI / 2;

export class VfxPlayer {
  private textures = new Map<string, Texture>();
  private readonly kit: MotionKit;

  constructor(private readonly ctx: VfxContext) {
    this.kit = createMotionKit(ctx, (artKey) => this.textures.get(artKey));
  }

  setTextures(textures: Map<string, Texture>): void {
    this.textures = textures;
  }

  /**
   * Play a cast. For attacks, `onHit` runs the moment it lands (the scene applies hurt, popup and shake),
   * right before the impact visuals.
   */
  async play(vfx: VfxDef, caster: Fighter, target: Fighter, onHit: () => void): Promise<void> {
    const motion = MOTIONS[vfx.motion];
    await motion.run(this.kit, vfx, caster, target);
    if (!motion.hits) return;
    onHit();
    this.impact(vfx, target.center());
  }

  // ---- impacts ----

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
