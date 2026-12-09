// What every motion and impact gets to work with: the layer to draw on, the tweens, particles and the
// screen effects. ArenaScene builds one and hands it to VfxPlayer.
import type { Container } from "pixi.js";
import type { Particles } from "../pixi/Particles";
import type { Tweens } from "../tween";

export interface VfxContext {
  layer: Container;
  tweens: Tweens;
  particles: Particles;
  /** Screen shake (scene px, ms). */
  shake: (px: number, durationMs: number) => void;
  /** Full-scene color flash. */
  flash: (color: number) => void;
}

/** A point in scene coordinates. */
export type Point = { x: number; y: number };
