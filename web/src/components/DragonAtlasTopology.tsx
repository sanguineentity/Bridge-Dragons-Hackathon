import { useState } from "react";
import { FormControlLabel, Switch } from "@mui/material";
import { DRAGON_PORTRAITS, LEDGER_STAR_URL } from "../data/mockData";
import type { DragonId, DragonTopology, DsmLink, DsmNodeId } from "../types";

interface DragonAtlasTopologyProps {
  topology: DragonTopology;
  selectedDragonId: DragonId;
  showDsmTethers: boolean;
  compact?: boolean;
  ledgerCount: number;
  ledgerMode: "firebase" | "local";
  onSelectDragon: (dragonId: DragonId) => void;
  onToggleDsmTethers: (next: boolean) => void;
}

// Normalized 1000x620 SVG viewBox coordinates in the open orbital ring around The Ledger
const DSM_NODE_POSITIONS: Record<DsmNodeId, { x: number; y: number; short: string }> = {
  schedule_weather: { x: 350, y: 215, short: "Schedule/Wx" },
  funding: { x: 632, y: 185, short: "Funding" },
  permits: { x: 655, y: 262, short: "Permits" },
  design: { x: 655, y: 360, short: "Design" },
  materials: { x: 632, y: 432, short: "Materials" },
  labor: { x: 500, y: 446, short: "Labor" },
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
  const opacity = isHighlighted ? 0.96 : 0.74;
  const strokeWidth = isHighlighted ? 2.6 : 1.9;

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
}: DragonAtlasTopologyProps) {
  const [selectedLink, setSelectedLink] = useState<DsmLink | null>(null);

  return (
    <section
      className={`atlas-tabletop ${compact ? "is-compact" : ""}`}
      aria-label="Flight of Dragons Network Topology"
    >
      <div className="atlas-frame">
        <div className="atlas-frame-header">
          <div>
            <div className="atlas-section-kicker">01 / Network Topology • 13-Dragon Flight</div>
            <div className="atlas-frame-sub">
              4 Stakeholders • 1 Shared Record + Shepherd #10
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
                renderDsmPath(link, selectedLink?.id === link.id, setSelectedLink)
              )}

              {topology.dsmTethers.nodes.map((node) => {
                const pos = DSM_NODE_POSITIONS[node.id];
                return (
                  <g key={node.id}>
                    <rect
                      x={pos.x - 46}
                      y={pos.y - 13}
                      width={92}
                      height={26}
                      rx={5}
                      fill="#17100E"
                      stroke="#E0B978"
                      strokeWidth={1.4}
                    />
                    <text
                      x={pos.x}
                      y={pos.y + 4}
                      textAnchor="middle"
                      fill="#FFF0D4"
                      fontSize="11.5"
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

          {/* Clockwise Handoff Pill Labels */}
          <div className="handoff-pill handoff-01">
            <div className="handoff-pill-num">Handoff 01</div>
            <div className="handoff-pill-name">Signals</div>
          </div>
          <div className="handoff-pill handoff-02">
            <div className="handoff-pill-num">Handoff 02</div>
            <div className="handoff-pill-name">Priorities</div>
          </div>
          <div className="handoff-pill handoff-03">
            <div className="handoff-pill-num">Handoff 03</div>
            <div className="handoff-pill-name">Outcomes</div>
          </div>
          <div className="handoff-pill handoff-04">
            <div className="handoff-pill-num">Handoff 04</div>
            <div className="handoff-pill-name">Lessons</div>
          </div>

          {/* Center Hub: The Ledger + Shepherd (#10) Live API/MCP Watchdog */}
          <div className="ledger-hub">
            <img src={LEDGER_STAR_URL} alt="The Ledger emblem" className="ledger-hub-star" />
            <div className="ledger-hub-title">{topology.ledger.name}</div>
            <div className="ledger-hub-sub">
              {topology.ledger.subtitle} ({ledgerCount})
            </div>
            <div
              className="ledger-shepherd-tag"
              title={
                topology.ledger.watchdogDragon?.diagnosticQuestion ??
                "Shepherd (#10 — Jingchao Feng): Live API/MCP Watchdog"
              }
            >
              {topology.ledger.watchdogDragon?.badgeLabel ??
                `Shepherd #10 • ${ledgerMode === "firebase" ? "Firestore Live" : "MCP Watchdog"}`}
            </div>
          </div>

          {/* 4 Dragon Cards with Mapped Master Roster Dragons */}
          {topology.dragons.map((dragon) => {
            const isSelected = dragon.id === selectedDragonId;
            return (
              <button
                key={dragon.id}
                type="button"
                className={`dragon-card dragon-pos-${dragon.id} ${isSelected ? "is-selected" : ""}`}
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
              {selectedLink && (
                <span className="tether-key-item">
                  • Active: <strong>{selectedLink.label}</strong>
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
