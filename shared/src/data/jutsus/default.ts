import type { Jutsu } from "../../types";

export const DEFAULT_JUTSU: readonly Jutsu[] = [
  {
    id: "kunai_throw",
    name: "Kunai Throw",
    romaji: "Kunai",
    element: "none",
    signs: ["tiger", "boar"],
    chakraCost: 5,
    power: 15,
    cooldownMs: 1000,
    effect: "kunai",
  },
  {
    id: "shuriken_barrage",
    name: "Shuriken Barrage",
    romaji: "Shuriken",
    element: "none",
    signs: ["dog", "boar", "tiger"],
    chakraCost: 15,
    power: 25,
    cooldownMs: 2500,
    effect: "shuriken",
  },
  {
    id: "substitution",
    name: "Substitution Jutsu",
    romaji: "Kawarimi no Jutsu",
    element: "none",
    signs: ["ram", "boar", "ox", "dog", "snake"],
    chakraCost: 15,
    power: 0,
    cooldownMs: 5000,
    effect: "substitution",
    // Swap with a log at the last moment: most of the next hit misses.
    guard: { reduction: 0.8, durationMs: 1200 },
  },
];
