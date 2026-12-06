// Pure maths for the "wave" motion (Shock Wave, Mud Flow): where the wave rolls from and to.

/** The wave breaks this far in front of the target instead of rolling through its middle. */
export const WAVE_GAP = 30;

/**
 * Scene x where a wave starting at `startX` stops: `gap` short of the target at `targetX`. `facing` is
 * 1 when rolling right, -1 when rolling left. Never rolls backwards: if the target is already closer
 * than `gap`, the wave breaks where it starts.
 */
export function waveStopX(startX: number, targetX: number, facing: 1 | -1, gap = WAVE_GAP): number {
  const stopX = targetX - facing * gap;
  return (stopX - startX) * facing > 0 ? stopX : startX;
}
