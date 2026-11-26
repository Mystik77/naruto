import { beforeEach, describe, expect, it } from "vitest";
import { createGameStore, type GameStoreApi } from "../store/gameStore";
import { bindBattleLifecycle } from "./battleLifecycle";

let store: GameStoreApi;
let emitted: { event: string; payload: unknown }[];

beforeEach(() => {
  store = createGameStore();
  emitted = [];
  bindBattleLifecycle(store, {
    emit: ((event: string, payload?: unknown) => {
      emitted.push({ event, payload });
      return true;
    }) as never,
  });
});

const go = (screen: Parameters<ReturnType<GameStoreApi["getState"]>["navigate"]>[0]) =>
  store.getState().navigate(screen);

describe("battleLifecycle", () => {
  it("entering the battle screen starts the battle", () => {
    go({ name: "battle", stageId: "ch1-2" });
    expect(emitted).toEqual([{ event: "startBattle", payload: { stageId: "ch1-2" } }]);
  });

  it("leaving the battle screen leaves the battle and clears the opponent", () => {
    go({ name: "battle", stageId: "ch1-2" });
    store
      .getState()
      .setOpponent({ characterId: "sakura", hp: 1, maxHp: 90, chakra: 0, maxChakra: 90, knockedOut: false });
    go({ name: "storyMap" });
    expect(emitted.map((e) => e.event)).toEqual(["startBattle", "leaveBattle"]);
    expect(store.getState().opponent).toBeNull();
  });

  it("other store changes and non-battle screens send nothing", () => {
    go({ name: "storyMap" });
    store.getState().addLog("hi");
    go({ name: "dialogue", stageId: "ch1-1", phase: "before" });
    expect(emitted).toEqual([]);
  });
});
