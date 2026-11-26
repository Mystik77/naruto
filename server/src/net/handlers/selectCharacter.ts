import type { HandlerContext } from "./types";

export function registerSelectCharacter({ member, lobby }: HandlerContext): void {
  member.socket.on("selectCharacter", ({ characterId }) => {
    if (typeof characterId !== "string") return;
    // No switching characters mid-battle (it would refill HP).
    if (member.room !== lobby) return;
    member.player.selectCharacter(characterId);
    lobby.sync(member, true);
  });
}
