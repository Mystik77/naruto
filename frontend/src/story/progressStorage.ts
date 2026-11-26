// Story progress saved in the browser (localStorage). Swap for a server call once accounts exist.
// Storage can be missing or throw (private mode, blocked site data), so every access is guarded.
import { STAGE_BY_ID } from "@naruto/shared";

const KEY = "jutsu-dojo:story-progress:v1";

type StorageLike = Pick<Storage, "getItem" | "setItem">;

function defaultStorage(): StorageLike | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** Cleared stage ids. Unknown ids (e.g. a stage that was removed) are dropped. */
export function loadProgress(storage: StorageLike | null = defaultStorage()): string[] {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string" && STAGE_BY_ID.has(id))
      : [];
  } catch {
    return [];
  }
}

export function saveProgress(stageIds: readonly string[], storage: StorageLike | null = defaultStorage()): void {
  try {
    storage?.setItem(KEY, JSON.stringify(stageIds));
  } catch {
    // Saving is best-effort; the game still works without it.
  }
}
