// One fighter on the arena: a PNG sprite per state (idle/cast/hurt/ko) or a placeholder drawing,
// plus the shared motions every character gets: idle bob, attack lunge, hurt shake, KO fall.
import { Container, Sprite, type Graphics, type Texture } from "pixi.js";
import type { SpriteState } from "../sprites";
import { easeInQuad, easeOutCubic, pingPong, type Tweens } from "../tween";
import type { FighterTextures } from "./textures";

export interface FighterOptions {
  x: number;
  groundY: number;
  /** 1 = facing right (left side), -1 = facing left (mirrored, right side). */
  facing: 1 | -1;
  /** On-screen height in scene pixels; PNGs are scaled to it. */
  height: number;
  placeholder: Graphics;
  tweens: Tweens;
}

const HURT_TINT = 0xff7a7a;

export class Fighter {
  readonly view = new Container();
  /** Holds the art; bob and shake move this, lunge/knockback move `view`. */
  private readonly body = new Container();
  private sprite: Sprite | null = null;
  private textures: FighterTextures = {};
  private state: SpriteState = "idle";
  private knockedOut = false;

  constructor(private readonly opts: FighterOptions) {
    this.view.position.set(opts.x, opts.groundY);
    this.body.scale.x = opts.facing;
    this.body.addChild(opts.placeholder);
    this.view.addChild(this.body);
  }

  get facing(): 1 | -1 {
    return this.opts.facing;
  }

  /** Where projectiles start. */
  handPoint(): { x: number; y: number } {
    return { x: this.opts.x + this.opts.facing * 40, y: this.opts.groundY - this.opts.height * 0.56 };
  }

  /** Where projectiles land. */
  center(): { x: number; y: number } {
    return { x: this.opts.x, y: this.opts.groundY - this.opts.height * 0.4 };
  }

  /** Resting x position on the ground. */
  get x(): number {
    return this.opts.x;
  }

  get groundY(): number {
    return this.opts.groundY;
  }

  /** Briefly fade out and back in (Substitution's swap). */
  async blink(durationMs = 600): Promise<void> {
    if (this.knockedOut) return;
    await this.opts.tweens.add(durationMs, (v) => (this.view.alpha = 0.25 + 0.75 * Math.abs(1 - 2 * v)));
    if (!this.knockedOut) this.view.alpha = 1;
  }

  /** Swap the placeholder for PNG art (no-op if there's no idle image). */
  setTextures(textures: FighterTextures): void {
    if (!textures.idle) return;
    this.textures = textures;
    const sprite = new Sprite(textures.idle);
    sprite.anchor.set(0.5, 1);
    this.fitHeight(sprite, textures.idle);
    this.body.removeChildren();
    this.body.addChild(sprite);
    this.sprite = sprite;
    this.show(this.state);
  }

  /** Call every frame: idle breathing. */
  update(timeMs: number): void {
    if (this.knockedOut) return;
    this.body.y = Math.sin(timeMs / 450) * 2;
  }

  async attack(): Promise<void> {
    if (this.knockedOut) return;
    this.show("cast");
    const baseX = this.opts.x;
    await this.opts.tweens.add(320, (v) => (this.view.x = baseX + this.opts.facing * 22 * v), pingPong);
    if (!this.knockedOut) this.show("idle");
  }

  async hurt(): Promise<void> {
    if (this.knockedOut) return;
    this.show("hurt");
    this.setTint(HURT_TINT);
    const baseX = this.opts.x;
    await this.opts.tweens.add(360, (v) => {
      const shake = Math.sin(v * Math.PI * 8) * 5 * (1 - v);
      this.body.x = shake;
      this.view.x = baseX - this.opts.facing * 14 * pingPong(v);
    });
    this.body.x = 0;
    this.setTint(0xffffff);
    if (!this.knockedOut) this.show("idle");
  }

  async ko(): Promise<void> {
    if (this.knockedOut) return;
    this.knockedOut = true;
    this.show("ko");
    this.body.y = 0;
    const fallTo = -this.opts.facing * 1.45; // fall backwards
    await this.opts.tweens.add(
      520,
      (v) => {
        this.body.rotation = fallTo * v;
        this.view.alpha = 1 - 0.35 * v;
      },
      easeInQuad,
    );
  }

  /** A see-through copy that slides out and fades (Clone Jutsu). */
  async ghost(parent: Container): Promise<void> {
    const copy = this.sprite ? new Sprite(this.sprite.texture) : null;
    const ghost = new Container();
    if (copy && this.sprite) {
      copy.anchor.set(0.5, 1);
      copy.scale.copyFrom(this.sprite.scale);
      ghost.addChild(copy);
    } else {
      const outline = this.body.children[0];
      if (outline) ghost.addChild((outline as Graphics).clone());
    }
    ghost.scale.x = this.opts.facing;
    ghost.position.set(this.opts.x, this.opts.groundY);
    parent.addChild(ghost);
    await this.opts.tweens.add(
      1000,
      (v) => {
        ghost.x = this.opts.x + this.opts.facing * 56 * Math.min(1, v * 3);
        ghost.alpha = 0.6 * (1 - v);
      },
      easeOutCubic,
    );
    ghost.destroy({ children: true });
  }

  private show(state: SpriteState): void {
    this.state = state;
    if (!this.sprite) return;
    const texture = this.textures[state] ?? this.textures.idle;
    if (texture && this.sprite.texture !== texture) {
      this.sprite.texture = texture;
      this.fitHeight(this.sprite, texture);
    }
  }

  private fitHeight(sprite: Sprite, texture: Texture): void {
    const s = this.opts.height / texture.height;
    sprite.scale.set(s, s);
  }

  private setTint(color: number): void {
    if (this.sprite) this.sprite.tint = color;
    else for (const child of this.body.children) (child as Graphics).tint = color;
  }
}
