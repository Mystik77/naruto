// Pure maths for the "volley" motion (Hōsenka, Ice Storm): when each shot launches and where it lands.

export const VOLLEY_COUNT = 5;
export const STAGGER_MS = 70;
export const SPREAD_Y = 12;

export interface VolleyShot {
  delayMs: number;
  to: { x: number; y: number };
}

export function volleyShots(count: number, target: { x: number; y: number }): VolleyShot[] {
  const middle = (count - 1) / 2;
  const shots: VolleyShot[] = [];
  for (let i = 0; i < count; i++) {
    shots.push({
      delayMs: i * STAGGER_MS,
      to: {
        x: target.x,
        y: target.y + (i - middle) * SPREAD_Y,
      },
    });
  }
  return shots;
}
