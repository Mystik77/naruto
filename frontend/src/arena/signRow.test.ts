import { describe, expect, it } from "vitest";
import { createGameStore } from "../store/gameStore";
import { BUBBLE_GAP, BUBBLE_WIDTH, rowChange, rowXs } from "./signRow";

const STEP = BUBBLE_WIDTH + BUBBLE_GAP;

describe("rowXs", () => {
  it("centers the row on the fighter", () => {
    expect(rowXs(1, 300, 0, 680)).toEqual([300]);
    expect(rowXs(2, 300, 0, 680)).toEqual([300 - STEP / 2, 300 + STEP / 2]);
  });

  it("stays inside the scene near the edges", () => {
    const left = rowXs(5, 20, 8, 672);
    expect(left[0]! - BUBBLE_WIDTH / 2).toBe(8);
    const right = rowXs(5, 670, 8, 672);
    expect(right.at(-1)! + BUBBLE_WIDTH / 2).toBe(672);
  });

  it("is empty for no signs", () => {
    expect(rowXs(0, 300, 0, 680)).toEqual([]);
  });
});

describe("rowChange", () => {
  it("detects appended signs", () => {
    expect(rowChange([], ["tiger"])).toEqual({ kind: "append", from: 0 });
    expect(rowChange(["tiger"], ["tiger", "ox"])).toEqual({ kind: "append", from: 1 });
  });

  it("detects a cleared row and no change", () => {
    expect(rowChange(["tiger"], [])).toEqual({ kind: "clear" });
    expect(rowChange([], [])).toEqual({ kind: "none" });
    expect(rowChange(["tiger"], ["tiger"])).toEqual({ kind: "none" });
  });

  it("anything else rebuilds the row (slid past max length, restarted)", () => {
    expect(rowChange(["tiger", "ox"], ["ox", "dog"])).toEqual({ kind: "replace" });
    expect(rowChange(["tiger", "ox"], ["rat"])).toEqual({ kind: "replace" });
  });
});

describe("store: completeSequence", () => {
  it("clears the sequence but keeps the full cast for the arena", () => {
    const store = createGameStore();
    store.getState().setSequence(["tiger"], 100);
    store.getState().completeSequence(["tiger", "ox"], 200);
    expect(store.getState()).toMatchObject({ sequence: [], lastSignAt: 200, castSigns: ["tiger", "ox"] });
  });
});
