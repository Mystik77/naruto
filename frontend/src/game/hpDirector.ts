// Makes HP drop when a hit *lands* in the arena, not when the server reports it.
//
// The server resolves a cast instantly (castResolved, then the new HP). In a story battle the projectile
// still needs ~0.5 s to fly, so for each damaging cast we freeze the target's displayed HP, and release it
// hit by hit as the arena reports impacts. A failsafe releases a hit anyway if no impact arrives (e.g. the
// arena is still loading). Outside story battles everything passes straight through.
import type { GameStoreApi, HpSide } from "../store/gameStore";
import { shownHp } from "../store/gameStore";

/** Release a held hit after this long even if the arena never reported its impact. */
export const MAX_HOLD_MS = 1200;

export type Schedule = (fn: () => void, ms: number) => () => void;

const defaultSchedule: Schedule = (fn, ms) => {
  const t = setTimeout(fn, ms);
  return () => clearTimeout(t);
};

export interface HpDirector {
  /** A damaging cast was resolved by the server; `target` is who it hits. */
  onCast(target: HpSide, damage: number): void;
  /** The arena shows the hit landing on `target`. */
  onImpact(target: HpSide): void;
  /** Drop everything held (battle ended / left). */
  reset(): void;
}

interface PendingHit {
  damage: number;
  cancelFailsafe: () => void;
}

export function createHpDirector(store: GameStoreApi, schedule: Schedule = defaultSchedule): HpDirector {
  const pending: Record<HpSide, PendingHit[]> = { me: [], opponent: [] };
  const s = () => store.getState();
  const inBattle = () => s().screen.name === "battle";

  const reset = () => {
    for (const side of ["me", "opponent"] as const) {
      for (const hit of pending[side]) hit.cancelFailsafe();
      pending[side] = [];
      if (s().heldHp[side] !== null) s().setHeldHp(side, null);
    }
  };

  const impact = (target: HpSide) => {
    const hit = pending[target].shift();
    if (!hit) return;
    hit.cancelFailsafe();
    if (pending[target].length === 0) {
      s().setHeldHp(target, null); // show the real value
      return;
    }
    // More hits still flying: drop by this hit only, never below the real value.
    const held = s().heldHp[target];
    const real = target === "me" ? s().snapshot?.hp : s().opponent?.hp;
    if (held !== null) s().setHeldHp(target, Math.max(real ?? 0, held - hit.damage));
  };

  // Leaving the battle screen drops anything still held.
  store.subscribe((state, prev) => {
    if (prev.screen.name === "battle" && state.screen !== prev.screen) reset();
  });

  return {
    onCast(target, damage) {
      if (!inBattle() || damage <= 0) return;
      // Freeze at what's on screen right now (the server's new HP arrives right after this event).
      const current = shownHp(s(), target);
      if (current === null) return;
      s().setHeldHp(target, current);
      const hit: PendingHit = { damage, cancelFailsafe: () => {} };
      hit.cancelFailsafe = schedule(() => {
        if (pending[target][0] === hit) impact(target);
      }, MAX_HOLD_MS);
      pending[target].push(hit);
    },
    onImpact: impact,
    reset,
  };
}
