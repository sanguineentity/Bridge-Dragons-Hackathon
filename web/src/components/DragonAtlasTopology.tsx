import { useState } from "react";
import { FormControlLabel, Switch } from "@mui/material";
import { DRAGON_PORTRAITS, LEDGER_STAR_URL } from "../data/mockData";
import type {
  AtlasSelectionId,
  BridgeCandidate,
  DragonId,
  DragonTopology,
  DsmLink,
  DsmNodeId,
} from "../types";

export interface DragonAtlasTopologyProps {
  topology: DragonTopology;
  selectedDragonId: DragonId;
  showDsmTethers: boolean;
  compact?: boolean;
  ledgerCount: number;
  ledgerMode: "firebase" | "local";
  onSelectDragon: (dragonId: DragonId) => void;
  onToggleDsmTethers: (next: boolean) => void;
  selectedAtlasId?: AtlasSelectionId;
  selectedDsmLinkId?: string | null;
  onSelectDsmLink?: (link: DsmLink | null) => void;
  onSelectLedgerHub?: () => void;
  onSelectHandoff?: (handoffId: string) => void;
  activeBridge?: BridgeCandidate;
}

// Normalized 1000x620 SVG viewBox coordinates placed strictly in open orbital corridors
// around The Ledger (500, 310), clear of the 4 corner dragon cards and handoff pills.
const DSM_NODE_POSITIONS: Record<DsmNodeId, { x: number; y: number; short: string }> = {
  funding: { x: 432, y: 196, short: "Funding" },
  permits: { x: 568, y: 196, short: "Permits" },
  design: { x: 722, y: 310, short: "Design" },
  materials: { x: 568, y: 424, short: "Materials" },
  labor: { x: 432, y: 424, short: "Labor" },
  schedule_weather: { x: 278, y: 310, short: "Schedule/Wx" },
};

function renderDsmPath(
  link: DsmLink,
  isHighlighted: boolean,
  onSelectLink: (link: DsmLink) => void
) {
  const p1 = DSM_NODE_POSITIONS[link.from];
  const p2 = DSM_NODE_POSITIONS[link.to];
  if (!p1 || !p2) return null;

  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const curveShift = link.bidirectional ? 18 : 26;
  const cx = (p1.x + p2.x) / 2 + nx * curveShift;
  const cy = (p1.y + p2.y) / 2 + ny * curveShift;
  const d = `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;

  const stroke = link.surfaceHex;
  const opacity = isHighlighted ? 0.98 : 0.72;
  const strokeWidth = isHighlighted ? 2.8 : 1.9;

  if (link.lineStyle === "double") {
    const offset = 3.2;
    const dA = `M ${p1.x + nx * offset} ${p1.y + ny * offset} Q ${cx + nx * offset} ${
      cy + ny * offset
    } ${p2.x + nx * offset} ${p2.y + ny * offset}`;
    const dB = `M ${p1.x - nx * offset} ${p1.y - ny * offset} Q ${cx - nx * offset} ${
      cy - ny * offset
    } ${p2.x - nx * offset} ${p2.y - ny * offset}`;

    return (
      <g
        key={link.id}
        className="atlas-svg-interactive"
        onClick={() => onSelectLink(link)}
        style={{ cursor: "pointer" }}
      >
        <path
          d={dA}
          fill="none"
          stroke={link.hex}
          strokeWidth={strokeWidth + 0.8}
          opacity={opacity}
        />
        <path d={dB} fill="none" stroke={stroke} strokeWidth={strokeWidth} opacity={opacity} />
      </g>
    );
  }

  const dashArray =
    link.lineStyle === "dotted"
      ? "2 6"
      : link.lineStyle === "dashed"
        ? "8 5"
        : undefined;

  return (
    <g
      key={link.id}
      className="atlas-svg-interactive"
      onClick={() => onSelectLink(link)}
      style={{ cursor: "pointer" }}
    >
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dashArray}
        strokeLinecap="round"
        opacity={opacity}
      />
    </g>
  );
}

export function DragonAtlasTopology({
  topology,
  selectedDragonId,
  showDsmTethers,
  compact = false,
  ledgerCount,
  ledgerMode,
  onSelectDragon,
  onToggleDsmTethers,
  selectedAtlasId,
  selectedDsmLinkId,
  onSelectDsmLink,
  onSelectLedgerHub,
  onSelectHandoff,
  activeBridge,
}: DragonAtlasTopologyProps) {
  const [localSelectedLink, setLocalSelectedLink] = useState<DsmLink | null>(null);
  const [localActiveHandoffId, setLocalActiveHandoffId] = useState<string | null>(null);

  const activeDsmLink =
    selectedDsmLinkId !== undefined
      ? topology.dsmTethers.links.find((l) => l.id === selectedDsmLinkId) ?? null
      : localSelectedLink;

  const coupledDragonIds = new Set<DragonId>();
  if (activeDsmLink) {
    const fromNode = topology.dsmTethers.nodes.find((n) => n.id === activeDsmLink.from);
    const toNode = topology.dsmTethers.nodes.find((n) => n.id === activeDsmLink.to);
    if (fromNode) coupledDragonIds.add(fromNode.atlasDragonId);
    if (toNode) coupledDragonIds.add(toNode.atlasDragonId);
  }

  const handleLinkClick = (link: DsmLink) => {
    const next = activeDsmLink?.id === link.id ? null : link;
    setLocalSelectedLink(next);
    onSelectDsmLink?.(next);
  };

  const handleHandoffClick = (handoffId: string) => {
    setLocalActiveHandoffId(handoffId);
    onSelectHandoff?.(handoffId);
  };

  const rosterCount = topology.masterRoster?.length ?? 14;
  const isLedgerSelected = selectedAtlasId === "the-ledger";
  const bridgeTag = activeBridge?.shortLabel ?? activeBridge?.shortName;

  return (
    <section
      className={`atlas-tabletop ${compact ? "is-compact" : ""}`}
      aria-label="Flight of Dragons Network Topology"
    >
      <div className="atlas-frame">
        <div className="atlas-frame-header">
          <div>
            <div className="atlas-section-kicker">
              01 / Network Topology • Roster #1–#{rosterCount} Active
            </div>
            <div className="atlas-frame-sub">
              4 Stakeholders • 1 Shared Record + Shepherd #10
              {bridgeTag ? ` • ${bridgeTag}` : ""}
              {showDsmTethers ? " • 6 DSM Tethers Active" : ""}
            </div>
          </div>

          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={showDsmTethers}
                onChange={(_, checked) => onToggleDsmTethers(checked)}
              />
            }
            label="Show 6 DSM Tethers"
          />
        </div>

        <div className="atlas-canvas-wrap">
          {/* SVG Connections Layer */}
          <svg
            className="atlas-svg-layer"
            viewBox="0 0 1000 620"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="cyan-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#A7E2F4" />
              </marker>
            </defs>

            <circle
              cx="500"
              cy="310"
              r="145"
              fill="none"
              stroke="#6A4932"
              strokeWidth="1"
              opacity="0.45"
            />
            <circle
              cx="500"
              cy="310"
              r="245"
              fill="none"
              stroke="#6A4932"
              strokeWidth="1"
              opacity="0.35"
            />
            <circle
              cx="500"
              cy="310"
              r="345"
              fill="none"
              stroke="#6A4932"
              strokeWidth="1"
              opacity="0.24"
            />

            {/* Dashed Gold Connectors to The Ledger */}
            <line
              x1="280"
              y1="150"
              x2="442"
              y2="275"
              stroke="#E6B673"
              strokeWidth="1.6"
              strokeDasharray="5 5"
              opacity="0.72"
            />
            <line
              x1="720"
              y1="150"
              x2="558"
              y2="275"
              stroke="#E6B673"
              strokeWidth="1.6"
              strokeDasharray="5 5"
              opacity="0.72"
            />
            <line
              x1="720"
              y1="470"
              x2="558"
              y2="345"
              stroke="#E6B673"
              strokeWidth="1.6"
              strokeDasharray="5 5"
              opacity="0.72"
            />
            <line
              x1="280"
              y1="470"
              x2="442"
              y2="345"
              stroke="#E6B673"
              strokeWidth="1.6"
              strokeDasharray="5 5"
              opacity="0.72"
            />

            {/* Clockwise Cyan Handoffs */}
            <line
              x1="340"
              y1="122"
              x2="652"
              y2="122"
              stroke="#6DBFD9"
              strokeWidth="2.4"
              markerEnd="url(#cyan-arrow)"
            />
            <path
              d="M 855 190 Q 945 310 855 430"
              fill="none"
              stroke="#92D4E8"
              strokeWidth="2.4"
              markerEnd="url(#cyan-arrow)"
            />
            <line
              x1="660"
              y1="500"
              x2="348"
              y2="500"
              stroke="#6DBFD9"
              strokeWidth="2.4"
              markerEnd="url(#cyan-arrow)"
            />
            <path
              d="M 145 430 Q 55 310 145 190"
              fill="none"
              stroke="#92D4E8"
              strokeWidth="2.4"
              markerEnd="url(#cyan-arrow)"
            />
          </svg>

          {/* Optional 6 DSM Tethers Overlay */}
          {showDsmTethers && (
            <svg
              className="atlas-svg-layer atlas-dsm-overlay"
              viewBox="0 0 1000 620"
              preserveAspectRatio="none"
              aria-label="6 DSM Tethers Overlay"
            >
              {topology.dsmTethers.links.map((link) =>
                renderDsmPath(link, activeDsmLink?.id === link.id, handleLinkClick)
              )}

              {topology.dsmTethers.nodes.map((node) => {
                const pos = DSM_NODE_POSITIONS[node.id];
                const isNodeCoupled =
                  activeDsmLink &&
                  (activeDsmLink.from === node.id || activeDsmLink.to === node.id);

                return (
                  <g key={node.id}>
                    <rect
                      x={pos.x - 43}
                      y={pos.y - 12}
                      width={86}
                      height={24}
                      rx={5}
                      fill="#17100E"
                      stroke={isNodeCoupled ? "#A7E2F4" : "#E0B978"}
                      strokeWidth={isNodeCoupled ? 2 : 1.4}
                    />
                    <text
                      x={pos.x}
                      y={pos.y + 3.5}
                      textAnchor="middle"
                      fill="#FFF0D4"
                      fontSize="10.5"
                      fontWeight="600"
                      fontFamily="Inter, sans-serif"
                    >
                      {pos.short}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}

          {/* Interactive Clockwise Handoff Pill Buttons */}
          {topology.clockwiseHandoffs.map((handoff) => {
            const isHandoffActive = localActiveHandoffId === handoff.id;
            return (
              <button
                key={handoff.id}
                type="button"
                className={`handoff-pill handoff-${handoff.id} ${
                  isHandoffActive ? "is-active" : ""
                }`}
                onClick={() => handleHandoffClick(handoff.id)}
                title={`${handoff.label}: ${handoff.from} -> ${handoff.to}`}
              >
                <span className="handoff-pill-num">Handoff {handoff.id}</span>
                <span className="handoff-pill-name">{handoff.shortLabel}</span>
              </button>
            );
          })}

          {/* Interactive Center Hub: The Ledger + Shepherd (#10) Live API/MCP Watchdog */}
          <button
            type="button"
            className={`ledger-hub ${isLedgerSelected ? "is-selected" : ""}`}
            onClick={() => onSelectLedgerHub?.()}
            aria-label={`Inspect ${topology.ledger.name} and Shepherd #10 watchdog telemetry (${ledgerCount} entries)`}
          >
            <img src={LEDGER_STAR_URL} alt="The Ledger emblem" className="ledger-hub-star" />
            <span className="ledger-hub-title">{topology.ledger.name}</span>
            <span className="ledger-hub-sub">
              {topology.ledger.subtitle} ({ledgerCount})
            </span>
            <span
              className="ledger-shepherd-tag"
              title={
                topology.ledger.watchdogDragon?.diagnosticQuestion ??
                "Shepherd (#10 — Jingchao Feng): Live API/MCP Watchdog"
              }
            >
              {compact
                ? "Shepherd #10"
                : `Shepherd #10 • ${ledgerMode === "firebase" ? "Live" : "MCP"}`}
            </span>
          </button>

          {/* 4 Dragon Cards with Mapped Master Roster Dragons */}
          {topology.dragons.map((dragon) => {
            const isSelected =
              selectedAtlasId !== "the-ledger" && dragon.id === selectedDragonId;
            const isCoupled = coupledDragonIds.has(dragon.id);
            return (
              <button
                key={dragon.id}
                type="button"
                className={`dragon-card dragon-pos-${dragon.id} atlas-card-${dragon.id} ${
                  isSelected ? "is-selected" : ""
                } ${isCoupled ? "is-tether-coupled" : ""}`}
                style={{ ["--dragon-accent" as string]: dragon.accentHex }}
                onClick={() => onSelectDragon(dragon.id)}
              >
                <div className="dragon-card-top">
                  <span>DRAGON {dragon.number}</span>
                  <span className="dragon-card-diamond" aria-hidden="true" />
                </div>
                <img
                  src={DRAGON_PORTRAITS[dragon.id]}
                  alt={`${dragon.name} portrait`}
                  className="dragon-card-portrait"
                />
                <div className="dragon-card-name">{dragon.name}</div>
                <div className="dragon-card-role" style={{ color: dragon.accentHex }}>
                  {dragon.figmaRoleLabel}
                </div>
                {!compact && (
                  <div className="dragon-roster-pills">
                    {dragon.mappedRosterDragons.slice(0, 3).map((r) => (
                      <span key={r} className="roster-mini-pill">
                        {r.replace(" (PRD-004)", "").replace(" (PRD-005)", "")}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer Flow Key & Optional DSM Tether Key */}
        <div className="atlas-footer-bar">
          {showDsmTethers ? (
            <div className="dsm-tether-legend">
              <span className="tether-key-item">
                <svg className="tether-key-line" viewBox="0 0 24 8" aria-hidden="true">
                  <line
                    x1="0"
                    y1="4"
                    x2="24"
                    y2="4"
                    stroke="#EBEEFF"
                    strokeWidth="2"
                    strokeDasharray="2 4"
                  />
                </svg>
                Approval Gate
              </span>
              <span className="tether-key-item">
                <svg className="tether-key-line" viewBox="0 0 24 8" aria-hidden="true">
                  <line x1="0" y1="4" x2="24" y2="4" stroke="#E3F6EE" strokeWidth="2" />
                </svg>
                Resource Flow
              </span>
              <span className="tether-key-item">
                <svg className="tether-key-line" viewBox="0 0 24 8" aria-hidden="true">
                  <line x1="0" y1="2" x2="24" y2="2" stroke="#AC2646" strokeWidth="1.5" />
                  <line x1="0" y1="6" x2="24" y2="6" stroke="#FDEDF0" strokeWidth="1.5" />
                </svg>
                Ring of Fire (2-Way)
              </span>
              <span className="tether-key-item">
                <svg className="tether-key-line" viewBox="0 0 24 8" aria-hidden="true">
                  <line
                    x1="0"
                    y1="4"
                    x2="24"
                    y2="4"
                    stroke="#FFF2D3"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                </svg>
                Risk &amp; Feedback
              </span>
              {activeDsmLink && (
                <span className="tether-key-item">
                  • Active: <strong>{activeDsmLink.label}</strong>
                </span>
              )}
            </div>
          ) : (
            <span>
              FLOW KEY: <span style={{ color: "var(--atlas-cyan-light)" }}>→</span> Clockwise handoff
              {"  "}•{"  "}
              <span style={{ color: "var(--atlas-dashed-gold)" }}>- - -</span> Shared record
            </span>
          )}
          <span>Signals → Priorities → Outcomes → Lessons</span>
        </div>
      </div>
    </section>
  );
}
