import { STAGES } from "@naruto/shared";
import { story } from "../services";
import { useGame } from "../store/gameStore";

export function MainMenu() {
  const cleared = useGame((s) => s.clearedStages.length);

  return (
    <main className="screen menu">
      <h2 className="screen-title">Jutsu Dojo</h2>
      <p className="screen-subtitle">Weave hand signs. Cast jutsus. Fuse them.</p>
      <div className="menu-buttons">
        <button type="button" className="menu-button primary" onClick={() => story.openStoryMap()}>
          Story
          <small>
            {cleared} / {STAGES.length} stages cleared
          </small>
        </button>
        <button type="button" className="menu-button" onClick={() => story.openDojo()}>
          Dojo
          <small>Free practice with other players</small>
        </button>
      </div>
    </main>
  );
}
