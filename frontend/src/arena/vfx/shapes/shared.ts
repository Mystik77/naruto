// Small pieces the drawings share: colors and point helpers.

/** Sand color for Gaara's jutsus (warmer and lighter than the earth element's brown). */
export const SAND = 0xd9b77a;
export const SAND_SHADE = 0xa8844e;

/** Points along part of an ellipse centered at (0, cy), from angle `from` to `to` (flat list). */
export function ellipseArc(rx: number, ry: number, cy: number, from: number, to: number, steps = 12): number[] {
  const points: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = from + ((to - from) * i) / steps;
    points.push(Math.cos(t) * rx, cy + Math.sin(t) * ry);
  }
  return points;
}

/** Repeatable pseudo-random numbers in [0, 1): the same seed always gives the same sequence. */
export function seededRandom(seed: number): () => number {
  let s = Math.max(1, Math.floor(seed)) % 2147483647;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
