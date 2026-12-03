import { useState } from "react";
import { Button, Chip } from "@mui/material";
import { Icon } from "@stratakit/mui";
import { svgMCPServer } from "@stratakit/icons/mcp-server";
import { svgFiletypeMicroStation } from "@stratakit/icons/filetype-microstation";
import { svgTable } from "@stratakit/icons/table";
import { MICROSTATION_PYTHON_SNIPPET } from "../data/mockData";
import type {
  BridgeCandidate,
  DragonTopology,
  DsmLink,
  DsmNodeId,
  McpJob,
  ScenarioMode,
} from "../types";

interface DsmMatrixAndMcpViewProps {
  topology: DragonTopology;
  activeBridge: BridgeCandidate;
  scenario: ScenarioMode;
  mcpJobs: McpJob[];
  onRunMcpRehabJob: () => void;
}

const TYPE_CODES: Record<DsmLink["type"], string> = {
  approval_gate: "GATE",
  resource_flow: "FLOW",
  ring_of_fire: "RoF ⇄",
  risk_feedback: "RISK",
};

export function DsmMatrixAndMcpView({
  topology,
  activeBridge,
  scenario,
  mcpJobs,
  onRunMcpRehabJob,
}: DsmMatrixAndMcpViewProps) {
  const nodes = topology.dsmTethers.nodes;
  const links = topology.dsmTethers.links;
  const [activeCell, setActiveCell] = useState<{
    row: DsmNodeId;
    col: DsmNodeId;
    link: DsmLink | null;
  } | null>(null);

  const findCellLink = (rowId: DsmNodeId, colId: DsmNodeId): DsmLink | null => {
    if (rowId === colId) return null;
    for (const l of links) {
      if (l.from === colId && l.to === rowId) return l;
      if (l.bidirectional && l.from === rowId && l.to === colId) return l;
    }
    return null;
  };

  // Critical Chain CCPM Fever Chart coordinates from dragon-topology-v1.json
  const ccpm = topology.telemetryModules?.ccpmFeverChart;
  const isScenarioB = scenario === "B";
  const activeTelemetry = isScenarioB ? ccpm?.scenarioB : ccpm?.scenarioA;
  const progressPct = activeTelemetry?.criticalChainCompletedPct ?? (isScenarioB ? 68 : 28);
  const bufferBurnPct = activeTelemetry?.bufferConsumedPct ?? (isScenarioB ? 34 : 86);
  const dotX = 24 + (progressPct / 100) * 246;
  const dotY = 98 - (bufferBurnPct / 100) * 84;
  const scorecardRows = topology.telemetryModules?.incentiveAlignmentScorecard?.sharedScorecard ?? [];

  return (
    <section
      className="dsm-mcp-grid"
      aria-label="DSM Scholar Matrix, CCPM Fever Chart, and MicroStation MCP Queue"
    >
      {/* Left Stack: 6x6 DSM Matrix + CCPM Fever Chart & Incentive Alignment Scorecard */}
      <div className="dsm-col-stack">
        <div className="atlas-panel">
          <div className="panel-heading-row">
            <div>
              <div className="atlas-section-kicker">Scholar View • 6×6 Design Structure Matrix</div>
              <h2 className="panel-serif-title">Project Dragon Dependency Matrix</h2>
            </div>
            <Icon href={svgTable} />
          </div>

          <div className="dsm-direction-banner">
            <strong>Directionality Rule:</strong> {topology.dsmTethers.matrixDirectionality}{" "}
            (e.g., <em>Row = Materials</em> receives <code>Resource Flow</code> from{" "}
            <em>Col = Funding</em>).
          </div>

          <div className="dsm-table-wrap">
            <table className="dsm-table" aria-label="6 by 6 Dragon DSM Matrix">
              <thead>
                <tr>
                  <th scope="col">Row \ Col →</th>
                  {nodes.map((col) => (
                    <th key={col.id} scope="col">
                      {col.name
                        .replace("Schedule and Weather", "Sched/Wx")
                        .replace("Materials", "Matls")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {nodes.map((row) => (
                  <tr key={row.id}>
                    <th scope="row" className="dsm-row-header">
                      {row.name.replace("Schedule and Weather", "Sched/Wx")}
                    </th>
                    {nodes.map((col) => {
                      const isDiag = row.id === col.id;
                      const link = findCellLink(row.id, col.id);
                      const cls = isDiag
                        ? "dsm-cell-btn dsm-cell-diag"
                        : link
                          ? `dsm-cell-btn dsm-cell-${link.type}`
                          : "dsm-cell-btn";

                      return (
                        <td key={`${row.id}-${col.id}`}>
                          <button
                            type="button"
                            className={cls}
                            onClick={() => setActiveCell({ row: row.id, col: col.id, link })}
                            aria-label={`${row.name} from ${col.name}: ${
                              isDiag ? "Self" : link ? link.label : "No direct link"
                            }`}
                          >
                            {isDiag ? "—" : link ? TYPE_CODES[link.type] : "·"}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="dsm-tether-legend">
            <span className="relay-chip-status relay-status-info">GATE • Approval (#3549DA)</span>
            <span className="relay-chip-status relay-status-success">FLOW • Resource (#146147)</span>
            <span className="relay-chip-status relay-status-error">
              RoF ⇄ • Ring of Fire (#AC2646)
            </span>
            <span className="relay-chip-status relay-status-warning">RISK • Weather (#774700)</span>
          </div>

          <div className="dsm-direction-banner">
            {activeCell ? (
              activeCell.link ? (
                <span>
                  <strong>Selected Cell:</strong> {activeCell.link.label} (
                  {topology.dsmTethers.relationshipTypes[activeCell.link.type].label},{" "}
                  {activeCell.link.lineStyle} tether)
                </span>
              ) : (
                <span>
                  <strong>Selected Cell:</strong> {activeCell.row} ← {activeCell.col} (routed via
                  The Ledger)
                </span>
              )
            ) : (
              <span>
                <strong>Coupled Clusters:</strong> Funding ⇄ Permits ⇄ Design ⇄ Materials and Labor
                ⇄ Schedule/Weather.
              </span>
            )}
          </div>
        </div>

        {/* CCPM Fever Chart (#9) + Incentive Alignment Shared Scorecard (#8) */}
        <div className="atlas-panel">
          <div className="panel-heading-row">
            <div>
              <div className="atlas-section-kicker">
                Critical Chain (CCPM #9) &amp; Incentive Alignment (#8)
              </div>
              <h2 className="panel-serif-title">Buffer Burn vs. Shared Project Scorecard</h2>
            </div>
            <span
              className={`relay-chip-status ${
                isScenarioB ? "relay-status-success" : "relay-status-error"
              }`}
            >
              {isScenarioB ? "GREEN ZONE • BUFFER PROTECTED" : "RED ZONE • CONSTRAINT STALLED"}
            </span>
          </div>

          <div className="ccpm-scorecard-grid">
            <svg
              className="fever-svg"
              viewBox="0 0 280 112"
              role="img"
              aria-label={`CCPM Fever Chart: ${progressPct}% critical chain progress, ${bufferBurnPct}% buffer burn`}
            >
              {/* Red / Yellow / Green Fever Zones */}
              <polygon points="24,14 270,14 270,38 24,58" fill="rgba(172,38,70,0.28)" />
              <polygon points="24,58 270,38 270,68 24,80" fill="rgba(224,185,120,0.2)" />
              <polygon points="24,80 270,68 270,98 24,98" fill="rgba(20,97,71,0.3)" />

              {/* Axes */}
              <line x1="24" y1="14" x2="24" y2="98" stroke="#8A6546" strokeWidth="1" />
              <line x1="24" y1="98" x2="270" y2="98" stroke="#8A6546" strokeWidth="1" />
              <text x="28" y="24" fill="#FDEDF0" fontSize="8.5" fontFamily="JetBrains Mono">
                Buffer Burn % ({bufferBurnPct}%)
              </text>
              <text x="158" y="108" fill="#C4B39F" fontSize="8.5" fontFamily="JetBrains Mono">
                Critical Chain ({progressPct}%)
              </text>

              {/* Trajectory & Active Marker */}
              <line
                x1="24"
                y1="98"
                x2={dotX}
                y2={dotY}
                stroke={isScenarioB ? "#ACC88C" : "#FDEDF0"}
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <circle
                cx={dotX}
                cy={dotY}
                r="5.5"
                fill={isScenarioB ? "#ACC88C" : "#AC2646"}
                stroke="#FFF0D4"
                strokeWidth="1.5"
              />
            </svg>

            <div className="incentive-grid">
              {scorecardRows.map((row) => (
                <div key={row.party} className="incentive-row">
                  <span>{row.party.split(" (")[0]}</span>
                  <strong>
                    {isScenarioB
                      ? row.alignedMechanism.slice(0, 32)
                      : row.siloedRisk.slice(0, 32)}
                    …
                  </strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Bridge-Dragons-Hackathon Firestore mcpJobs & copilot mcpstart Python Preview */}
      <div className="atlas-panel">
        <div className="panel-heading-row">
          <div>
            <div className="atlas-section-kicker">
              Bridge-Dragons-Hackathon (Blaze) • Firestore mcpJobs
            </div>
            <h2 className="panel-serif-title">MicroStation 2026.2 MCP Queue</h2>
          </div>
          <Button
            variant="contained"
            size="small"
            className="mcp-run-btn"
            onClick={onRunMcpRehabJob}
          >
            <Icon href={svgMCPServer} /> Run Rehab Job
          </Button>
        </div>

        {mcpJobs.map((job) => (
          <div key={job.id} className="mcp-job-card">
            <div className="mcp-job-top">
              <Chip
                size="small"
                label={`${job.collection}/${job.id} • ${job.status.toUpperCase()}`}
              />
              <span className="ledger-entry-meta">{job.updatedAt}</span>
            </div>
            <div className="cesium-stage-title">{job.command}</div>
            <div className="kpi-sub">{job.summary}</div>
          </div>
        ))}

        <div className="panel-heading-row">
          <span className="atlas-section-kicker">
            <Icon href={svgFiletypeMicroStation} /> copilot mcpstart • Sandboxed Python Preview
          </span>
          <span className="ledger-entry-meta">{activeBridge.bridgeId}</span>
        </div>

        <pre className="mcp-code-block">
          <code>{MICROSTATION_PYTHON_SNIPPET}</code>
        </pre>
      </div>
    </section>
  );
}
