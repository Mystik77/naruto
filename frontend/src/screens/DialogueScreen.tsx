import { STAGE_BY_ID } from "@naruto/shared";
import { useEffect, useState } from "react";
import { story } from "../services";

/** Shows a stage's dialogue one line at a time. Click, Enter or Space to continue. */
export function DialogueScreen({ stageId, phase }: { stageId: string; phase: "before" | "after" }) {
  const stage = STAGE_BY_ID.get(stageId);
  const lines = stage?.dialogue[phase] ?? [];
  const [index, setIndex] = useState(0);
  const line = lines[index];
  const isLast = index >= lines.length - 1;

  const advance = () => {
    if (isLast) story.finishDialogue();
    else setIndex((i) => i + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      if (isLast) story.finishDialogue();
      else setIndex((i) => i + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isLast]);

  if (!stage || !line) return null;

  return (
    <main className="screen dialogue">
      <p className="dialogue-stage">{stage.title}</p>
      <button type="button" className="dialogue-box" onClick={advance}>
        <span className="dialogue-speaker">{line.speaker}</span>
        <span className="dialogue-text">{line.text}</span>
        <span className="dialogue-hint">
          {index + 1} / {lines.length} · {isLast ? (phase === "before" ? "Fight!" : "Continue") : "Next"} (Enter)
        </span>
      </button>
      <button type="button" className="link-button" onClick={() => story.finishDialogue()}>
        Skip
      </button>
    </main>
  );
}
