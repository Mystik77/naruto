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
  // genin does not have special jutsu or any elemental common jutsu
  //so leave array as empty
  [],
);
