// Pure layout and diffing for the sign bubbles above each fighter (drawn by pixi/SignBubbles.ts).
import type { Sign } from "@naruto/shared";

export const BUBBLE_WIDTH = 46;
export const BUBBLE_HEIGHT = 22;
export const BUBBLE_GAP = 4;

/** Bubble centers for a row of `count`, centered on `centerX` but kept inside [minX, maxX]. */
export function rowXs(count: number, centerX: number, minX: number, maxX: number): number[] {
  if (count <= 0) return [];
  const width = count * BUBBLE_WIDTH + (count - 1) * BUBBLE_GAP;
  let left = centerX - width / 2;
  left = Math.min(left, maxX - width);
  left = Math.max(left, minX);
  return Array.from({ length: count }, (_, i) => left + BUBBLE_WIDTH / 2 + i * (BUBBLE_WIDTH + BUBBLE_GAP));
}

export type RowChange =
  | { kind: "none" }
  /** New signs at the end; `from` is the index of the first new one. */
  | { kind: "append"; from: number }
  | { kind: "clear" }
  /** Anything else (e.g. the sequence slid past its max length, or restarted after a timeout). */
  | { kind: "replace" };

export function rowChange(prev: readonly Sign[], next: readonly Sign[]): RowChange {
  if (next.length === 0) return prev.length === 0 ? { kind: "none" } : { kind: "clear" };
  const isPrefix = prev.length <= next.length && prev.every((s, i) => next[i] === s);
  if (!isPrefix) return { kind: "replace" };
  return next.length === prev.length ? { kind: "none" } : { kind: "append", from: prev.length };
}
