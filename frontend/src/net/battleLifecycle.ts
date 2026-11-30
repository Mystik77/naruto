// Tells the server when a story battle starts and stops:
// the countdown finishing (battlePhase → "fighting") → startBattle; leaving the battle screen → leaveBattle.
import type { GameState, GameStoreApi } from "../store/gameStore";
import type { GameSocket } from "./socket";

/** Stage id of the battle being fought right now (after the countdown), else null. */
const fightingStage = (s: GameState): string | null =>
  s.screen.name === "battle" && s.battlePhase === "fighting" ? s.screen.stageId : null;

/** Returns an unsubscribe function. */
export function bindBattleLifecycle(store: GameStoreApi, socket: Pick<GameSocket, "emit">): () => void {
  return store.subscribe((state, prev) => {
    const leftBattle = prev.screen.name === "battle" && state.screen !== prev.screen;
    if (leftBattle) {
      socket.emit("leaveBattle");
      state.setOpponent(null);
    }
    const stageId = fightingStage(state);
    if (stageId !== null && (fightingStage(prev) === null || leftBattle)) {
      socket.emit("startBattle", { stageId });
    }
  });
}
