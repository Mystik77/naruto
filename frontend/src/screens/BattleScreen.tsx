import { STAGE_BY_ID } from "@naruto/shared";
import { Arena } from "../arena/Arena";
import { CameraView } from "../components/CameraView";
import { EventLog } from "../components/EventLog";
import { JutsuList } from "../components/JutsuList";
import { OpponentPanel } from "../components/OpponentPanel";
import { SignTrail } from "../components/SignTrail";
import { ChakraBar, HpBar } from "../components/StatBars";
import { story } from "../services";

/**
 * Story battle vs the computer. The server runs the fight (StoryBattle); entering this screen
 * starts it and leaving (Retreat, or the result) ends it — see net/battleLifecycle.ts.
 */
export function BattleScreen({ stageId }: { stageId: string }) {
  const stage = STAGE_BY_ID.get(stageId);
  if (!stage) return null;

  return (
    <main className="battle">
      <div className="battle-top screen-bar">
        <button type="button" onClick={() => story.openStoryMap()}>
          ← Retreat
        </button>
        <h2 className="screen-title">{stage.title}</h2>
      </div>

      {/* Demo: the 2D arena is shown for the training-dummy stage only, for now. */}
      {stage.opponent.kind === "dummy" ? (
        <div className="battle-view">
          <Arena stage={stage} />
          <CameraView compact />
        </div>
      ) : (
        <CameraView />
      )}

      <aside className="panel">
        <OpponentPanel stage={stage} />

        <section>
          <h2>You</h2>
          <HpBar />
          <ChakraBar />
          <h2>Signs</h2>
          <SignTrail />
          <h2>Jutsus</h2>
          <JutsuList />
          <h2>Log</h2>
          <EventLog />
        </section>

        {import.meta.env.DEV && (
          <section className="dev-tools">
            <h2>Dev: skip battle</h2>
            <button type="button" onClick={() => story.finishBattle(true)}>
              Win
            </button>
            <button type="button" onClick={() => story.finishBattle(false)}>
              Lose
            </button>
          </section>
        )}
      </aside>
    </main>
  );
}
