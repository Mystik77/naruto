import { describe, expect, it } from "vitest";
import { createGameStore } from "../store/gameStore";
import { MAX_EFFECTS, effectKind } from "./effects";

describe("effectKind", () => {
  it("maps jutsus to arena visuals", () => {
    expect(effectKind("kunai_throw")).toBe("kunai");
    expect(effectKind("shuriken_barrage")).toBe("shuriken");
    expect(effectKind("clone")).toBe("clone");
    expect(effectKind("kage_bunshin")).toBe("clone");
    expect(effectKind("substitution")).toBe("guard");
    expect(effectKind("earth_wall")).toBe("guard");
    expect(effectKind("fireball")).toBe("orb");
    expect(effectKind("unknown")).toBe("orb");
  });
});

describe("store effects", () => {
  const fx = { kind: "kunai" as const, from: "me" as const, damage: 15, counter: false, guarded: false };

  it("adds with unique ids and removes by id", () => {
    const store = createGameStore();
    store.getState().addEffect(fx);
    store.getState().addEffect(fx);
    const [a, b] = store.getState().effects;
    expect(a!.id).not.toBe(b!.id);
    store.getState().removeEffect(a!.id);
    expect(store.getState().effects.map((e) => e.id)).toEqual([b!.id]);
  });

  it("keeps only the newest MAX_EFFECTS", () => {
    const store = createGameStore();
    for (let i = 0; i < MAX_EFFECTS + 3; i++) store.getState().addEffect({ ...fx, damage: i });
    const effects = store.getState().effects;
    expect(effects).toHaveLength(MAX_EFFECTS);
    expect(effects.at(-1)!.damage).toBe(MAX_EFFECTS + 2);
  });
});
