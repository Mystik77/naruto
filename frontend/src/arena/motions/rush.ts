// Pure maths for the "rush" motion (Rasengan, Chidori, Raikiri): how far the caster runs.

/** Space left between the fighters when a rush connects, so they don't overlap. */
export const RUSH_GAP = 70;

/**
 * How far (signed, scene px) the caster at `casterX` moves to stop `gap` short of the target.
 * `facing` is 1 when running right, -1 when running left. Never runs backwards: if the target is
 * already closer than `gap`, the caster stays put.
 */
export function rushOffset(casterX: number, targetX: number, facing: 1 | -1, gap = RUSH_GAP): number {
  const stopX = targetX - facing * gap;
  const offset = stopX - casterX;
  return offset * facing > 0 ? offset : 0;
}
