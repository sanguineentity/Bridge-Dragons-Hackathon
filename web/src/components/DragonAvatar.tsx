import { useId, type CSSProperties } from "react";
import { DRAGON_PORTRAITS, LEDGER_STAR_URL } from "../data/mockData";

export type DragonAvatarSeatId =
  | "emberwatch"
  | "aetherwing"
  | "ironmaw"
  | "verdantcoil"
  | "the-ledger";

export type DragonAvatarVariant = "card" | "inspector" | "hub" | "mini" | "showcase";

export type DragonAvatarReaction =
  | "idle"
  | "awakening"
  | "summoning"
  | "ring-of-fire"
  | "forge-beam"
  | "zen-celebration";

export interface DragonAvatarProps {
  seatId: DragonAvatarSeatId;
  variant?: DragonAvatarVariant;
  reaction?: DragonAvatarReaction;
  selected?: boolean;
  alt?: string;
  accentHex?: string;
  rosterBadge?: string;
  className?: string;
}

const SEAT_DEFAULTS: Record<
  DragonAvatarSeatId,
  { accentHex: string; secondaryHex: string; alt: string }
> = {
  emberwatch: {
    accentHex: "#E5A16F",
    secondaryHex: "#FFF0D4",
    alt: "Emberwatch — Fire & Signals dragon portrait",
  },
  aetherwing: {
    accentHex: "#99D8EB",
    secondaryHex: "#A7E2F4",
    alt: "Aetherwing — Aether & Priorities dragon portrait",
  },
  ironmaw: {
    accentHex: "#E0B978",
    secondaryHex: "#92D4E8",
    alt: "Ironmaw — Forge & Outcomes dragon portrait",
  },
  verdantcoil: {
    accentHex: "#ACC88C",
    secondaryHex: "#E0B978",
    alt: "Verdantcoil — Verdant & Lessons dragon portrait",
  },
  "the-ledger": {
    accentHex: "#E0B978",
    secondaryHex: "#6DBFD9",
    alt: "The Ledger — Shepherd #10 live API and MCP watchdog emblem",
  },
};

export function DragonAvatar({
  seatId,
  variant = "card",
  reaction = "idle",
  selected = false,
  alt,
  accentHex,
  rosterBadge,
  className,
}: DragonAvatarProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");

  const defaults = SEAT_DEFAULTS[seatId];
  const resolvedAccent = accentHex ?? defaults.accentHex;
  const resolvedAlt = alt ?? defaults.alt;
  const isLedger = seatId === "the-ledger";
  const imageSrc = isLedger ? LEDGER_STAR_URL : DRAGON_PORTRAITS[seatId];

  const rootClasses = [
    "dragon-avatar",
    `dragon-avatar--${seatId}`,
    `dragon-avatar--${variant}`,
    `dragon-avatar--reaction-${reaction}`,
    selected ? "is-selected" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const styleVars = {
    "--dragon-avatar-accent": resolvedAccent,
    "--dragon-avatar-secondary": defaults.secondaryHex,
  } as CSSProperties;

  const isCircularVariant = variant === "hub" || variant === "mini";
  const svgPreserveAspect = isCircularVariant ? "xMidYMid slice" : "xMidYMid meet";

  return (
    <div
      className={rootClasses}
      data-seat={seatId}
      data-variant={variant}
      data-reaction={reaction}
      data-selected={selected ? "true" : "false"}
      style={styleVars}
    >
      {/* Ambient radial elemental aura (opacity + transform only) */}
      <span className="dragon-avatar__aura" aria-hidden="true" />

      {/* Main animated portrait / emblem stage */}
      <div className="dragon-avatar__stage">
        <img
          src={imageSrc}
          alt={resolvedAlt}
          className={`dragon-avatar__img ${isLedger ? "is-ledger-emblem" : ""}`}
          draggable={false}
        />

        {/* Elemental iris / specular glint sweep */}
        <span className="dragon-avatar__glint" aria-hidden="true" />
        <span className="dragon-avatar__iris" aria-hidden="true" />
      </div>

      {/* Reaction flare / dual-sweep sheen layer */}
      <span className="dragon-avatar__reaction-sheen" aria-hidden="true" />

      {/* GPU-composited inline SVG elemental + reaction overlay rig */}
      <svg
        className="dragon-avatar__svg"
        viewBox="0 0 160 100"
        preserveAspectRatio={svgPreserveAspect}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-radar-sweep`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={resolvedAccent} stopOpacity="0.46" />
            <stop offset="55%" stopColor="#6DBFD9" stopOpacity="0.18" />
            <stop offset="100%" stopColor={resolvedAccent} stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`${uid}-forge-beam`} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#E0B978" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#FFF0D4" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#99D8EB" stopOpacity="0.88" />
          </linearGradient>

          <linearGradient id={`${uid}-summon-arc`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E0B978" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#FFF0D4" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#92D4E8" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* 1. Seat-specific elemental SVG expressions */}
        {seatId === "emberwatch" && (
          <g className="dragon-svg-elemental dragon-svg-embers">
            <circle className="ember-mote ember-mote--1" cx="40" cy="86" r="1.8" fill="#E5A16F" />
            <circle className="ember-mote ember-mote--2" cx="58" cy="92" r="1.3" fill="#FFF0D4" />
            <circle className="ember-mote ember-mote--3" cx="80" cy="89" r="1.6" fill="#E5A16F" />
            <circle className="ember-mote ember-mote--4" cx="102" cy="94" r="1.4" fill="#E6B673" />
            <circle className="ember-mote ember-mote--5" cx="120" cy="87" r="1.9" fill="#FFF0D4" />
            <path
              className="ember-crest-arc"
              d="M 34 84 Q 80 68 126 84"
              fill="none"
              stroke="#E5A16F"
              strokeWidth="1.1"
              strokeDasharray="6 8"
              opacity="0.45"
            />
          </g>
        )}

        {seatId === "aetherwing" && (
          <g className="dragon-svg-elemental dragon-svg-wind">
            <ellipse
              className="aether-halo aether-halo--outer"
              cx="80"
              cy="50"
              rx="64"
              ry="38"
              fill="none"
              stroke="#99D8EB"
              strokeWidth="1.1"
              strokeDasharray="24 14 8 14"
              opacity="0.42"
            />
            <path
              className="aether-wind-stream aether-wind-stream--top"
              d="M 10 24 Q 56 8 112 20 T 152 16"
              fill="none"
              stroke="#A7E2F4"
              strokeWidth="1.15"
              strokeDasharray="18 22"
              strokeLinecap="round"
              opacity="0.52"
            />
            <path
              className="aether-wind-stream aether-wind-stream--bot"
              d="M 8 78 Q 52 90 104 76 T 150 82"
              fill="none"
              stroke="#99D8EB"
              strokeWidth="1.05"
              strokeDasharray="14 20"
              strokeLinecap="round"
              opacity="0.44"
            />
          </g>
        )}

        {seatId === "ironmaw" && (
          <g className="dragon-svg-elemental dragon-svg-forge">
            <circle
              className="forge-orbital forge-orbital--ticks"
              cx="80"
              cy="50"
              r="41"
              fill="none"
              stroke="#E0B978"
              strokeWidth="2.2"
              strokeDasharray="2 7.2"
              opacity="0.55"
            />
            <circle
              className="forge-orbital forge-orbital--inner"
              cx="80"
              cy="50"
              r="34"
              fill="none"
              stroke="#BD8952"
              strokeWidth="1"
              strokeDasharray="12 8"
              opacity="0.45"
            />
            <path
              className="forge-bracket"
              d="M 14 22 L 14 10 L 26 10 M 134 10 L 146 10 L 146 22 M 14 78 L 14 90 L 26 90 M 134 90 L 146 90 L 146 78"
              fill="none"
              stroke="#E0B978"
              strokeWidth="1.35"
              opacity="0.62"
            />
          </g>
        )}

        {seatId === "verdantcoil" && (
          <g className="dragon-svg-elemental dragon-svg-verdant">
            <circle
              className="verdant-ripple verdant-ripple--1"
              cx="80"
              cy="50"
              r="34"
              fill="none"
              stroke="#ACC88C"
              strokeWidth="1.2"
              opacity="0.48"
            />
            <circle
              className="verdant-ripple verdant-ripple--2"
              cx="80"
              cy="50"
              r="43"
              fill="none"
              stroke="#ACC88C"
              strokeWidth="1"
              strokeDasharray="10 6"
              opacity="0.34"
            />
            <path
              className="verdant-leaf-arc verdant-leaf-arc--left"
              d="M 20 74 C 14 54, 24 30, 42 18"
              fill="none"
              stroke="#ACC88C"
              strokeWidth="1.25"
              strokeDasharray="14 10"
              strokeLinecap="round"
              opacity="0.55"
            />
            <path
              className="verdant-leaf-arc verdant-leaf-arc--right"
              d="M 140 26 C 146 46, 136 70, 118 82"
              fill="none"
              stroke="#ACC88C"
              strokeWidth="1.25"
              strokeDasharray="14 10"
              strokeLinecap="round"
              opacity="0.55"
            />
          </g>
        )}

        {isLedger && (
          <g className="dragon-svg-elemental dragon-svg-ledger">
            <circle
              className="ledger-pulse-ring ledger-pulse-ring--1"
              cx="80"
              cy="50"
              r="32"
              fill="none"
              stroke="#E0B978"
              strokeWidth="1.15"
              opacity="0.5"
            />
            <circle
              className="ledger-pulse-ring ledger-pulse-ring--2"
              cx="80"
              cy="50"
              r="42"
              fill="none"
              stroke="#6DBFD9"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.45"
            />
            <circle
              className="ledger-compass-dial"
              cx="80"
              cy="50"
              r="45"
              fill="none"
              stroke="#E0B978"
              strokeWidth="1.5"
              strokeDasharray="2 9.75"
              opacity="0.6"
            />
            {/* Rotating watchdog radar sweep sector */}
            <g className="ledger-radar-sweep">
              <path
                d="M 80 50 L 80 6 A 44 44 0 0 1 118 28 Z"
                fill={`url(#${uid}-radar-sweep)`}
              />
              <line
                x1="80"
                y1="50"
                x2="80"
                y2="6"
                stroke="#A7E2F4"
                strokeWidth="1.2"
                opacity="0.72"
              />
            </g>
          </g>
        )}

        {/* 2. Reaction-state SVG overlays */}
        {reaction === "awakening" && (
          <g className="dragon-svg-reaction dragon-svg-reaction--awakening">
            <circle
              className="reaction-awakening-ring"
              cx="80"
              cy="50"
              r="38"
              fill="none"
              stroke={resolvedAccent}
              strokeWidth="1.6"
              strokeDasharray="18 8"
            />
            <path
              className="reaction-awakening-rays"
              d="M 80 4 L 80 14 M 80 86 L 80 96 M 24 50 L 34 50 M 126 50 L 136 50"
              stroke="#FFF0D4"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        )}

        {reaction === "summoning" && (
          <g className="dragon-svg-reaction dragon-svg-reaction--summoning">
            <circle
              className="reaction-summon-rune-outer"
              cx="80"
              cy="50"
              r="43"
              fill="none"
              stroke={`url(#${uid}-summon-arc)`}
              strokeWidth="1.8"
              strokeDasharray="10 6 3 6"
            />
            <polygon
              className="reaction-summon-hex"
              points="80,12 113,31 113,69 80,88 47,69 47,31"
              fill="none"
              stroke="#92D4E8"
              strokeWidth="1.15"
              strokeDasharray="12 6"
              opacity="0.78"
            />
          </g>
        )}

        {reaction === "ring-of-fire" && (
          <g className="dragon-svg-reaction dragon-svg-reaction--ring-of-fire">
            <circle
              className="reaction-rof-outer"
              cx="80"
              cy="50"
              r="44"
              fill="none"
              stroke="#AC2646"
              strokeWidth="2.4"
              strokeDasharray="14 6"
            />
            <circle
              className="reaction-rof-inner"
              cx="80"
              cy="50"
              r="38"
              fill="none"
              stroke="#E5A16F"
              strokeWidth="1.8"
              strokeDasharray="8 6"
            />
          </g>
        )}

        {reaction === "forge-beam" && (
          <g className="dragon-svg-reaction dragon-svg-reaction--forge-beam">
            <circle
              className="reaction-forge-arc-outer"
              cx="80"
              cy="50"
              r="44"
              fill="none"
              stroke={`url(#${uid}-forge-beam)`}
              strokeWidth="2.2"
              strokeDasharray="28 10 10 10"
              strokeLinecap="round"
            />
            <path
              className="reaction-forge-beam-sweep"
              d="M 16 84 Q 80 12 144 84"
              fill="none"
              stroke="#A7E2F4"
              strokeWidth="1.6"
              strokeDasharray="22 14"
              strokeLinecap="round"
            />
          </g>
        )}

        {reaction === "zen-celebration" && (
          <g className="dragon-svg-reaction dragon-svg-reaction--zen">
            <circle
              className="reaction-zen-halo-outer"
              cx="80"
              cy="50"
              r="44"
              fill="none"
              stroke="#ACC88C"
              strokeWidth="1.6"
              strokeDasharray="18 6"
            />
            <circle
              className="reaction-zen-halo-inner"
              cx="80"
              cy="50"
              r="37"
              fill="none"
              stroke="#E0B978"
              strokeWidth="1.4"
            />
            <circle className="zen-spark zen-spark--1" cx="46" cy="22" r="1.8" fill="#E0B978" />
            <circle className="zen-spark zen-spark--2" cx="114" cy="22" r="1.8" fill="#ACC88C" />
            <circle className="zen-spark zen-spark--3" cx="46" cy="78" r="1.6" fill="#ACC88C" />
            <circle className="zen-spark zen-spark--4" cx="114" cy="78" r="1.6" fill="#E0B978" />
          </g>
        )}
      </svg>

      {/* Crisp accent border frame & selection reticle */}
      <span className="dragon-avatar__frame" aria-hidden="true" />

      {rosterBadge && <span className="dragon-avatar__badge">{rosterBadge}</span>}
    </div>
  );
}
