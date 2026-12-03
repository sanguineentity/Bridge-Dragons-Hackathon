import { Divider } from "@mui/material";
import { Icon } from "@stratakit/mui";
import { svgAISparkle } from "@stratakit/icons/ai-sparkle";
import { svgFilter } from "@stratakit/icons/filter";
import { svgLocation } from "@stratakit/icons/location";
import { svgFiletypeMicroStation } from "@stratakit/icons/filetype-microstation";
import { svgHistory } from "@stratakit/icons/history";
import { svgStatusSuccess } from "@stratakit/icons/status-success";
import { DRAGON_PORTRAITS, getBridgeBrief } from "../data/mockData";
import type {
  BridgeCandidate,
  DragonId,
  DragonTopology,
  LedgerEntry,
  ScenarioMode,
  SnbiElement,
  ToolsmithFilterState,
} from "../types";

interface InspectorAsideProps {
  activeBridge: BridgeCandidate;
  topology: DragonTopology;
  scenario: ScenarioMode;
  selectedDragonId: DragonId;
  selectedElementId: string | null;
  toolsmith: ToolsmithFilterState;
  ledgerEntries: LedgerEntry[];
  ledgerMode: "firebase" | "local";
  onSelectElement: (elementId: string | null) => void;
  onToggleToolsmith: (key: keyof ToolsmithFilterState) => void;
}

export function InspectorAside({
  activeBridge,
  topology,
  scenario,
  selectedDragonId,
  selectedElementId,
  toolsmith,
  ledgerEntries,
  ledgerMode,
  onSelectElement,
  onToggleToolsmith,
}: InspectorAsideProps) {
  const dragon =
    topology.dragons.find((d) => d.id === selectedDragonId) ?? topology.dragons[1];
  const { financing, constructability, utility, need } = activeBridge.kpis;
  const isScenarioB = scenario === "B";

  const elementsList: SnbiElement[] = (
    activeBridge.elements ??
    activeBridge.snbi.elements ??
    []
  )
    .filter((el) => el.parentElementId === null)
    .slice(0, 6);

  const localMatchStr =
    financing.localMatchRehabUsd >= 1e6
      ? `$${(financing.localMatchRehabUsd / 1e6).toFixed(2)}M`
      : `$${Math.round(financing.localMatchRehabUsd / 1000)}K`;

  const zenMilestone = topology.telemetryModules?.zenFlowMilestones?.scenarioBMilestone;

  return (
    <aside className="shell-aside" aria-label="Persona and Bridge KPI Inspector">
      {/* 1. Live 4-KPI Decision Simulator (Scenario A vs Scenario B) */}
      <section className="inspector-card" aria-label="Bridge KPI Decision Simulator">
        <div className="panel-heading-row">
          <span className="atlas-section-kicker">
            H.R. 8870 + SNBI • {isScenarioB ? "Scenario B (Rehab)" : "Scenario A (Defer)"}
          </span>
          <span
            className={`relay-chip-status ${
              isScenarioB ? "relay-status-success" : "relay-status-error"
            }`}
          >
            {isScenarioB
              ? `Yr 5 Rating: ${need.projectedYear5RatingIfRehabbed}`
              : `Yr 5 Rating: ${need.projectedYear5RatingIfDeferred}`}
          </span>
        </div>

        <div className="kpi-grid">
          <div className="kpi-tile">
            <div className="kpi-label">Financing</div>
            <div className="kpi-value">
              {isScenarioB
                ? `$${(financing.estimatedRehabCostUsd / 1e6).toFixed(2)}M`
                : `$${(financing.deferredFailureCostYear5Usd / 1e6).toFixed(1)}M`}
            </div>
            <div className="kpi-sub">
              {isScenarioB
                ? `${financing.hr8870FederalSharePct}% Fed • ${localMatchStr} Local`
                : `Yr 5 Deferred Failure (vs $${(financing.estimatedRehabCostUsd / 1e6).toFixed(1)}M rehab)`}
            </div>
          </div>

          <div className="kpi-tile">
            <div className="kpi-label">Constructability</div>
            <div className="kpi-value">
              {isScenarioB
                ? `${constructability.rehabDurationMonths} mos`
                : `${constructability.replacementDurationMonths} mos`}
            </div>
            <div className="kpi-sub">
              {isScenarioB
                ? constructability.recommendedIntervention.slice(0, 44)
                : "Full span emergency replacement"}
            </div>
          </div>

          <div className="kpi-tile">
            <div className="kpi-label">Utility</div>
            <div className="kpi-value">{utility.averageDailyTraffic.toLocaleString()} ADT</div>
            <div className="kpi-sub">
              {utility.averageDailyTruckTraffic.toLocaleString()} trucks ({utility.truckPct}%) •{" "}
              {utility.detourLengthMiles} mi detour
            </div>
          </div>

          <div className="kpi-tile">
            <div className="kpi-label">Need (SNBI)</div>
            <div className="kpi-value">
              BC13: {activeBridge.snbi.BC13_lowestConditionRating} →{" "}
              {isScenarioB
                ? need.projectedYear5RatingIfRehabbed
                : need.projectedYear5RatingIfDeferred}
            </div>
            <div className="kpi-sub">
              {isScenarioB
                ? `Resolves posting '${activeBridge.snbi.loadPostingStatus}'`
                : `Posting '${activeBridge.snbi.loadPostingStatus}' • ${activeBridge.specs.mainSpanDesign}`}
            </div>
          </div>
        </div>

        {/* Zen Flow Milestone Notification when Scenario B is active */}
        {isScenarioB && zenMilestone && (
          <div className="dsm-direction-banner">
            <Icon href={svgStatusSuccess} /> <strong>{zenMilestone.title}:</strong>{" "}
            {zenMilestone.summary}
          </div>
        )}

        {/* Clickable NBE Element Chips */}
        <div className="nbe-chip-row" role="group" aria-label="NBE Bridge Elements">
          {elementsList.map((el) => {
            const isSelected = selectedElementId === el.elementId;
            const isCritical = el.cs4_pct >= 20;
            return (
              <button
                key={el.elementId}
                type="button"
                className={`nbe-chip-btn ${isSelected ? "is-selected" : ""} ${
                  isCritical ? "is-critical" : ""
                }`}
                onClick={() => onSelectElement(isSelected ? null : el.elementId)}
                title={el.primaryDefect}
              >
                [{el.elementId}]{" "}
                {el.cs4_pct > 0
                  ? `${el.cs4_pct}% CS4`
                  : el.cs3_pct > 0
                    ? `${el.cs3_pct}% CS3`
                    : `${el.cs1_pct}% CS1`}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Selected Dragon Persona Inspector (Figma 02 / DRAGON PERSONA + Mapped 13-Dragon Roster) */}
      <section className="inspector-card" aria-label="Selected Dragon Persona">
        <div className="panel-heading-row">
          <span className="atlas-section-kicker">02 / Dragon Persona</span>
          <span className="atlas-section-kicker" style={{ color: dragon.accentHex }}>
            ◆ Selected
          </span>
        </div>

        <img
          src={DRAGON_PORTRAITS[dragon.id]}
          alt={`${dragon.name} dragon portrait`}
          className="persona-portrait"
        />

        <div>
          <div className="atlas-section-kicker" style={{ color: dragon.accentHex }}>
            {dragon.figmaRoleLabel}
          </div>
          <h2 className="persona-name">{dragon.name}</h2>
          <div className="dragon-roster-pills">
            {dragon.mappedRosterDragons.map((r) => (
              <span key={r} className="roster-mini-pill">
                {r}
              </span>
            ))}
          </div>
        </div>

        <p className="persona-brief">{getBridgeBrief(activeBridge, dragon.id, scenario)}</p>

        <div className="persona-flow-row">
          <span className="persona-flow-badge">{dragon.receivesFrom.handoffId}</span>
          <div>
            <div className="persona-flow-label">
              Receives from {dragon.receivesFrom.dragonId}
            </div>
            <div className="persona-flow-text">{dragon.receivesFrom.description}</div>
          </div>
        </div>

        <div className="persona-flow-row">
          <span className="persona-flow-badge">{dragon.passesTo.handoffId}</span>
          <div>
            <div className="persona-flow-label">Passes to {dragon.passesTo.dragonId}</div>
            <div className="persona-flow-text">{dragon.passesTo.description}</div>
          </div>
        </div>

        <div className="persona-flow-row">
          <span className="persona-flow-badge">◆</span>
          <div>
            <div className="persona-flow-label">Logs in The Ledger</div>
            <div className="persona-flow-text">{dragon.ledgerLogSummary}</div>
          </div>
        </div>
      </section>

      {/* 3. Real-Time Toolsmith (PRD-005) Action Chips + Live Ledger Feed */}
      <section className="inspector-card" aria-label="Real-Time Toolsmith Actions">
        <div className="panel-heading-row">
          <span className="atlas-section-kicker">
            <Icon href={svgAISparkle} /> Real-Time Toolsmith (PRD-005)
          </span>
          <span className="ledger-entry-meta">Live View Gen</span>
        </div>

        <div className="toolsmith-list">
          <button
            type="button"
            className={`toolsmith-chip-btn ${toolsmith.isolateCs4Critical ? "is-active" : ""}`}
            onClick={() => onToggleToolsmith("isolateCs4Critical")}
          >
            <span>
              <Icon href={svgFilter} /> Isolate CS4 Critical (&gt;=20%)
            </span>
            <span>{toolsmith.isolateCs4Critical ? "ON" : "RUN"}</span>
          </button>

          <button
            type="button"
            className={`toolsmith-chip-btn ${toolsmith.highlightOffSystemPa ? "is-active" : ""}`}
            onClick={() => onToggleToolsmith("highlightOffSystemPa")}
          >
            <span>
              <Icon href={svgLocation} /> Highlight H.R. 8870 Off-System PA Bridges
            </span>
            <span>{toolsmith.highlightOffSystemPa ? "ON" : "RUN"}</span>
          </button>

          <button
            type="button"
            className={`toolsmith-chip-btn ${toolsmith.previewRehabGeometry ? "is-active" : ""}`}
            onClick={() => onToggleToolsmith("previewRehabGeometry")}
          >
            <span>
              <Icon href={svgFiletypeMicroStation} /> Preview MicroStation Rehab Geometry
            </span>
            <span>{toolsmith.previewRehabGeometry ? "ON" : "RUN"}</span>
          </button>
        </div>

        <Divider />

        <div className="panel-heading-row">
          <span className="atlas-section-kicker">
            <Icon href={svgHistory} /> The Ledger ({ledgerMode === "firebase" ? "Firestore" : "Local Seeded"})
          </span>
          <span className="ledger-entry-meta">{ledgerEntries.length} entries</span>
        </div>

        <div className="ledger-feed">
          {ledgerEntries.map((entry) => (
            <div key={entry.id} className="ledger-entry">
              <div className="ledger-entry-meta">
                {entry.timestamp} • {entry.actor} • {entry.category}
              </div>
              <div>{entry.message}</div>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
