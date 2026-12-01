// Loads arena images, skipping files that don't exist. Two caches work together:
//   1. assetProbe — "does this file exist?" (once per URL per page load)
//   2. PixiJS Assets — the loaded image itself, reused by later battles
import { Assets, type Texture } from "pixi.js";
import { isAvailable } from "../assetProbe";
import { SPRITE_STATES, backgroundCandidates, fxCandidates, spriteCandidates, type SpriteState } from "../sprites";

/** The first candidate that exists and loads, or null. */
export async function loadFirstTexture(urls: readonly string[]): Promise<Texture | null> {
  for (const url of urls) {
    if (!(await isAvailable(url, "image/"))) continue;
    try {
      return await Assets.load<Texture>(url);
    } catch {
      // broken image — try the next candidate
    }
  }
  return null;
}

export type FighterTextures = Partial<Record<SpriteState, Texture>>;

/** Every state's texture for a character (each already falls back to idle). Empty if there's no art. */
export async function loadFighterTextures(characterId: string): Promise<FighterTextures> {
  const entries = await Promise.all(
    SPRITE_STATES.map(async (state) => [state, await loadFirstTexture(spriteCandidates(characterId, state))] as const),
  );
  const textures: FighterTextures = {};
  for (const [state, texture] of entries) if (texture) textures[state] = texture;
  return textures;
}

export function loadBackgroundTexture(name?: string): Promise<Texture | null> {
  return loadFirstTexture(backgroundCandidates(name));
}

/** Optional effect images by art key (e.g. "kunai" → art-private/fx/kunai.png). Missing keys are left out. */
export async function loadFxTextures(artKeys: Iterable<string>): Promise<Map<string, Texture>> {
  const unique = [...new Set(artKeys)];
  const entries = await Promise.all(
    unique.map(async (key) => [key, await loadFirstTexture(fxCandidates(key))] as const),
  );
  const textures = new Map<string, Texture>();
  for (const [key, texture] of entries) if (texture) textures.set(key, texture);
  return textures;
}
