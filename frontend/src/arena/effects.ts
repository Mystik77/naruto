// What the 2D arena draws for a cast. Pure — maps jutsu data to a visual kind.
import { JUTSU_BY_ID } from "@naruto/shared";

export type EffectKind = "kunai" | "shuriken" | "orb" | "guard" | "clone";

/** Who cast it, from the arena's point of view. */
export type EffectSide = "me" | "opponent";

export interface ArenaEffect {
  id: number;
  kind: EffectKind;
  from: EffectSide;
  damage: number;
  counter: boolean;
  guarded: boolean;
}

/** How long one effect stays on screen (fly + impact + damage popup). */
export const EFFECT_DURATION_MS = 1200;

/** Max effects kept at once (older ones drop). */
export const MAX_EFFECTS = 8;

export function effectKind(jutsuId: string): EffectKind {
  const jutsu = JUTSU_BY_ID.get(jutsuId);
  if (!jutsu) return "orb";
  if (jutsu.effect === "kunai") return "kunai";
  if (jutsu.effect === "shuriken") return "shuriken";
  if (jutsu.effect === "clone" || jutsu.effect === "kage_bunshin") return "clone";
  if (jutsu.guard) return "guard";
  return "orb";
}
