/** Which screen is showing. App.tsx renders one screen per `name`. */
export type Screen =
  | { name: "menu" }
  | { name: "dojo" }
  | { name: "storyMap" }
  | { name: "dialogue"; stageId: string; phase: "before" | "after" }
  | { name: "battle"; stageId: string }
  | { name: "result"; stageId: string; won: boolean };

/** Screens where you can weave signs (and where the camera is shown). */
export function isPlayScreen(screen: Screen): boolean {
  return screen.name === "dojo" || screen.name === "battle";
}
