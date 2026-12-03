import { useEffect, useMemo, useState } from "react";
import { Button, Chip } from "@mui/material";
import { Icon } from "@stratakit/mui";
import { svgMCPServer } from "@stratakit/icons/mcp-server";
import { svgFiletypeMicroStation } from "@stratakit/icons/filetype-microstation";
import { svgTable } from "@stratakit/icons/table";
import {
  BRIDGE_SHORT_LABELS,
  buildMicrostationPythonSnippet,
  getBridgeCcpm,
  getBridgeIncentiveScorecard,
} from "../data/mockData";
import { analyzeDsmGraph } from "../utils/dsmAnalysis";
import type {
  BridgeCandidate,
  DragonTopology,
  DsmLink,
  DsmNodeId,
  McpJob,
  ScenarioMode,
  ToolsmithQuerySpec,
} from "../types";

export interface DsmMatrixAndMcpViewProps {
  topology: DragonTopology;
  activeBridge: BridgeCandidate;
  scenario: ScenarioMode;
  mcpJobs: McpJob[];
  onRunMcpRehabJob: () => void;
  onApproveMcpJob?: (jobId: string) => void;
  onSignOffCompletedJob?: (jobId: string) => void;
  selectedDsmNodePair?: { row: DsmNodeId; col: DsmNodeId } | null;
  customQuery?: ToolsmithQuerySpec | null;
  onSelectDsmCell?: (row: DsmNodeId, col: DsmNodeId, link: DsmLink | null) => void;
}

type DsmSubView = "matrix-telemetry" | "dmm-alignment";

const TYPE_CODES: Record<DsmLink["type"], string> = {
  approval_gate: "GATE",
  resource_flow: "FLOW",
  ring_of_fire: "RoF ⇄",
  risk_feedback: "RISK",
};

const FEEDING_HEALTH_CLASS: Record<"Green" | "Yellow" | "Red", string> = {
  Green: "relay-status-success",
  Yellow: "relay-status-warning",
  Red: "relay-status-error",
};

const FEEDING_BAR_COLOR: Record<"Green" | "Yellow" | "Red", string> = {
  Green: "var(--dragon-verdantcoil)",
  Yellow: "var(--atlas-gold)",
  Red: "var(--relay-error-text)",
};

function getJobStatusClass(status: McpJob["status"]): string {
  if (status === "completed") return "relay-status-success";
  if (status === "awaiting_human_review") return "relay-status-warning";
  if (status === "failed") return "relay-status-error";
  return "relay-status-info";
}

export function DsmMatrixAndMcpView({
  topology,
  activeBridge,
  scenario,
  mcpJobs,
  onRunMcpRehabJob,
  onApproveMcpJob,
  onSignOffCompletedJob,
  selectedDsmNodePair,
  customQuery,
  onSelectDsmCell,
}: DsmMatrixAndMcpViewProps) {
  const nodes = topology.dsmTethers.nodes;
  const links = topology.dsmTethers.links;
  const [subView, setSubView] = useState<DsmSubView>("matrix-telemetry");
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

  useEffect(() => {
    if (!selectedDsmNodePair) return;
    const matchedLink = findCellLink(selectedDsmNodePair.row, selectedDsmNodePair.col);
    setActiveCell({
      row: selectedDsmNodePair.row,
      col: selectedDsmNodePair.col,
      link: matchedLink,
    });
  }, [selectedDsmNodePair, links]);

  const dsmAnalysis = useMemo(
    () => analyzeDsmGraph(nodes, links, topology.dragons, activeBridge),
    [nodes, links, topology.dragons, activeBridge]
  );

  const ccpm = getBridgeCcpm(activeBridge);
  const isScenarioB = scenario === "B";
  const activeTelemetry = isScenarioB ? ccpm.scenarioB : ccpm.scenarioA;
  const progressPct = activeTelemetry.criticalChainCompletedPct;
  const bufferBurnPct = activeTelemetry.bufferConsumedPct;
  const dotX = 24 + (progressPct / 100) * 246;
  const dotY = 98 - (bufferBurnPct / 100) * 84;
  const scorecardRows = getBridgeIncentiveScorecard(activeBridge);
  const pythonSnippet = buildMicrostationPythonSnippet(activeBridge, customQuery);
  const bridgeLabel = BRIDGE_SHORT_LABELS[activeBridge.bridgeId] ?? activeBridge.name;

  const nodeNameById = (id: DsmNodeId) =>
    nodes.find((n) => n.id === id)?.name.replace("Schedule and Weather", "Sched/Wx") ?? id;

  const inspectedNodeId = activeCell?.row ?? "permits";
  const inspectedImpact = dsmAnalysis.impactByNode[inspectedNodeId];

  const handleCellSelect = (rowId: DsmNodeId, colId: DsmNodeId, link: DsmLink | null) => {
    setActiveCell({ row: rowId, col: colId, link });
    onSelectDsmCell?.(rowId, colId, link);
  };

  return (
    <section
      className="dsm-mcp-grid"
      aria-label="DSM Scholar Matrix, CCPM Fever Chart, and MicroStation MCP Queue"
    >
      {/* Left Stack: Sub-switcher between Matrix & Telemetry vs. DMM Org Alignment */}
      <div className="dsm-col-stack">
        <div className="dsm-subview-bar" role="tablist" aria-label="DSM Analysis Sub-views">
          <div className="dsm-subview-tabs">
            <button
              type="button"
              role="tab"
              aria-selected={subView === "matrix-telemetry"}
              className={`dsm-subview-btn ${
                subView === "matrix-telemetry" ? "is-active" : ""
              }`}
              onClick={() => setSubView("matrix-telemetry")}
            >
              Matrix &amp; Telemetry
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subView === "dmm-alignment"}
              className={`dsm-subview-btn ${subView === "dmm-alignment" ? "is-active" : ""}`}
              onClick={() => setSubView("dmm-alignment")}
            >
              DMM Org Alignment
            </button>
          </div>
          <span className="ledger-entry-meta">
            {bridgeLabel} • {isScenarioB ? "Scenario B" : "Scenario A"}
          </span>
        </div>

        {subView === "matrix-telemetry" ? (
          <>
            <div className="atlas-panel dsm-compact-panel">
              <div className="panel-heading-row">
                <div>
                  <div className="atlas-section-kicker">
                    Scholar View • 6×6 Design Structure Matrix
                  </div>
                  <h2 className="panel-serif-title">Project Dragon Dependency Matrix</h2>
                </div>
                <Icon href={svgTable} />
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
                          const isSelectedCell =
                            activeCell?.row === row.id && activeCell?.col === col.id;
                          const cls = [
                            "dsm-cell-btn",
                            isDiag
                              ? "dsm-cell-diag"
                              : link
                                ? `dsm-cell-${link.type}`
                                : "",
                            isSelectedCell ? "is-selected-cell" : "",
                          ]
                            .filter(Boolean)
                            .join(" ");

                          return (
                            <td key={`${row.id}-${col.id}`}>
                              <button
                                type="button"
                                className={cls}
                                onClick={() => handleCellSelect(row.id, col.id, link)}
                                aria-pressed={isSelectedCell}
                                aria-label={`${row.name} from ${col.name}: ${
                                  isDiag
                                    ? "Self"
                                    : link
                                      ? link.label
                                      : "No direct dependency (see coupled clusters)"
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
                <span className="relay-chip-status relay-status-info">
                  GATE • Approval (#3549DA)
                </span>
                <span className="relay-chip-status relay-status-success">
                  FLOW • Resource (#146147)
                </span>
                <span className="relay-chip-status relay-status-error">
                  RoF ⇄ • Ring of Fire (#AC2646)
                </span>
                <span className="relay-chip-status relay-status-warning">
                  RISK • Weather (#774700)
                </span>
              </div>

              <div className="dsm-direction-banner">
                {activeCell ? (
                  activeCell.link ? (
                    <span>
                      <strong>Selected Cell:</strong> {activeCell.link.label} (
                      {topology.dsmTethers.relationshipTypes[activeCell.link.type].label},{" "}
                      {activeCell.link.lineStyle} tether) •{" "}
                      <em>
                        {nodeNameById(activeCell.row)} upstream:{" "}
                        {inspectedImpact?.upstream.map(nodeNameById).join(", ") || "none"}
                      </em>
                    </span>
                  ) : (
                    <span>
                      <strong>Selected Cell:</strong> {nodeNameById(activeCell.row)} ←{" "}
                      {nodeNameById(activeCell.col)}: No direct dependency (see coupled clusters)
                    </span>
                  )
                ) : (
                  <span>
                    <strong>Coupled Clusters (Tarjan SCC):</strong>{" "}
                    {dsmAnalysis.ringOfFireSubclusters.map((c) => c.summary).join(" • ")}
                  </span>
                )}
              </div>
            </div>

            {/* CCPM Fever Chart (#9) + Feeding Chains + Full-Text Incentive Alignment Scorecard (#8) */}
            <div className="atlas-panel dsm-compact-panel">
              <div className="panel-heading-row">
                <div>
                  <div className="atlas-section-kicker">
                    CCPM (#9) &amp; Incentive Alignment (#8) • {bridgeLabel}
                  </div>
                  <h2 className="panel-serif-title">{activeTelemetry.statusLabel}</h2>
                </div>
                <span
                  className={`relay-chip-status ${
                    activeTelemetry.zone === "Green"
                      ? "relay-status-success"
                      : activeTelemetry.zone === "Yellow"
                        ? "relay-status-warning"
                        : "relay-status-error"
                  }`}
                >
                  {activeTelemetry.zone.toUpperCase()} ZONE • {bufferBurnPct}% BURN
                </span>
              </div>

              <div className="dsm-constraint-line">
                <strong>Active Constraint:</strong> {activeTelemetry.activeConstraint}
              </div>

              <div className="ccpm-scorecard-grid">
                <div className="ccpm-left-col">
                  <svg
                    className="fever-svg"
                    viewBox="0 0 280 112"
                    role="img"
                    aria-label={`CCPM Fever Chart for ${bridgeLabel}: ${progressPct}% critical chain progress, ${bufferBurnPct}% buffer burn`}
                  >
                    <polygon points="24,14 270,14 270,38 24,58" fill="rgba(172,38,70,0.28)" />
                    <polygon points="24,58 270,38 270,68 24,80" fill="rgba(224,185,120,0.2)" />
                    <polygon points="24,80 270,68 270,98 24,98" fill="rgba(20,97,71,0.3)" />

                    <line x1="24" y1="14" x2="24" y2="98" stroke="#8A6546" strokeWidth="1" />
                    <line x1="24" y1="98" x2="270" y2="98" stroke="#8A6546" strokeWidth="1" />
                    <text x="28" y="24" fill="#FDEDF0" fontSize="8.5" fontFamily="JetBrains Mono">
                      Buffer Burn % ({bufferBurnPct}%)
                    </text>
                    <text x="158" y="108" fill="#C4B39F" fontSize="8.5" fontFamily="JetBrains Mono">
                      Critical Chain ({progressPct}%)
                    </text>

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

                  <div className="feeding-chains-list">
                    {ccpm.feedingChains.map((chain) => (
                      <div key={chain.name} className="feeding-chain-item">
                        <div className="feeding-chain-head">
                          <span className="feeding-chain-name">{chain.name}</span>
                          <span
                            className={`relay-chip-status ${
                              FEEDING_HEALTH_CLASS[chain.bufferHealth]
                            }`}
                          >
                            {chain.bufferPctUsed}%
                          </span>
                        </div>
                        <div className="feeding-bar-track">
                          <div
                            className="feeding-bar-fill"
                            style={{
                              width: `${Math.min(100, Math.max(4, chain.bufferPctUsed))}%`,
                              backgroundColor: FEEDING_BAR_COLOR[chain.bufferHealth],
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="incentive-grid">
                  {scorecardRows.map((row) => (
                    <div key={row.party} className="incentive-row">
                      <span className="incentive-party">{row.party}</span>
                      <strong className="incentive-mechanism">
                        {isScenarioB ? row.alignedMechanism : row.siloedRisk}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          /* DMM Org Alignment Sub-View: Tarjan SCCs + 1-Hop Impact + Work-vs-Org Alignment Table */
          <div className="atlas-panel dsm-compact-panel">
            <div className="panel-heading-row">
              <div>
                <div className="atlas-section-kicker">
                  DSM Dragon (#12) • Tarjan SCC &amp; DMM Work-vs-Org Alignment
                </div>
                <h2 className="panel-serif-title">
                  Coupled Clusters &amp; Replacement Coordination Pods
                </h2>
              </div>
              <Chip
                size="small"
                label={`${dsmAnalysis.clusters.length} SCC / ${dsmAnalysis.ringOfFireSubclusters.length} RoF`}
              />
            </div>

            <div className="dsm-cluster-list">
              {dsmAnalysis.clusters.map((cluster) => (
                <div key={cluster.id} className="dsm-direction-banner">
                  <strong>
                    {cluster.isCoupled ? "Coupled SCC Cluster" : "Independent Node"}
                    {cluster.crossesOrgBoundary ? " (Crosses Org Boundary)" : ""}:
                  </strong>{" "}
                  {cluster.summary}
                </div>
              ))}
              <div className="dsm-direction-banner">
                <strong>
                  1-Hop Impact ({nodeNameById(inspectedNodeId)}):
                </strong>{" "}
                Upstream: {inspectedImpact?.upstream.map(nodeNameById).join(", ") || "None"} •
                Downstream: {inspectedImpact?.downstream.map(nodeNameById).join(", ") || "None"} •
                Rings of Fire: {inspectedImpact?.ringsOfFire.join(", ") || "None"}
              </div>
            </div>

            <div className="dsm-table-wrap">
              <table className="dsm-table dmm-table" aria-label="DMM Work versus Organization Alignment">
                <thead>
                  <tr>
                    <th scope="col">Work Node</th>
                    <th scope="col">Owner Anchor</th>
                    <th scope="col">Cross-Silo</th>
                    <th scope="col">
                      {isScenarioB
                        ? "Scenario B Replacement Pod"
                        : "Scenario A Silo Contradiction"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dsmAnalysis.dmmAlignmentRows.map((row) => (
                    <tr key={row.nodeId}>
                      <th scope="row" className="dsm-row-header">
                        {row.nodeName}
                      </th>
                      <td>{row.ownerLabel}</td>
                      <td>{row.crossBoundaryCount}</td>
                      <td className="dmm-cell-left">
                        {isScenarioB
                          ? row.scenarioBReplacementPod
                          : row.scenarioASiloContradiction}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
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
              <span className={`relay-chip-status ${getJobStatusClass(job.status)}`}>
                {job.collection}/{job.id} • {job.status.replace(/_/g, " ").toUpperCase()}
              </span>
              <span className="ledger-entry-meta">{job.updatedAt}</span>
            </div>
            <div className="cesium-stage-title">{job.command}</div>
            <div className="kpi-sub">{job.summary}</div>
            <div className="mcp-job-actions">
              <span className="ledger-entry-meta">
                AUTO_SAVE = {job.autoSaved ? "True" : "False"}
                {job.approvedBy ? ` • Signed off by ${job.approvedBy}` : ""}
              </span>
              {job.status === "awaiting_human_review" && onApproveMcpJob && (
                <Button
                  variant="contained"
                  size="small"
                  className="mcp-approve-btn"
                  onClick={() => onApproveMcpJob(job.id)}
                >
                  Approve &amp; Queue Safe DGN Job
                </Button>
              )}
              {job.status === "completed" && !job.approvedBy && onSignOffCompletedJob && (
                <Button
                  variant="outlined"
                  size="small"
                  className="mcp-signoff-btn"
                  onClick={() => onSignOffCompletedJob(job.id)}
                >
                  Sign Off Outcome
                </Button>
              )}
            </div>
          </div>
        ))}

        <div className="panel-heading-row">
          <span className="atlas-section-kicker">
            <Icon href={svgFiletypeMicroStation} /> copilot mcpstart • Sandboxed Python Preview
          </span>
          <span className="ledger-entry-meta">
            {activeBridge.bridgeId}
            {customQuery ? ` • ${customQuery.queryText}` : ""}
          </span>
        </div>

        <pre className="mcp-code-block">
          <code>{pythonSnippet}</code>
        </pre>
      </div>
    </section>
  );
}
