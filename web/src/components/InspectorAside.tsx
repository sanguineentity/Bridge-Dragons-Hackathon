import { useState } from "react";
import { Button, Divider } from "@mui/material";
import { Icon } from "@stratakit/mui";
import { svgAISparkle } from "@stratakit/icons/ai-sparkle";
import { svgFilter } from "@stratakit/icons/filter";
import { svgLocation } from "@stratakit/icons/location";
import { svgFiletypeMicroStation } from "@stratakit/icons/filetype-microstation";
import { svgHistory } from "@stratakit/icons/history";
import { svgStatusSuccess } from "@stratakit/icons/status-success";
import { svgStatusWarning } from "@stratakit/icons/status-warning";
import { svgTemperature } from "@stratakit/icons/temperature";
import { svgShield } from "@stratakit/icons/shield";
import { svgHelp } from "@stratakit/icons/help";
import { svgSend } from "@stratakit/icons/send";
import { svgWorkflow } from "@stratakit/icons/workflow";
import {
  getBridgeEssentialSequence,
  getBridgeFlowStagnation,
  getBridgeFourBeatStory,
  getBridgeIncentiveScorecard,
  getBridgeWorldBuilderLens,
  getBridgeZenMilestoneSummary,
} from "../data/mockData";
import { getBridgeManifestation } from "../data/v12DragonFlightData";
import { DragonAvatar } from "./DragonAvatar";
import type {
  AtlasSelectionId,
  BridgeCandidate,
  DragonOrchestrateResponse,
  DragonReactionState,
  DragonTopology,
  FlowStagnationProfile,
  InspectorSubTab,
  ItwinHealthResponse,
  LedgerEntry,
  LedgerFilterMode,
  ScenarioMode,
  SnbiElement,
  ToolsmithFilterState,
  ZenQuestState,
} from "../types";

interface InspectorAsideProps {
  activeBridge: BridgeCandidate;
  topology: DragonTopology;
  scenario: ScenarioMode;
  selectedAtlasId: AtlasSelectionId;
  selectedElementId: string | null;
  toolsmith: ToolsmithFilterState;
  ledgerEntries: LedgerEntry[];
  ledgerMode: "firebase" | "local";
  activeSubTab: InspectorSubTab;
  zenQuest: ZenQuestState;
  orchestrationResult: DragonOrchestrateResponse | null;
  orchestrationLoading: boolean;
  itwinHealth: ItwinHealthResponse | null;
  scorecardCommitted: boolean;
  isSummoning?: boolean;
  mcpActive?: boolean;
  zenCelebration?: boolean;
  isMobile?: boolean;
  onChangeSubTab: (tab: InspectorSubTab) => void;
  onSelectElement: (elementId: string | null) => void;
  onToggleToolsmith: (key: "isolateCs4Critical" | "highlightOffSystemPa" | "previewRehabGeometry" | "watershedThermalStress") => void;
  onRunCustomToolsmith: (prompt: string) => void;
  onClearCustomToolsmith: () => void;
  onSignOffPriority: () => void;
  onRouteSpecAndFocus: (flow: FlowStagnationProfile) => void;
  onCommitScorecardPact: () => void;
  onRunOrchestrateCheck: () => void;
  onProbeItwinHealth: () => void;
  onSubmitHelpRequest: (message: string) => void;
  onSelectLedgerEntry: (entry: LedgerEntry) => void;
}

const HIGH_SIGNAL_CATEGORIES = new Set<LedgerEntry["category"]>([
  "Scenario",
  "Zen",
  "HumanSignoff",
  "HelpRequest",
  "MCP",
  "Toolsmith",
  "Orchestrator",
]);

function getNextCalmStepCopy(
  zenQuest: ZenQuestState,
  scenario: ScenarioMode,
  bridge: BridgeCandidate
): { stepNum: string; text: string } {
  if (!zenQuest.signalVerified) {
    return {
      stepNum: "01",
      text: `Verify NBE signal or +2.9°C scour on ${bridge.shortLabel ?? bridge.name.split(" over ")[0]}`,
    };
  }
  if (!zenQuest.prioritySignedOff) {
    return {
      stepNum: "02",
      text:
        scenario === "B"
          ? "Sign off H.R. 8870 Priority gate below to lock Scenario B"
          : "Switch to Scenario B & sign off H.R. 8870 Priority gate",
    };
  }
  if (!zenQuest.deliveryUnblocked) {
    return {
      stepNum: "03",
      text: "Run Toolsmith filter or approve MicroStation MCP rehab job",
    };
  }
  if (!zenQuest.loopClosed) {
    return {
      stepNum: "04",
      text: "Review DSM Ring of Fire & close cycle in The Ledger",
    };
  }
  return {
    stepNum: "✓",
    text: "Flow 4/4 complete — Ready for next PA bridge or MCP commit",
  };
}

export function InspectorAside({
  activeBridge,
  topology,
  scenario,
  selectedAtlasId,
  selectedElementId,
  toolsmith,
  ledgerEntries,
  ledgerMode,
  activeSubTab,
  zenQuest,
  orchestrationResult,
  orchestrationLoading,
  itwinHealth,
  scorecardCommitted,
  isSummoning = false,
  mcpActive = false,
  zenCelebration = false,
  isMobile = false,
  onChangeSubTab,
  onSelectElement,
  onToggleToolsmith,
  onRunCustomToolsmith,
  onClearCustomToolsmith,
  onSignOffPriority,
  onRouteSpecAndFocus,
  onCommitScorecardPact,
  onRunOrchestrateCheck,
  onProbeItwinHealth,
  onSubmitHelpRequest,
  onSelectLedgerEntry,
}: InspectorAsideProps) {
  const [toolsmithInput, setToolsmithInput] = useState("");
  const [helpInput, setHelpInput] = useState("");
  const [ledgerFilter, setLedgerFilter] = useState<LedgerFilterMode>("high-signal");
  const [selectedLedgerId, setSelectedLedgerId] = useState<string | null>(null);

  const isShepherdSelected = selectedAtlasId === "the-ledger";
  const dragon =
    topology.dragons.find((d) => d.id === (isShepherdSelected ? "verdantcoil" : selectedAtlasId)) ??
    topology.dragons[1];

  const { financing, constructability, utility, need } = activeBridge.kpis;
  const isScenarioB = scenario === "B";

  const elementsList: SnbiElement[] = (
    activeBridge.elements ??
    activeBridge.snbi.elements ??
    []
  )
    .filter((el) => el.parentElementId === null)
    .slice(0, 6);

  const selectedElement = elementsList.find((e) => e.elementId === selectedElementId) ?? null;

  const localMatchStr =
    financing.localMatchRehabUsd >= 1e6
      ? `$${(financing.localMatchRehabUsd / 1e6).toFixed(2)}M`
      : `$${Math.round(financing.localMatchRehabUsd / 1000)}K`;

  const zenMilestone = getBridgeZenMilestoneSummary(activeBridge);
  const flowStagnation = getBridgeFlowStagnation(activeBridge);
  const fourBeatStory = getBridgeFourBeatStory(activeBridge, scenario);
  const worldBuilder = getBridgeWorldBuilderLens(activeBridge, scenario);
  const essentialSeq = getBridgeEssentialSequence(activeBridge, scenario);
  const scorecardRows = getBridgeIncentiveScorecard(activeBridge);

  const completedZenCount = [
    zenQuest.signalVerified,
    zenQuest.prioritySignedOff,
    zenQuest.deliveryUnblocked,
    zenQuest.loopClosed,
  ].filter(Boolean).length;

  const nextStep = getNextCalmStepCopy(zenQuest, scenario, activeBridge);

  const filteredLedger =
    ledgerFilter === "high-signal"
      ? ledgerEntries.filter((e) => HIGH_SIGNAL_CATEGORIES.has(e.category))
      : ledgerEntries;
  const displayedLedger = filteredLedger.length > 0 ? filteredLedger : ledgerEntries.slice(0, 4);
  const selectedLedgerEntry =
    ledgerEntries.find((e) => e.id === selectedLedgerId) ?? null;

  const channelDisplay =
    activeBridge.snbi.channelRating !== null && activeBridge.snbi.channelRating !== undefined
      ? `Channel ${activeBridge.snbi.channelRating}`
      : "Non-waterway";
  const scourDisplay = activeBridge.snbi.scourRating ?? "N";

  const watchdog = topology.ledger.watchdogDragon;
  const activeSeatId: AtlasSelectionId = isShepherdSelected ? "the-ledger" : dragon.id;
  const manifestation = getBridgeManifestation(activeBridge.bridgeId, activeSeatId);
  const avatarReaction: DragonReactionState = isSummoning
    ? "summoning"
    : mcpActive && !isShepherdSelected && dragon.id === "ironmaw"
      ? "forge-beam"
      : (zenCelebration || completedZenCount === 4) &&
          !isShepherdSelected &&
          dragon.id === "verdantcoil"
        ? "zen-celebration"
        : scenario === "A" &&
            !isShepherdSelected &&
            flowStagnation.zombieDecisionYears > 0 &&
            (dragon.id === "emberwatch" || dragon.id === "aetherwing")
          ? "ring-of-fire"
          : "awakening";

  return (
    <aside
      className={`shell-aside ${isMobile ? "is-mobile-aside" : ""}`}
      aria-label="Persona and Bridge KPI Inspector"
    >
      {/* 1. Calm Next Step Banner (Zen #11 + Cognitive Bandwidth #14) */}
      <div className="calm-step-banner" role="status" aria-label="Next Calm Step">
        <span className="calm-step-badge">Flow {completedZenCount}/4</span>
        <span className="calm-step-text">
          <strong>Next ({nextStep.stepNum}):</strong> {nextStep.text}
        </span>
      </div>

      {/* 2. 3-Tab Sub-Switcher: Decision | Dragon | Tools & Ledger */}
      <div className="aside-subtabs" role="tablist" aria-label="Inspector sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === "decision"}
          className={`aside-subtab-btn ${activeSubTab === "decision" ? "is-active" : ""}`}
          onClick={() => onChangeSubTab("decision")}
        >
          Decision
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === "dragon"}
          className={`aside-subtab-btn ${activeSubTab === "dragon" ? "is-active" : ""}`}
          onClick={() => onChangeSubTab("dragon")}
        >
          {isShepherdSelected ? "Shepherd #10" : `#${manifestation.rosterNumber} (${dragon.number})`}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === "tools-ledger"}
          className={`aside-subtab-btn ${activeSubTab === "tools-ledger" ? "is-active" : ""}`}
          onClick={() => onChangeSubTab("tools-ledger")}
        >
          Tools &amp; Ledger ({displayedLedger.length})
        </button>
      </div>

      {/* TAB 1: DECISION (4 KPIs, Living Place +2.9°C, NBE Chips, Human Sovereignty Gate, Ignis-Flow LRM) */}
      {activeSubTab === "decision" && (
        <div className="aside-tab-panel" role="tabpanel" aria-label="Bridge Decision KPIs">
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
                    ? constructability.recommendedIntervention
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

            {/* Living Place & +2.9°C Scour/Channel Readout */}
            <div className="living-place-strip">
              <div className="living-place-header">
                <span className="atlas-section-kicker">
                  <Icon href={svgTemperature} /> Living Place &amp; +2.9°C Corridor
                </span>
                <span className="ledger-entry-meta">
                  {channelDisplay} • Scour {scourDisplay}
                </span>
              </div>
              <div className="living-place-text">
                <strong>{utility.featureIntersected ?? activeBridge.location.corridor}:</strong>{" "}
                {activeBridge.policyContext.waterwayClosureDetail ??
                  activeBridge.policyContext.pedestrianClosureDetail ??
                  activeBridge.policyContext.politicalDeferralSummary}
              </div>
            </div>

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

            {selectedElement && (
              <div className="selected-element-note">
                <strong>
                  [{selectedElement.elementId}] {selectedElement.name}
                </strong>{" "}
                (HI {selectedElement.healthIndex}) — {selectedElement.primaryDefect}
              </div>
            )}
          </section>

          {/* Human Sovereignty Priority Sign-Off Gate (Scenario B + Zen Step 2) */}
          <section className="inspector-card" aria-label="Human Sovereignty Priority Gate">
            <div className="panel-heading-row">
              <span className="atlas-section-kicker">
                <Icon href={svgShield} /> Human Sovereignty Gate
              </span>
              <span
                className={`relay-chip-status ${
                  zenQuest.prioritySignedOff
                    ? "relay-status-success"
                    : isScenarioB
                      ? "relay-status-info"
                      : "relay-status-warning"
                }`}
              >
                {zenQuest.prioritySignedOff ? "Signed Off" : isScenarioB ? "Ready" : "Scenario A"}
              </span>
            </div>

            {zenQuest.prioritySignedOff && isScenarioB ? (
              <div className="dsm-direction-banner">
                <Icon href={svgStatusSuccess} /> <strong>{zenMilestone.title}:</strong>{" "}
                {zenMilestone.summary}
              </div>
            ) : (
              <div className="sovereignty-gate-box">
                <div className="persona-flow-text">
                  {isScenarioB
                    ? `Confirm ${activeBridge.policyContext.offSystemBridge ? "H.R. 8870 20% Off-System + STAG" : "H.R. 8870 NHS Formula + STAG"} (${localMatchStr} match) to unlock Zen Flow Milestone.`
                    : "Preview Scenario B or click below to switch to H.R. 8870 Rehab and sign off human priority."}
                </div>
                <Button
                  variant="contained"
                  size="small"
                  color="primary"
                  onClick={onSignOffPriority}
                  startIcon={<Icon href={svgStatusSuccess} />}
                  className="sovereignty-action-btn"
                >
                  Sign Off H.R. 8870 Priority
                </Button>
              </div>
            )}
          </section>

          {/* Ignis-Flow LRM / Spec Trap Alert + Route Spec & Focus 3D */}
          <section className="inspector-card" aria-label="Ignis-Flow LRM and Spec Routing">
            <div className="panel-heading-row">
              <span className="atlas-section-kicker">
                <Icon href={svgStatusWarning} /> Ignis-Flow LRM &amp; Spec Trap
              </span>
              <span className="relay-chip-status relay-status-warning">
                {flowStagnation.zombieDecisionYears > 0
                  ? `${flowStagnation.zombieDecisionYears}y Frozen`
                  : "Watch LRM"}
              </span>
            </div>
            <div className="persona-flow-text">
              <strong>{flowStagnation.lrmStatus}</strong>
            </div>
            <div className="lrm-alert-box">{flowStagnation.maskedDecayAlert}</div>
            <div className="persona-flow-text">{flowStagnation.backwardSpecRoute}</div>
            <Button
              variant="outlined"
              size="small"
              onClick={() => onRouteSpecAndFocus(flowStagnation)}
              startIcon={<Icon href={svgWorkflow} />}
              className="sovereignty-action-btn"
            >
              Route Spec &amp; Focus 3D (#{flowStagnation.maskedDecayElementId})
            </Button>
          </section>
        </div>
      )}

      {/* TAB 2: DRAGON (Selected Dragon or Shepherd #10, Roster #1-14, 4-Beat, WorldBuilder, Enlightenment, Scorecard, 3-Gate & 4-Voice) */}
      {activeSubTab === "dragon" && (
        <div className="aside-tab-panel" role="tabpanel" aria-label="Dragon Persona and Sensemaking">
          {isShepherdSelected && watchdog ? (
            <section className="inspector-card" aria-label="Shepherd #10 Watchdog Telemetry">
              <div className="panel-heading-row">
                <span className="atlas-section-kicker">{watchdog.badgeLabel}</span>
                <span className="relay-chip-status relay-status-info">
                  Roster #{manifestation.rosterNumber}
                </span>
              </div>

              <DragonAvatar
                seatId="the-ledger"
                variant="inspector"
                reaction={isSummoning ? "summoning" : "awakening"}
                selected
                rosterBadge={`#${manifestation.rosterNumber}`}
                accentHex="#E0B978"
                alt={`${manifestation.manifestedName} live API and MCP watchdog`}
              />

              <h2 className="persona-name">{manifestation.manifestedName}</h2>
              <div className="persona-seat-subtitle">
                {manifestation.seatLabel} • {manifestation.manifestedTitle}
              </div>
              <div className="persona-lineage-meta">
                Steward / Creator: {manifestation.trainerLineage}
              </div>

              <p className="persona-brief">
                {scenario === "A" ? manifestation.voiceScenarioA : manifestation.voiceScenarioB}
              </p>

              <div className="lrm-alert-box">
                <strong>Diagnostic Question:</strong> {manifestation.diagnosticQuestion}
              </div>

              <div className="lrm-alert-box">
                <strong>Active Bridge Stall Watch:</strong> {flowStagnation.lrmStatus}
              </div>
              <div className="dragon-roster-pills">
                {watchdog.monitoredSystems.map((sys) => (
                  <span key={sys} className="roster-mini-pill">
                    {sys}
                  </span>
                ))}
              </div>
              <div className="shepherd-health-row">
                <span className="persona-flow-text">
                  <strong>iTwin Proxy:</strong>{" "}
                  {itwinHealth
                    ? itwinHealth.configured
                      ? "Configured"
                      : "Fallback Mode (Procedural 3D)"
                    : "Not probed yet"}
                </span>
                <Button variant="outlined" size="small" onClick={onProbeItwinHealth}>
                  Check /api/itwin
                </Button>
              </div>
            </section>
          ) : (
            <section className="inspector-card" aria-label="Selected Dragon Persona">
              <div className="panel-heading-row">
                <span className="atlas-section-kicker">
                  Roster #{manifestation.rosterNumber} • Seat {dragon.number}
                </span>
                <span className="relay-chip-status relay-status-info">
                  {dragon.figmaRoleLabel}
                </span>
              </div>

              <DragonAvatar
                seatId={dragon.id}
                variant="inspector"
                reaction={avatarReaction}
                selected
                rosterBadge={`#${manifestation.rosterNumber}`}
                accentHex={dragon.accentHex}
                alt={`${manifestation.manifestedName} (${dragon.name}) dragon portrait`}
              />

              <h2 className="persona-name">{manifestation.manifestedName}</h2>
              <div className="persona-seat-subtitle">
                Seat {dragon.number} • {dragon.name} ({dragon.figmaRoleLabel})
              </div>
              <div className="persona-lineage-meta">
                {manifestation.manifestedTitle} • {manifestation.trainerLineage}
              </div>

              <p className="persona-brief">
                {scenario === "A" ? manifestation.voiceScenarioA : manifestation.voiceScenarioB}
              </p>

              <div className="lrm-alert-box">
                <strong>Diagnostic Question:</strong> {manifestation.diagnosticQuestion}
              </div>

              {/* Mapped Master Roster #1–#14 Details */}
              {dragon.rosterDetails && dragon.rosterDetails.length > 0 && (
                <div className="roster-detail-list">
                  {dragon.rosterDetails.map((rd) => (
                    <div key={rd.rosterNumber} className="roster-detail-item">
                      <div className="roster-detail-title">
                        #{rd.rosterNumber} {rd.name}
                      </div>
                      <div className="roster-detail-meta">
                        {rd.lineage} • {rd.role}
                      </div>
                    </div>
                  ))}
                </div>
              )}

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
            </section>
          )}

          {/* 3-Gate & 4-Voice Live Orchestration Check (/api/dragon/orchestrate) */}
          <section className="inspector-card" aria-label="Ignis-Terra 3-Gate and 4-Voice Check">
            <div className="panel-heading-row">
              <span className="atlas-section-kicker">
                <Icon href={svgAISparkle} /> Ignis-Terra 3-Gate &amp; 4-Voice
              </span>
              {orchestrationResult && (
                <span className="ledger-entry-meta">{orchestrationResult.mode}</span>
              )}
            </div>

            <Button
              variant="contained"
              size="small"
              onClick={onRunOrchestrateCheck}
              disabled={orchestrationLoading}
              startIcon={<Icon href={svgAISparkle} />}
              className="sovereignty-action-btn"
            >
              {orchestrationLoading ? "Synthesizing Gates…" : "Run 3-Gate & 4-Voice Check"}
            </Button>

            {orchestrationResult && (
              <div className="orchestration-results">
                <div className="gate-pill-list">
                  {orchestrationResult.regenerativeGates.map((g) => (
                    <div key={g.gate} className="gate-row">
                      <span
                        className={`relay-chip-status ${
                          g.passed ? "relay-status-success" : "relay-status-error"
                        }`}
                      >
                        {g.passed ? "PASS" : "HOLD"} • {g.gate}
                      </span>
                      <div className="persona-flow-text">{g.evidence}</div>
                    </div>
                  ))}
                </div>

                <div className="voices-list">
                  {orchestrationResult.fourVoices.map((v) => (
                    <div key={v.voice} className="voice-row">
                      <strong>{v.voice}:</strong> {v.stance}
                    </div>
                  ))}
                </div>

                <div className="coherence-box">
                  <div>
                    <strong>Coherence:</strong> {orchestrationResult.narrativeCoherence}
                  </div>
                  <div>
                    <strong>Fidelity:</strong> {orchestrationResult.narrativeFidelity}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Aetherwing 4-Beat Story + WorldBuilder 2026 vs 2045 + Enlightenment 3-Step */}
          <section className="inspector-card" aria-label="4-Beat Story, WorldBuilder, and Enlightenment">
            <span className="atlas-section-kicker">Aetherwing 4-Beat Narrative</span>
            <div className="story-beats">
              <div className="persona-flow-text">
                <strong>1. Happened:</strong> {fourBeatStory.whatHappened}
              </div>
              <div className="persona-flow-text">
                <strong>2. Hurt:</strong> {fourBeatStory.whosHurt}
              </div>
              <div className="persona-flow-text">
                <strong>3. 2045 Stakes:</strong> {fourBeatStory.year5And2045Stakes}
              </div>
              <div className="persona-flow-text">
                <strong>4. Decide Now:</strong> {fourBeatStory.decisionNeededNow}
              </div>
            </div>

            <Divider />

            <span className="atlas-section-kicker">
              WorldBuilder #5 • {worldBuilder.corridorName}
            </span>
            <div className="worldbuilder-compare">
              <div className="persona-flow-text">
                <strong>2026:</strong> {worldBuilder.dayIn2026}
              </div>
              <div className="persona-flow-text">
                <strong>2045:</strong> {worldBuilder.dayIn2045}
              </div>
            </div>

            <Divider />

            <span className="atlas-section-kicker">Enlightenment #7 • Essential Sequence</span>
            <div className="story-beats">
              {essentialSeq.map((step) => (
                <div key={step.order} className="persona-flow-text">
                  <strong>
                    {step.order}. {step.stage}:
                  </strong>{" "}
                  {step.text}
                </div>
              ))}
            </div>
          </section>

          {/* Incentive Alignment Scorecard Preview + Commit Pact */}
          <section className="inspector-card" aria-label="Incentive Alignment Shared Scorecard">
            <div className="panel-heading-row">
              <span className="atlas-section-kicker">Incentive #8 • Shared Scorecard</span>
              {scorecardCommitted && (
                <span className="relay-chip-status relay-status-success">Pact Committed</span>
              )}
            </div>
            <div className="scorecard-mini-list">
              {scorecardRows.map((row) => (
                <div key={row.party} className="scorecard-mini-row">
                  <div className="persona-flow-label">{row.party}</div>
                  <div className="persona-flow-text">{row.alignedMechanism}</div>
                </div>
              ))}
            </div>
            <Button
              variant={scorecardCommitted ? "outlined" : "contained"}
              size="small"
              color="primary"
              onClick={onCommitScorecardPact}
              startIcon={<Icon href={svgStatusSuccess} />}
              className="sovereignty-action-btn"
            >
              {scorecardCommitted ? "Shared Scorecard Pact Logged" : "Commit Shared Scorecard Pact"}
            </Button>
          </section>
        </div>
      )}

      {/* TAB 3: TOOLS & LEDGER (4 Toolsmith Chips, Ask Toolsmith, Metta Help Request, High Signal | All Ledger) */}
      {activeSubTab === "tools-ledger" && (
        <div className="aside-tab-panel" role="tabpanel" aria-label="Toolsmith and The Ledger">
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

              <button
                type="button"
                className={`toolsmith-chip-btn ${toolsmith.watershedThermalStress ? "is-active" : ""}`}
                onClick={() => onToggleToolsmith("watershedThermalStress")}
              >
                <span>
                  <Icon href={svgTemperature} /> +2.9°C Watershed &amp; Thermal Stress
                </span>
                <span>{toolsmith.watershedThermalStress ? "ON" : "RUN"}</span>
              </button>
            </div>

            {/* Live "Ask Toolsmith" Custom Query Input */}
            <form
              className="aside-inline-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!toolsmithInput.trim()) return;
                onRunCustomToolsmith(toolsmithInput.trim());
                setToolsmithInput("");
              }}
            >
              <label className="sr-only" htmlFor="ask-toolsmith-input">
                Ask Toolsmith custom 3D filter query
              </label>
              <input
                id="ask-toolsmith-input"
                type="text"
                className="aside-text-input"
                value={toolsmithInput}
                onChange={(e) => setToolsmithInput(e.target.value)}
                placeholder="Ask Toolsmith: e.g. cs4 >= 20 or #205 scour"
              />
              <Button type="submit" variant="contained" size="small">
                Ask
              </Button>
            </form>

            {toolsmith.customQuery && (
              <div className="custom-query-banner">
                <div className="persona-flow-text">{toolsmith.customQuery.summary}</div>
                <button
                  type="button"
                  className="mini-link-btn"
                  onClick={onClearCustomToolsmith}
                >
                  Clear
                </button>
              </div>
            )}
          </section>

          {/* Metta #4 Non-Blaming Help Request Composer */}
          <section className="inspector-card" aria-label="Metta Non-Blaming Help Request">
            <div className="panel-heading-row">
              <span className="atlas-section-kicker">
                <Icon href={svgHelp} /> Metta #4 • Open Help Request
              </span>
              <span className="ledger-entry-meta">No Blame</span>
            </div>
            <form
              className="aside-inline-form"
              onSubmit={(e) => {
                e.preventDefault();
                const text = helpInput.trim();
                if (!text) return;
                onSubmitHelpRequest(text);
                setHelpInput("");
              }}
            >
              <label className="sr-only" htmlFor="metta-help-input">
                Share incomplete signal or ask for cross-team help
              </label>
              <input
                id="metta-help-input"
                type="text"
                className="aside-text-input"
                value={helpInput}
                onChange={(e) => setHelpInput(e.target.value)}
                placeholder="Surface an early uncertainty or permit blocker…"
              />
              <Button
                type="submit"
                variant="outlined"
                size="small"
                startIcon={<Icon href={svgSend} />}
              >
                Post
              </Button>
            </form>
          </section>

          {/* The Ledger Feed with High Signal | All Filter & Clickable Entries */}
          <section className="inspector-card" aria-label="The Ledger Shared Feed">
            <div className="panel-heading-row">
              <span className="atlas-section-kicker">
                <Icon href={svgHistory} /> The Ledger (
                {ledgerMode === "firebase" ? "Firestore" : "Local Seeded"})
              </span>
              <div className="ledger-filter-group" role="group" aria-label="Filter Ledger entries">
                <button
                  type="button"
                  className={`ledger-filter-btn ${ledgerFilter === "high-signal" ? "is-active" : ""}`}
                  onClick={() => setLedgerFilter("high-signal")}
                >
                  High Signal
                </button>
                <button
                  type="button"
                  className={`ledger-filter-btn ${ledgerFilter === "all" ? "is-active" : ""}`}
                  onClick={() => setLedgerFilter("all")}
                >
                  All ({ledgerEntries.length})
                </button>
              </div>
            </div>

            <div className="ledger-feed">
              {displayedLedger.map((entry) => {
                const isSelected = selectedLedgerId === entry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    className={`ledger-entry ledger-entry-btn ${isSelected ? "is-selected" : ""}`}
                    onClick={() => {
                      setSelectedLedgerId(isSelected ? null : entry.id);
                      onSelectLedgerEntry(entry);
                    }}
                  >
                    <div className="ledger-entry-meta">
                      {entry.timestamp} • {entry.actor} • {entry.category}
                    </div>
                    <div className="ledger-entry-msg">{entry.message}</div>
                  </button>
                );
              })}
            </div>

            {selectedLedgerEntry && (
              <div className="selected-element-note">
                <strong>{selectedLedgerEntry.actor}</strong> ({selectedLedgerEntry.category}) •{" "}
                Provenance: {selectedLedgerEntry.provenance ?? "hero-bridge-snbi.json"}
              </div>
            )}
          </section>
        </div>
      )}
    </aside>
  );
}
