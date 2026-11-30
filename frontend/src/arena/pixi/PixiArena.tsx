// Mounts the PixiJS ArenaScene and feeds it from the store. React renders this once per battle;
// everything per-frame happens inside the scene.
import { opponentMaxHp, opponentName, type Stage } from "@naruto/shared";
import { useEffect, useRef } from "react";
import { gameStore, useGame } from "../../store/gameStore";
import { ArenaScene, SCENE_HEIGHT, SCENE_WIDTH } from "./ArenaScene";

export function PixiArena({ stage }: { stage: Stage }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerCharacterId = useGame((s) => s.character?.id ?? null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let scene: ArenaScene | null = null;
    let unsubscribe: (() => void) | null = null;
    let disposed = false;
    const played = new Set<number>();

    const sync = () => {
      if (!scene) return;
      const state = gameStore.getState();
      const fresh = state.effects.filter((e) => !played.has(e.id));
      for (const effect of fresh) {
        played.add(effect.id);
        scene.playEffect(effect);
      }
      for (const effect of fresh) state.removeEffect(effect.id);
    };

    let lastOpponent = gameStore.getState().opponent;
    const fallbackHp = opponentMaxHp(stage);

    void ArenaScene.create(host, {
      playerCharacterId,
      opponentArtId: stage.opponent.kind === "dummy" ? "dummy" : stage.opponent.characterId,
      opponentName: opponentName(stage),
      opponentIsDummy: stage.opponent.kind === "dummy",
      // "Start!": switches battlePhase → "fighting", which starts the server battle (battleLifecycle).
      onStart: () => {
        if (!disposed) gameStore.getState().startFighting();
      },
    }).then((created) => {
      if (disposed) {
        created.destroy(); // unmounted while the renderer was starting (e.g. StrictMode)
        return;
      }
      scene = created;
      scene.setOpponentHp(lastOpponent?.hp ?? fallbackHp, lastOpponent?.maxHp ?? fallbackHp);
      sync();
      let lastSnapshot = gameStore.getState().snapshot;
      unsubscribe = gameStore.subscribe((state) => {
        if (state.opponent !== lastOpponent) {
          lastOpponent = state.opponent;
          scene?.setOpponentHp(state.opponent?.hp ?? fallbackHp, state.opponent?.maxHp ?? fallbackHp);
        }
        if (state.snapshot !== lastSnapshot) {
          lastSnapshot = state.snapshot;
          if (state.snapshot) scene?.setPlayerHp(state.snapshot.hp, state.snapshot.maxHp);
        }
        if (state.effects.some((e) => !played.has(e.id))) sync();
      });
    });

    return () => {
      disposed = true;
      unsubscribe?.();
      scene?.destroy();
    };
  }, [stage, playerCharacterId]);

  return (
    <div
      ref={hostRef}
      className="pixi-arena"
      role="img"
      aria-label={`Battle arena: you vs ${opponentName(stage)}`}
      style={{ aspectRatio: `${SCENE_WIDTH} / ${SCENE_HEIGHT}` }}
    />
  );
}
