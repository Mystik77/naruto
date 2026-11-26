// Pure story-screen flow: which screen comes next. No store, no React — easy to test.
import { STAGE_BY_ID } from "@naruto/shared";
import type { Screen } from "../store/screens";

/** Entering a stage: its "before" dialogue, or straight to battle if it has none. */
export function enterStage(stageId: string): Screen {
  const stage = STAGE_BY_ID.get(stageId);
  if (!stage) return { name: "storyMap" };
  return stage.dialogue.before.length ? { name: "dialogue", stageId, phase: "before" } : { name: "battle", stageId };
}

/** Battle finished: a win shows the "after" dialogue (if any) before the result. */
export function afterBattle(stageId: string, won: boolean): Screen {
  const stage = STAGE_BY_ID.get(stageId);
  if (won && stage?.dialogue.after.length) return { name: "dialogue", stageId, phase: "after" };
  return { name: "result", stageId, won };
}

/** Dialogue finished: "before" → battle, "after" → victory result. */
export function afterDialogue(stageId: string, phase: "before" | "after"): Screen {
  return phase === "before" ? { name: "battle", stageId } : { name: "result", stageId, won: true };
}
