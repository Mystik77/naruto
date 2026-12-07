export const VORTEX_GAP = 30;

export function vortexStopX(startX: number, targetX: number, facing: 1 | -1, gap = VORTEX_GAP): number {
  const stopX = targetX - facing * gap;
  return (stopX - startX) * facing > 0 ? stopX : startX;
}
