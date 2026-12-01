// A cast queued for the arena to animate. Which visual it gets is decided by the scene via
// vfx/registry.ts (resolveVfx), so this stays plain data from the server event.

/** Who cast it, from the arena's point of view. */
export type EffectSide = "me" | "opponent";

export interface ArenaEffect {
  id: number;
  /** The jutsu that was cast (fused jutsu id for fusions). */
  jutsuId: string;
  from: EffectSide;
  damage: number;
  counter: boolean;
  guarded: boolean;
}

/** Max effects kept at once (older ones drop). */
export const MAX_EFFECTS = 8;
