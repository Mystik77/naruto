import type { Chapter } from "../../types";

// Chapter 1 teaches the basics one idea per stage, and every win unlocks the character you beat.
// New players start as the Academy Ninja. Dialogue is placeholder — rewrite freely.
export const chapter1: Chapter = {
  id: "ch1",
  title: "Chapter 1 — The Academy",
  stages: [
    {
      id: "ch1-1",
      title: "First Signs",
      description: "A training dummy. It won't fight back — practise weaving signs.",
      opponent: { kind: "dummy", name: "Training Dummy", maxHp: 60 },
      ai: { signMs: 0, mistakeChance: 0, smartness: 0, passive: true },
      dialogue: {
        before: [
          { speaker: "Instructor", text: "Every jutsu starts with your hands. Weave the signs cleanly." },
          { speaker: "Instructor", text: "Throw a kunai: Tiger, Ox. Then try Shuriken Barrage: Dog, Boar, Tiger." },
        ],
        after: [{ speaker: "Instructor", text: "Not bad. Your hands are faster than I expected." }],
      },
      requires: [],
    },
    {
      id: "ch1-2",
      title: "Sparring Partner",
      description: "Sakura is careful and heals quickly. Learn to keep up the pressure.",
      opponent: { kind: "character", characterId: "sakura" },
      ai: { signMs: 700, mistakeChance: 0.25, smartness: 0.2 },
      dialogue: {
        before: [
          { speaker: "Sakura", text: "Don't hold back just because it's practice!" },
          { speaker: "Instructor", text: "Watch her hands. If you can read the signs, you can see the attack coming." },
        ],
        after: [{ speaker: "Sakura", text: "Okay, okay — you win this one. Next time I won't go easy." }],
      },
      requires: ["ch1-1"],
      rewards: { unlockCharacter: "sakura" },
    },
    {
      id: "ch1-3",
      title: "Knucklehead",
      description: "Naruto has more chakra than anyone and never gives up. Don't let the fight drag on.",
      opponent: { kind: "character", characterId: "naruto" },
      ai: { signMs: 600, mistakeChance: 0.2, smartness: 0.35 },
      dialogue: {
        before: [
          { speaker: "Naruto", text: "I'm not losing to anyone today!" },
          { speaker: "Instructor", text: "He can keep casting all day. Use Substitution when a big attack is coming." },
        ],
        after: [{ speaker: "Naruto", text: "Ugh! Next time I'll win for sure!" }],
      },
      requires: ["ch1-2"],
      rewards: { unlockCharacter: "naruto" },
    },
    {
      id: "ch1-4",
      title: "Rival",
      description: "Sasuke uses fire and lightning. Counter his element before he counters yours.",
      opponent: { kind: "character", characterId: "sasuke" },
      ai: { signMs: 500, mistakeChance: 0.12, smartness: 0.5 },
      dialogue: {
        before: [
          { speaker: "Sasuke", text: "You've been practising. Let's see if it's enough." },
          { speaker: "Instructor", text: "Fire beats wind. Water beats fire. Know your counters." },
        ],
        after: [{ speaker: "Sasuke", text: "…Fine. But this isn't over." }],
      },
      requires: ["ch1-3"],
      rewards: { unlockCharacter: "sasuke" },
    },
    {
      id: "ch1-5",
      title: "The Sand",
      description: "Gaara hits hard and has a lot of HP. Defend, then strike.",
      opponent: { kind: "character", characterId: "gaara" },
      ai: { signMs: 550, mistakeChance: 0.08, smartness: 0.6 },
      dialogue: {
        before: [
          { speaker: "Gaara", text: "Prove that you exist." },
          { speaker: "Instructor", text: "Don't trade blows with him. Defend when you see sand coming." },
        ],
        after: [{ speaker: "Gaara", text: "…Interesting." }],
      },
      requires: ["ch1-4"],
      rewards: { unlockCharacter: "gaara" },
    },
    {
      id: "ch1-6",
      title: "Final Exam",
      description: "Kakashi knows every element. Use everything you've learned — including fusions.",
      opponent: { kind: "character", characterId: "kakashi" },
      ai: { signMs: 400, mistakeChance: 0.05, smartness: 0.8 },
      dialogue: {
        before: [
          { speaker: "Kakashi", text: "Final exam. Come at me like you mean to win." },
          { speaker: "Instructor", text: "Two casts close together can fuse. Fire and wind make a storm." },
        ],
        after: [
          { speaker: "Kakashi", text: "You pass. Welcome to the real training." },
          { speaker: "Instructor", text: "Chapter 1 complete." },
        ],
      },
      requires: ["ch1-5"],
      rewards: { unlockCharacter: "kakashi" },
    },
    {
      id: "ch1-7",
      title: "Springtime of Youth",
      description: "Can hard work match, or even surpass, natural talent?",
      opponent: { kind: "character", characterId: "lee" },
      ai: { signMs: 400, mistakeChance: 0.2, smartness: 0.3 },
      dialogue: {
        before: [
          { speaker: "Lee", text: "I will beat geniuses with hard work!" },
          { speaker: "Instructor", text: "Rock Lee's question will be answered in this fight." },
        ],
        after: [
          {
            speaker: "Lee",
            text: "A hero is not one that never fails. He is one who gets up again and again never losing sight of his dreams.",
          },
          { speaker: "Instructor", text: "Well done." },
        ],
      },
      requires: ["ch1-2"],
      rewards: { unlockCharacter: "lee" },
    },
    {
      id: "ch1-8",
      title: "Uchiha Prodigy",
      description:
        "Itachi almost never makes a mistake. Watch his hands and counter his element before he counters yours.",
      opponent: { kind: "character", characterId: "itachi" },
      ai: { signMs: 400, mistakeChance: 0.02, smartness: 0.9 },
      dialogue: {
        before: [
          { speaker: "Instructor", text: "Itachi Uchiha. A genius who reads every move before it's made." },
          { speaker: "Itachi", text: "Show me what you've learned. Don't hold back." },
          { speaker: "Instructor", text: "Fire, water, wind: he knows them all. Stay calm and keep your signs clean." },
        ],
        after: [
          { speaker: "Itachi", text: "You've grown stronger. Never stop training." },
          { speaker: "Instructor", text: "Few ninja can say they stood their ground against him. Well done." },
        ],
      },
      requires: ["ch1-7"],
      rewards: { unlockCharacter: "itachi" },
    },
  ],
};
