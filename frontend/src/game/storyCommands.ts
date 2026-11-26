// Story-mode navigation actions. Screens call these; the flow rules live in storyFlow.ts.
import { STAGE_BY_ID, isStageUnlocked } from "@naruto/shared";
import type { GameStoreApi } from "../store/gameStore";
import { afterBattle, afterDialogue, enterStage } from "./storyFlow";

export interface StoryCommands {
  openMenu(): void;
  openDojo(): void;
  openStoryMap(): void;
  /** Starts a stage if it's unlocked and a character is picked. Returns false otherwise. */
  startStage(stageId: string): boolean;
  /** The current dialogue ran out of lines. */
  finishDialogue(): void;
  /** The battle ended (from the AI later; from dev buttons for now). */
  finishBattle(won: boolean): void;
}

export function createStoryCommands(store: GameStoreApi): StoryCommands {
  const s = () => store.getState();

  return {
    openMenu: () => s().navigate({ name: "menu" }),
    openDojo: () => s().navigate({ name: "dojo" }),
    openStoryMap: () => s().navigate({ name: "storyMap" }),

    startStage(stageId) {
      const stage = STAGE_BY_ID.get(stageId);
      if (!stage || !s().character || !isStageUnlocked(stage, new Set(s().clearedStages))) return false;
      s().navigate(enterStage(stageId));
      return true;
    },

    finishDialogue() {
      const screen = s().screen;
      if (screen.name !== "dialogue") return;
      s().navigate(afterDialogue(screen.stageId, screen.phase));
    },

    finishBattle(won) {
      const screen = s().screen;
      if (screen.name !== "battle") return;
      if (won) s().clearStage(screen.stageId);
      s().navigate(afterBattle(screen.stageId, won));
    },
  };
}
