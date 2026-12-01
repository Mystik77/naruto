// The row of sign bubbles above one fighter: each woven sign pops in; when the sequence ends the row
// either "releases" (the jutsu went off: bubbles burst upward) or fades (it timed out).
import { SIGN_ROMAJI, type Sign } from "@naruto/shared";
import { Container, Graphics, Text } from "pixi.js";
import { BUBBLE_HEIGHT, BUBBLE_WIDTH, rowChange, rowXs } from "../signRow";
import { easeOutCubic, type Tweens } from "../tween";

export type RowEnd = "release" | "fade";

export interface SignBubblesOptions {
  layer: Container;
  tweens: Tweens;
  /** Row center and the y of the bubbles' middle. */
  x: number;
  y: number;
  /** Keep the row inside these x bounds. */
  minX: number;
  maxX: number;
  /** Border color (whose signs these are). */
  color: number;
  /** Reduced motion: no pops or bursts, just fades. */
  calm: boolean;
}

const POP_MS = 180;
const RELEASE_MS = 320;
const FADE_MS = 300;
/** Let the final sign be read before the row bursts. */
const RELEASE_HOLD_MS = 220;

export class SignBubbles {
  private signs: readonly Sign[] = [];
  private bubbles: Container[] = [];

  constructor(private readonly opts: SignBubblesOptions) {}

  /** Show `signs`; if the row empties, end it the given way. */
  set(signs: readonly Sign[], end: RowEnd = "fade"): void {
    const change = rowChange(this.signs, signs);
    this.signs = signs;
    switch (change.kind) {
      case "none":
        return;
      case "clear":
        this.end(end);
        return;
      case "replace":
        this.end("fade");
        this.addFrom(0);
        return;
      case "append":
        this.addFrom(change.from);
        return;
    }
  }

  /** Show a whole sequence and release it at once (the final sign of a cast never sits in the store). */
  flashAndRelease(signs: readonly Sign[]): void {
    this.set(signs);
    this.signs = [];
    this.end("release");
  }

  /** Remove everything immediately (scene teardown is handled by the layer). */
  clear(): void {
    for (const b of this.bubbles) b.destroy({ children: true });
    this.bubbles = [];
    this.signs = [];
  }

  private addFrom(from: number): void {
    const xs = rowXs(this.signs.length, this.opts.x, this.opts.minX, this.opts.maxX);
    // Existing bubbles slide to their new spot as the row grows.
    this.bubbles.forEach((b, i) => {
      const startX = b.x;
      const endX = xs[i]!;
      if (startX !== endX) void this.opts.tweens.add(POP_MS, (v) => (b.x = startX + (endX - startX) * v), easeOutCubic);
    });
    for (let i = from; i < this.signs.length; i++) {
      const bubble = this.makeBubble(this.signs[i]!);
      bubble.position.set(xs[i]!, this.opts.y);
      this.opts.layer.addChild(bubble);
      this.bubbles.push(bubble);
      this.pop(bubble);
    }
  }

  private pop(bubble: Container): void {
    if (this.opts.calm) return;
    bubble.scale.set(0.4);
    bubble.alpha = 0;
    void this.opts.tweens.add(
      POP_MS,
      (v) => {
        bubble.scale.set(0.4 + 0.6 * v + 0.15 * Math.sin(v * Math.PI));
        bubble.alpha = Math.min(1, v * 2);
      },
      easeOutCubic,
    );
  }

  /** Detach the current bubbles and animate them away; a new row can start right away. */
  private end(how: RowEnd): void {
    const leaving = this.bubbles;
    this.bubbles = [];
    if (leaving.length > 0) void this.animateOut(leaving, how);
  }

  private async animateOut(leaving: Container[], how: RowEnd): Promise<void> {
    const release = how === "release" && !this.opts.calm;
    if (how === "release") await this.opts.tweens.add(RELEASE_HOLD_MS, () => {});
    await this.opts.tweens
      .add(
        release ? RELEASE_MS : FADE_MS,
        (v) => {
          for (const b of leaving) {
            if (b.destroyed) continue;
            b.alpha = 1 - v;
            if (release) {
              b.scale.set(1 + 0.35 * v);
              b.y = this.opts.y - 14 * v;
            }
          }
        },
        easeOutCubic,
      )
      .then(() => leaving.forEach((b) => b.destroyed || b.destroy({ children: true })));
  }

  private makeBubble(sign: Sign): Container {
    const bubble = new Container();
    const bg = new Graphics()
      .roundRect(-BUBBLE_WIDTH / 2, -BUBBLE_HEIGHT / 2, BUBBLE_WIDTH, BUBBLE_HEIGHT, 8)
      .fill({ color: 0x1a1219, alpha: 0.85 })
      .stroke({ color: this.opts.color, width: 1.5 });
    const label = new Text({
      text: SIGN_ROMAJI[sign],
      style: { fill: 0xf2ebe3, fontSize: 11, fontWeight: "700", fontFamily: "system-ui, sans-serif" },
    });
    label.anchor.set(0.5);
    bubble.addChild(bg, label);
    bubble.label = `sign:${sign}`;
    return bubble;
  }
}
