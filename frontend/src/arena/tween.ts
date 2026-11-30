// Tiny tween runner driven by the Pixi ticker (no extra dependency). Pure, so it's tested in node.

export type Ease = (t: number) => number;

export const linear: Ease = (t) => t;
export const easeOutCubic: Ease = (t) => 1 - (1 - t) ** 3;
export const easeInQuad: Ease = (t) => t * t;
/** 0 → 1 → 0 over the duration (for "go and come back" moves like a lunge). */
export const pingPong: Ease = (t) => (t < 0.5 ? easeOutCubic(t * 2) : easeOutCubic((1 - t) * 2));

interface Tween {
  elapsed: number;
  duration: number;
  ease: Ease;
  onUpdate: (value: number) => void;
  resolve: () => void;
}

export class Tweens {
  private readonly active = new Set<Tween>();

  get size(): number {
    return this.active.size;
  }

  /** Calls onUpdate(ease(progress)) every frame for `durationMs`; resolves when done (after a final onUpdate(ease(1))). */
  add(durationMs: number, onUpdate: (value: number) => void, ease: Ease = linear): Promise<void> {
    return new Promise((resolve) => {
      if (durationMs <= 0) {
        onUpdate(ease(1));
        resolve();
        return;
      }
      this.active.add({ elapsed: 0, duration: durationMs, ease, onUpdate, resolve });
    });
  }

  /** Advance every tween by `deltaMs` (call from the ticker). */
  update(deltaMs: number): void {
    for (const tween of [...this.active]) {
      tween.elapsed += deltaMs;
      const t = Math.min(1, tween.elapsed / tween.duration);
      tween.onUpdate(tween.ease(t));
      if (t >= 1) {
        this.active.delete(tween);
        tween.resolve();
      }
    }
  }

  /** Drop everything (scene teardown). Pending promises never resolve. */
  clear(): void {
    this.active.clear();
  }
}
