import { computeDamage, type DamageResult, type Jutsu, type PlayerSnapshot } from "@naruto/shared";
import type { Player } from "./Player";

export interface HitOutcome extends DamageResult {
  /** False if nothing happened (zero damage, target has no character, or already knocked out). */
  landed: boolean;
  /** Target state after the hit. */
  after: PlayerSnapshot;
}

/** Apply `jutsu` to `target`: counter bonus and guards via computeDamage, then subtract HP. */
export function applyHit(jutsu: Pick<Jutsu, "power" | "element">, target: Player, now = Date.now()): HitOutcome {
  const result = computeDamage(jutsu, target.defense(now));
  const landed = result.damage > 0 && target.takeDamage(result.damage, now);
  return { ...result, landed, after: target.snapshot(now) };
}
