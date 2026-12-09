import { defineCharacter } from "./define";

export const itachi = defineCharacter(
  {
    id: "itachi",
    name: "Itachi Uchiha",
    natures: ["fire", "water", "wind"],
    maxHp: 90,
    hpRegenPerSec: 1,
    maxChakra: 95,
    chakraRegenPerSec: 9,
  },
  [
    {
      id: "suiryudan",
      name: "Water Release: Water Dragon Bullet",
      romaji: "Suiton: Suiryūdan no Jutsu",
      element: "water",
      signs: ["tiger", "ox", "dragon", "hare", "bird"],
      chakraCost: 35,
      power: 55,
      cooldownMs: 4000,
      effect: "suiryudan",
    },
  ],
);
