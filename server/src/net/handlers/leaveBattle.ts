import { moveMember } from "../../rooms/Room";
import type { HandlerContext } from "./types";

/** Retreat: back to the lobby, healed. No-op if not in a battle. */
export function registerLeaveBattle({ member, lobby }: HandlerContext): void {
  member.socket.on("leaveBattle", () => {
    if (member.room === lobby) return;
    moveMember(member, lobby);
    member.player.reset();
    lobby.sync(member, true);
  });
}
