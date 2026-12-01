// Where the arena looks for images. Pure (no Pixi), so the lookup order is testable.
// See frontend/public/art-private/README.md for the folder layout and image rules.

export type SpriteState = "idle" | "cast" | "hurt" | "ko";

export const SPRITE_STATES: readonly SpriteState[] = ["idle", "cast", "hurt", "ko"];

/** Git-ignored test art (checked first). */
export const ART_PRIVATE = "/art-private";
/** Committed, licensed art. */
export const ART_PUBLIC = "/art";

/**
 * Candidate URLs for one character state, best first:
 * private state → public state → private idle → public idle.
 */
export function spriteCandidates(characterId: string, state: SpriteState): string[] {
  const states: SpriteState[] = state === "idle" ? ["idle"] : [state, "idle"];
  return states.flatMap((s) => [`${ART_PRIVATE}/${characterId}/${s}.png`, `${ART_PUBLIC}/${characterId}/${s}.png`]);
}

export function backgroundCandidates(name = "dojo"): string[] {
  return [`${ART_PRIVATE}/backgrounds/${name}.png`, `${ART_PUBLIC}/backgrounds/${name}.png`];
}

/** Optional effect image for a jutsu's art key (its `effect` field), e.g. fx/kunai.png. */
export function fxCandidates(artKey: string): string[] {
  return [`${ART_PRIVATE}/fx/${artKey}.png`, `${ART_PUBLIC}/fx/${artKey}.png`];
}
