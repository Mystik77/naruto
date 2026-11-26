import { COUNTER_MULTIPLIER } from "../config";
import type { Element, Jutsu } from "../types";
import { beats } from "./beats";

/** What the target has going for it when a hit lands. */
export interface DefenseState {
  /** Element of the target's most recent cast (null if none yet). */
  lastElement: Element | null;
  /** Active guard reduction 0..1 (0 = no guard up). */
  guardReduction: number;
}

export interface DamageResult {
  damage: number;
  /** The attack countered the target's last element (×COUNTER_MULTIPLIER). */
  counter: boolean;
  /** A guard reduced the hit. */
  guarded: boolean;
}

/**
 * damage = power × (counter ? COUNTER_MULTIPLIER : 1) × (1 − guardReduction), rounded.
 * Counter: the attack's element beats the element the target used last (Fire hits ×1.5 after the target used Wind).
 */
export function computeDamage(attack: Pick<Jutsu, "power" | "element">, target: DefenseState): DamageResult {
  if (attack.power <= 0) return { damage: 0, counter: false, guarded: false };
  const counter = target.lastElement !== null && beats(attack.element, target.lastElement);
  const guard = Math.min(1, Math.max(0, target.guardReduction));
  const raw = attack.power * (counter ? COUNTER_MULTIPLIER : 1) * (1 - guard);
  return { damage: Math.round(raw), counter, guarded: guard > 0 };
}
