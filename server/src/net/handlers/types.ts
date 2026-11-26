import type { Member, Room } from "../../rooms/Room";

/**
 * What every event handler gets: the member who sent the event, and the lobby (dojo)
 * they return to after a battle. The member's current room is `member.room`.
 */
export interface HandlerContext {
  member: Member;
  lobby: Room;
}
