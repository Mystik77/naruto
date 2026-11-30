// Loads arena images, skipping files that don't exist (Vite answers missing public files with index.html,
// so we check the content type first instead of letting Pixi fail on HTML).
import { Assets, type Texture } from "pixi.js";
import { SPRITE_STATES, backgroundCandidates, spriteCandidates, type SpriteState } from "../sprites";

/**
 * Each URL is checked once per page load (states fall back to idle, so idle.png would otherwise be
 * checked four times per battle). Reload the page after adding images.
 */
const imageChecks = new Map<string, Promise<boolean>>();

function isImage(url: string): Promise<boolean> {
  let check = imageChecks.get(url);
  if (!check) {
    check = fetch(url, { method: "HEAD" })
      .then((res) => res.ok && (res.headers.get("content-type") ?? "").startsWith("image/"))
      .catch(() => false);
    imageChecks.set(url, check);
  }
  return check;
}

/** The first candidate that exists and loads, or null. */
export async function loadFirstTexture(urls: readonly string[]): Promise<Texture | null> {
  for (const url of urls) {
    if (!(await isImage(url))) continue;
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
