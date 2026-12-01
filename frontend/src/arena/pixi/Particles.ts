// A tiny particle system: one shared circle texture, tinted sprites, a hard cap (oldest recycled).
// Cheap enough to leave room for webcam recognition later.
import { Container, Graphics, Sprite, type Renderer, type Texture } from "pixi.js";

type Range = readonly [number, number];

export interface EmitOptions {
  x: number;
  y: number;
  count: number;
  /** One color, or several to pick from at random. */
  color: number | readonly number[];
  /** Speed in scene px/s. */
  speed: Range;
  /** Direction in radians (0 = right, −π/2 = up). Default: all directions. */
  angle?: Range;
  /** Lifetime in ms. */
  life: Range;
  /** Size multiplier of the base 4 px dot. */
  size: Range;
  /** px/s² (positive = falls, negative = rises). */
  gravity?: number;
  /** Shrink to nothing over the lifetime (otherwise only fades). */
  shrink?: boolean;
}

interface Particle {
  sprite: Sprite;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  gravity: number;
  shrink: boolean;
  baseScale: number;
}

const rand = ([min, max]: Range) => min + Math.random() * (max - min);

export class Particles {
  readonly view = new Container();
  private readonly texture: Texture;
  private readonly live: Particle[] = [];

  /**
   * @param max hard cap on live particles
   * @param density multiplier on every emit count (lower for reduced motion)
   */
  constructor(
    renderer: Renderer,
    private readonly max = 300,
    private readonly density = 1,
  ) {
    const dot = new Graphics().circle(0, 0, 4).fill(0xffffff);
    this.texture = renderer.generateTexture(dot);
    dot.destroy();
  }

  get count(): number {
    return this.live.length;
  }

  emit(o: EmitOptions): void {
    const n = Math.max(1, Math.round(o.count * this.density));
    const colors = typeof o.color === "number" ? [o.color] : o.color;
    for (let i = 0; i < n; i++) {
      if (this.live.length >= this.max) this.remove(0);
      const sprite = new Sprite(this.texture);
      sprite.anchor.set(0.5);
      sprite.position.set(o.x, o.y);
      sprite.tint = colors[Math.floor(Math.random() * colors.length)] ?? 0xffffff;
      const baseScale = rand(o.size);
      sprite.scale.set(baseScale);
      const angle = o.angle ? rand(o.angle) : Math.random() * Math.PI * 2;
      const speed = rand(o.speed);
      const life = rand(o.life);
      this.view.addChild(sprite);
      this.live.push({
        sprite,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        gravity: o.gravity ?? 0,
        shrink: o.shrink ?? false,
        baseScale,
      });
    }
  }

  /** Advance every particle (call from the ticker). */
  update(deltaMs: number): void {
    const dt = deltaMs / 1000;
    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i]!;
      p.life -= deltaMs;
      if (p.life <= 0) {
        this.remove(i);
        continue;
      }
      p.vy += p.gravity * dt;
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      const t = p.life / p.maxLife;
      p.sprite.alpha = t;
      if (p.shrink) p.sprite.scale.set(p.baseScale * t);
    }
  }

  destroy(): void {
    for (let i = this.live.length - 1; i >= 0; i--) this.remove(i);
    this.texture.destroy(true);
  }

  private remove(index: number): void {
    const [p] = this.live.splice(index, 1);
    p?.sprite.destroy();
  }
}
