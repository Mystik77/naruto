import { CHARACTERS, ELEMENT_ROMAJI, stageUnlockingCharacter, unlockedCharacterIds } from "@naruto/shared";
import { useMemo } from "react";
import { commands } from "../services";
import { useGame } from "../store/gameStore";

/** Every character; locked ones are greyed out and say which story stage unlocks them. */
export function CharacterPicker() {
  const selectedId = useGame((s) => s.character?.id);
  const cleared = useGame((s) => s.clearedStages);
  const unlocked = useMemo(() => unlockedCharacterIds(new Set(cleared)), [cleared]);

  return (
    <div className="characters">
      {CHARACTERS.map((c) => {
        const isUnlocked = unlocked.has(c.id);
        const unlockStage = isUnlocked ? undefined : stageUnlockingCharacter(c.id);
        return (
          <button
            key={c.id}
            type="button"
            disabled={!isUnlocked}
            className={
              [c.id === selectedId && "selected", !isUnlocked && "locked"].filter(Boolean).join(" ") || undefined
            }
            onClick={() => commands.selectCharacter(c)}
          >
            <strong>
              {!isUnlocked && "🔒 "}
              {c.name}
            </strong>
            {isUnlocked ? (
              <>
                <small>{c.natures.map((n) => ELEMENT_ROMAJI[n]).join(" · ") || "No element — basics only"}</small>
                <small>
                  {c.maxHp} HP · {c.maxChakra} chakra
                </small>
              </>
            ) : (
              <small>{unlockStage ? `Beat them in "${unlockStage.title}"` : "Locked"}</small>
            )}
          </button>
        );
      })}
    </div>
  );
}
