export const SHOCKWAVE_GAP = 30;

export function shockwaveStopX(startX: number, targetX: number, facing: 1 | -1, gap = SHOCKWAVE_GAP): number {
  const stopX = targetX - facing * gap;
  return (stopX - startX) * facing > 0 ? stopX : startX;
}
