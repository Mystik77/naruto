import { defineCharacter } from "./define";

// The starter character every new player has. No chakra nature, so no elemental jutsus —
// only the basics every academy student learns (plus Clone Jutsu, which anyone can use).
export const genin = defineCharacter(
  {
    id: "genin",
    name: "Academy Ninja",
    natures: [],
    maxHp: 100,
    hpRegenPerSec: 1.5,
    maxChakra: 80,
    chakraRegenPerSec: 12,
  },
  // Basic techniques — only the Academy Ninja has these.
  [
    {
      id: "kunai_throw",
      name: "Kunai Throw",
      romaji: "Kunai",
      element: "none",
      signs: ["tiger", "ox"],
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
  ],
);
