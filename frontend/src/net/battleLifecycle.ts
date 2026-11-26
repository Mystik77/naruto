// Tells the server when a story battle starts and stops, based on which screen is showing:
// entering the battle screen → startBattle, leaving it (retreat, result) → leaveBattle.
import type { GameStoreApi } from "../store/gameStore";
import type { Screen } from "../store/screens";
import type { GameSocket } from "./socket";

const battleId = (screen: Screen): string | null => (screen.name === "battle" ? screen.stageId : null);

/** Returns an unsubscribe function. */
export function bindBattleLifecycle(store: GameStoreApi, socket: Pick<GameSocket, "emit">): () => void {
  return store.subscribe((state, prev) => {
    const was = battleId(prev.screen);
    const is = battleId(state.screen);
    if (was === is && state.screen === prev.screen) return;
    if (was !== null) {
      socket.emit("leaveBattle");
      state.setOpponent(null);
    }
    if (is !== null) socket.emit("startBattle", { stageId: is });
  });
}
