import { defineCharacter } from "./define";

export const lee = defineCharacter(
  {
    id: "lee",
    name: "Rock Lee",
    natures: [], // Lee can't use ninjutsu: taijutsu only
    maxHp: 130,
    hpRegenPerSec: 1.5,
    maxChakra: 70, // can't mold chakra well, so his moves are cheap
    chakraRegenPerSec: 14,
  },
  // Signature jutsus — only Rock Lee can cast these.
  [
    {
      id: "konoha_senpu",
      name: "Leaf Hurricane",
      romaji: "Konoha Senpū",
      element: "none",
      signs: ["horse", "dog", "snake"],
      chakraCost: 15,
      power: 35,
      cooldownMs: 2000,
      effect: "konoha_senpu",
    },
    {
      id: "omote_renge",
      name: "Primary Lotus",
      romaji: "Omote Renge",
      element: "none",
      signs: ["dog", "horse", "bird", "ram"],
      chakraCost: 40,
      power: 75,
      cooldownMs: 6000,
      effect: "omote_renge",
    },
  ],
);
