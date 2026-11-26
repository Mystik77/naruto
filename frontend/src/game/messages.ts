// Human-readable log lines for server events. Pure, so they're easy to test and tweak.
import { JUTSU_BY_ID, type HitInfo, type ServerToClientEvents } from "@naruto/shared";

type Payload<E extends keyof ServerToClientEvents> = Parameters<ServerToClientEvents[E]>[0];

const nameOf = (jutsuId: string) => JUTSU_BY_ID.get(jutsuId)?.name ?? jutsuId;

/** " (counter!)", " (blocked)" or both. */
function hitTags(hit: HitInfo): string {
  return `${hit.counter ? " (counter!)" : ""}${hit.guarded ? " (blocked)" : ""}`;
}

/**
 * @param otherName who cast it when it wasn't you ("Someone" in the dojo, the opponent's name in a battle)
 */
export function castResolvedMessage(
  p: Payload<"castResolved">,
  myPlayerId: string | undefined,
  otherName = "Someone",
): string {
  const j = JUTSU_BY_ID.get(p.jutsuId);
  const name = j ? `${j.romaji} (${j.name})` : p.jutsuId;
  const who = p.playerId === myPlayerId ? "You" : otherName;
  const fused = p.fusedFrom ? ` (fusion: ${p.fusedFrom.map(nameOf).join(" + ")})` : "";
  return `${who} cast ${name}${fused} — ${p.damage} damage${hitTags(p)}`;
}

export function damagedMessage(p: Payload<"damaged">): string {
  return `Hit by ${nameOf(p.jutsuId)}: -${p.damage} HP${hitTags(p)}${p.knockedOut ? " — knocked out!" : ""}`;
}

export function castRejectedMessage(p: Payload<"castRejected">): string {
  return `${nameOf(p.jutsuId)} failed: ${p.reason}`;
}

export function signRejectedMessage(p: Payload<"signRejected">): string {
  return `${p.sign} rejected: ${p.reason}`;
}
