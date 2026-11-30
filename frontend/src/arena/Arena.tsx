// 2D battle view (demo: used for the training-dummy stage). Plain SVG; motion is CSS keyframes
// (see "Arena" in style.css), so React only re-renders when an effect starts or ends.
// The ninja is an original design — no real characters or official art.
import { opponentMaxHp, opponentName, type Stage } from "@naruto/shared";
import { useEffect } from "react";
import { useGame } from "../store/gameStore";
import { EFFECT_DURATION_MS, type ArenaEffect } from "./effects";

/** Where things are in the 680×280 scene. */
const PLAYER_X = 130;
const TARGET_X = 540;
const HAND = { x: 176, y: 170 };
const IMPACT = { x: 532, y: 178 };

function Backdrop() {
  return (
    <g>
      <rect x="0" y="0" width="680" height="280" fill="#2B1E2F" />
      <circle cx="560" cy="96" r="46" fill="#E8874A" />
      <path
        d="M0 170 L90 128 L170 166 L260 120 L350 168 L440 132 L540 170 L620 140 L680 160 L680 212 L0 212 Z"
        fill="#33212F"
      />
      <rect x="0" y="210" width="680" height="70" fill="#5B4636" />
      <rect x="0" y="210" width="680" height="5" fill="#6E5642" />
      <g stroke="#4B392C" strokeWidth="2">
        <line x1="0" y1="245" x2="680" y2="245" />
        <line x1="120" y1="215" x2="108" y2="280" />
        <line x1="270" y1="215" x2="264" y2="280" />
        <line x1="420" y1="215" x2="426" y2="280" />
        <line x1="580" y1="215" x2="592" y2="280" />
      </g>
    </g>
  );
}

/** Original "academy ninja" design: blue outfit, plain headband. */
function Ninja({ x = PLAYER_X, opacity = 1 }: { x?: number; opacity?: number }) {
  const dx = x - PLAYER_X;
  return (
    <g transform={`translate(${dx} 0)`} opacity={opacity}>
      <ellipse cx="130" cy="232" rx="36" ry="7" fill="#3E2F24" />
      <rect x="112" y="160" width="36" height="58" rx="10" fill="#2F4F6E" />
      <rect x="116" y="212" width="12" height="20" rx="4" fill="#24384E" />
      <rect x="132" y="212" width="12" height="20" rx="4" fill="#24384E" />
      <circle cx="130" cy="142" r="20" fill="#F1C9A5" />
      <path d="M112 136 Q114 118 130 118 Q146 118 148 134 L140 128 L132 134 L124 127 L116 134 Z" fill="#3A2A22" />
      <rect x="108" y="130" width="44" height="9" rx="3" fill="#8FA3B5" />
      <rect x="124" y="131" width="12" height="7" rx="2" fill="#C9D4DD" />
      <path d="M110 134 L96 146 L108 140 Z" fill="#8FA3B5" />
      <circle cx="138" cy="144" r="2.5" fill="#2B1E2F" />
      <path d="M148 174 L172 166" stroke="#F1C9A5" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M114 176 L102 190" stroke="#F1C9A5" strokeWidth="8" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Dummy({ hitKey, down }: { hitKey: number; down: boolean }) {
  return (
    <g key={down ? "down" : `hit-${hitKey}`} className={down ? "dummy-down" : hitKey ? "dummy-hit" : undefined}>
      <rect x={TARGET_X - 4} y="150" width="8" height="82" fill="#8A6A4A" />
      <rect x={TARGET_X - 34} y="166" width="68" height="8" rx="3" fill="#8A6A4A" />
      <ellipse cx={TARGET_X} cy="182" rx="24" ry="30" fill="#C9A66B" />
      <path
        d={`M${TARGET_X - 22} 170 L${TARGET_X + 22} 170 M${TARGET_X - 24} 194 L${TARGET_X + 24} 194`}
        stroke="#8A6A4A"
        strokeWidth="2"
        fill="none"
      />
      <circle cx={TARGET_X} cy="182" r="11" fill="none" stroke="#C0392B" strokeWidth="4" />
      <circle cx={TARGET_X} cy="182" r="3" fill="#C0392B" />
      <circle cx={TARGET_X} cy="132" r="16" fill="#C9A66B" />
      <path
        d={`M${TARGET_X - 6} 130 l4 4 m0 -4 l-4 4 M${TARGET_X + 3} 130 l4 4 m0 -4 l-4 4`}
        stroke="#5B4636"
        strokeWidth="2"
      />
    </g>
  );
}

function TargetHpBar({ stage }: { stage: Stage }) {
  const fallback = opponentMaxHp(stage);
  const hp = useGame((s) => s.opponent?.hp ?? fallback);
  const maxHp = useGame((s) => s.opponent?.maxHp ?? fallback);
  const width = maxHp > 0 ? (120 * Math.max(0, hp)) / maxHp : 0;
  return (
    <g>
      <text x={TARGET_X} y="78" textAnchor="middle" className="arena-label">
        {opponentName(stage)}
      </text>
      <rect x={TARGET_X - 60} y="86" width="120" height="10" rx="5" fill="#1A1219" />
      <rect x={TARGET_X - 60} y="86" width={width} height="10" rx="5" fill="#E5533D" className="arena-hp" />
      <text x={TARGET_X} y="112" textAnchor="middle" className="arena-small">
        {Math.max(0, hp)} / {maxHp}
      </text>
    </g>
  );
}

function Projectile({ kind }: { kind: ArenaEffect["kind"] }) {
  if (kind === "kunai") {
    return (
      <g className="fx-fly">
        <path d={`M${HAND.x} ${HAND.y} l26 -4 l8 4 l-8 4 z`} fill="#C9D4DD" />
        <rect x={HAND.x - 10} y={HAND.y - 2} width="12" height="4" fill="#3A2A22" />
      </g>
    );
  }
  if (kind === "shuriken") {
    return (
      <g className="fx-fly">
        <g className="fx-spin">
          <path
            d={`M${HAND.x} ${HAND.y - 12} L${HAND.x + 4} ${HAND.y - 4} L${HAND.x + 12} ${HAND.y} L${HAND.x + 4} ${HAND.y + 4} L${HAND.x} ${HAND.y + 12} L${HAND.x - 4} ${HAND.y + 4} L${HAND.x - 12} ${HAND.y} L${HAND.x - 4} ${HAND.y - 4} Z`}
            fill="#C9D4DD"
          />
          <circle cx={HAND.x} cy={HAND.y} r="2.5" fill="#2B1E2F" />
        </g>
      </g>
    );
  }
  return (
    <g className="fx-fly">
      <circle cx={HAND.x + 6} cy={HAND.y} r="14" fill="#3AA0FF" opacity="0.5" />
      <circle cx={HAND.x + 6} cy={HAND.y} r="8" fill="#BFE0FF" />
    </g>
  );
}

/** One cast: plays its animation, then removes itself from the store. */
function Effect({ effect }: { effect: ArenaEffect }) {
  const removeEffect = useGame((s) => s.removeEffect);
  useEffect(() => {
    const timer = setTimeout(() => removeEffect(effect.id), EFFECT_DURATION_MS);
    return () => clearTimeout(timer);
  }, [effect.id, removeEffect]);

  if (effect.kind === "guard") {
    return (
      <circle
        cx={PLAYER_X}
        cy="178"
        r="62"
        fill="#8A6A4A"
        fillOpacity="0.25"
        stroke="#C9A66B"
        strokeWidth="3"
        className="fx-guard"
      />
    );
  }
  if (effect.kind === "clone") {
    return (
      <g className="fx-clone">
        <Ninja opacity={0.55} />
      </g>
    );
  }

  const tags = [effect.counter && "counter!", effect.guarded && "blocked"].filter(Boolean).join(" · ");
  return (
    <g>
      <Projectile kind={effect.kind} />
      {effect.damage > 0 && (
        <>
          <circle cx={IMPACT.x} cy={IMPACT.y} r="22" fill="#FCE3A8" className="fx-impact" />
          <text x={IMPACT.x + 34} y="160" textAnchor="start" className="fx-dmg arena-dmg">
            −{effect.damage}
            {tags && <tspan className="arena-tag"> {tags}</tspan>}
          </text>
        </>
      )}
    </g>
  );
}

export function Arena({ stage }: { stage: Stage }) {
  const effects = useGame((s) => s.effects);
  const down = useGame((s) => s.opponent !== null && s.opponent.hp <= 0);
  // Restart the shake animation on every new damaging hit.
  const lastHit = [...effects].reverse().find((e) => e.from === "me" && e.damage > 0)?.id ?? 0;

  return (
    <svg className="arena" viewBox="0 0 680 280" role="img" aria-label={`Battle arena: you vs ${opponentName(stage)}`}>
      <Backdrop />
      <TargetHpBar stage={stage} />
      <Dummy hitKey={lastHit} down={down} />
      <Ninja />
      {effects.map((e) => (
        <Effect key={e.id} effect={e} />
      ))}
    </svg>
  );
}
