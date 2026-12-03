import { useCallback, useEffect, useMemo, useState } from "react";
import { Tab, Tabs } from "@mui/material";
import { Icon } from "@stratakit/mui";
import { svg3D } from "@stratakit/icons/3d";
import { svgNetwork } from "@stratakit/icons/network";
import { svgMCPServer } from "@stratakit/icons/mcp-server";
import { svgStatusError } from "@stratakit/icons/status-error";
import { svgStatusSuccess } from "@stratakit/icons/status-success";
import { CesiumBridgeStage } from "./components/CesiumBridgeStage";
import { DragonAtlasTopology } from "./components/DragonAtlasTopology";
import { DsmMatrixAndMcpView } from "./components/DsmMatrixAndMcpView";
import { InspectorAside } from "./components/InspectorAside";
import {
  BRIDGE_CANDIDATES,
  BRIDGE_SHORT_LABELS,
  dragonTopology,
  getBridgeCcpm,
  getBridgeWorldBuilderLens,
  getInitialLedgerForBridge,
  getInitialMcpJobsForBridge,
  LEDGER_STAR_URL,
  paPoorBridges,
} from "./data/mockData";
import {
  checkItwinHealth,
  fetchItwinTileset,
  orchestrateDragonBrief,
  parseToolsmithPromptLocally,
} from "./services/dragonClient";
import { createFirebaseLedgerHandle } from "./services/firebaseLedger";
import type {
  AtlasSelectionId,
  BridgeCandidate,
  CameraPreset,
  DragonId,
  DragonOrchestrateResponse,
  DsmLink,
  DsmNodeId,
  FlowStagnationProfile,
  InspectorSubTab,
  ItwinHealthResponse,
  LedgerEntry,
  McpJob,
  PoorBridgeFeatureProperties,
  ScenarioMode,
  ToolsmithFilterState,
  ViewTab,
  ZenQuestState,
} from "./types";

function formatUtcNow(): string {
  const now = new Date();
  return `${now.toISOString().slice(11, 19)} UTC`;
}

function getDefaultElementForBridge(bridge: BridgeCandidate): string | null {
  const els = (bridge.elements ?? bridge.snbi.elements ?? []).filter(
    (e) => e.parentElementId === null
  );
  const worst = [...els].sort(
    (a, b) => b.cs4_pct - a.cs4_pct || b.cs3_pct - a.cs3_pct || a.healthIndex - b.healthIndex
  )[0];
  return worst?.elementId ?? null;
}

function getDefaultCameraPresetForBridge(bridgeId: string): CameraPreset {
  if (bridgeId === "000000000022452" || bridgeId === "000000000009967") {
    return "under-deck";
  }
  return "ohl-truss";
}

function createInitialZenQuest(): ZenQuestState {
  return {
    signalVerified: false,
    prioritySignedOff: false,
    deliveryUnblocked: false,
    loopClosed: false,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>("split");
  const [activeBridgeId, setActiveBridgeId] = useState<string>(BRIDGE_CANDIDATES[0].bridgeId);
  const [scenario, setScenario] = useState<ScenarioMode>("A");
  const [selectedAtlasId, setSelectedAtlasId] = useState<AtlasSelectionId>("aetherwing");
  const [selectedElementId, setSelectedElementId] = useState<string | null>("120");
  const [selectedDsmLinkId, setSelectedDsmLinkId] = useState<string | null>(null);
  const [selectedDsmNodePair, setSelectedDsmNodePair] = useState<{
    row: DsmNodeId;
    col: DsmNodeId;
  } | null>(null);
  const [showDsmTethers, setShowDsmTethers] = useState<boolean>(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("ohl-truss");
  const [cesiumLoading, setCesiumLoading] = useState<boolean>(true);
  const [inspectorSubTab, setInspectorSubTab] = useState<InspectorSubTab>("decision");

  const [toolsmith, setToolsmith] = useState<ToolsmithFilterState>({
    isolateCs4Critical: false,
    highlightOffSystemPa: false,
    previewRehabGeometry: false,
    watershedThermalStress: false,
    customQuery: null,
  });

  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>(() =>
    getInitialLedgerForBridge(BRIDGE_CANDIDATES[0].bridgeId)
  );
  const [mcpJobs, setMcpJobs] = useState<McpJob[]>(() =>
    getInitialMcpJobsForBridge(BRIDGE_CANDIDATES[0].bridgeId)
  );
  const [zenQuestByBridge, setZenQuestByBridge] = useState<Record<string, ZenQuestState>>({});
  const [scorecardCommittedByBridge, setScorecardCommittedByBridge] = useState<
    Record<string, boolean>
  >({});
  const [orchestrationResult, setOrchestrationResult] =
    useState<DragonOrchestrateResponse | null>(null);
  const [orchestrationLoading, setOrchestrationLoading] = useState<boolean>(false);
  const [itwinHealth, setItwinHealth] = useState<ItwinHealthResponse | null>(null);
  const [itwinTilesetUrl, setItwinTilesetUrl] = useState<string | null>(null);

  const firebaseHandle = useMemo(() => createFirebaseLedgerHandle(), []);

  const activeBridge = useMemo(
    () =>
      BRIDGE_CANDIDATES.find((b) => b.bridgeId === activeBridgeId) ?? BRIDGE_CANDIDATES[0],
    [activeBridgeId]
  );

  const activeWorldBuilderLens = useMemo(
    () => getBridgeWorldBuilderLens(activeBridge, scenario),
    [activeBridge, scenario]
  );

  const selectedDragonId: DragonId =
    selectedAtlasId === "the-ledger" ? "verdantcoil" : selectedAtlasId;

  const activeZenQuest: ZenQuestState =
    zenQuestByBridge[activeBridge.bridgeId] ?? createInitialZenQuest();

  const completedZenCount = [
    activeZenQuest.signalVerified,
    activeZenQuest.prioritySignedOff,
    activeZenQuest.deliveryUnblocked,
    activeZenQuest.loopClosed,
  ].filter(Boolean).length;

  const updateActiveZenQuest = useCallback(
    (patch: Partial<ZenQuestState>) => {
      setZenQuestByBridge((prev) => ({
        ...prev,
        [activeBridge.bridgeId]: {
          ...(prev[activeBridge.bridgeId] ?? createInitialZenQuest()),
          ...patch,
        },
      }));
    },
    [activeBridge.bridgeId]
  );

  // Subscribe to Firestore bridges/{bridgeId}/{ledger,mcpJobs} (resets per bridge cleanly)
  useEffect(() => {
    setLedgerEntries(getInitialLedgerForBridge(activeBridge.bridgeId));
    setMcpJobs(getInitialMcpJobsForBridge(activeBridge.bridgeId));
    const unsubLedger = firebaseHandle.subscribeLedger(activeBridge.bridgeId, setLedgerEntries);
    const unsubJobs = firebaseHandle.subscribeMcpJobs(activeBridge.bridgeId, setMcpJobs);
    return () => {
      unsubLedger();
      unsubJobs();
    };
  }, [activeBridge.bridgeId, firebaseHandle]);

  // Probe iTwin health silently once on mount (zero network calls in local offline preview)
  useEffect(() => {
    let cancelled = false;
    void checkItwinHealth().then(async (health) => {
      if (cancelled) return;
      setItwinHealth(health);
      const envIModelId = import.meta.env.VITE_ITWIN_IMODEL_ID as string | undefined;
      if (health.configured && envIModelId) {
        const tileset = await fetchItwinTileset(envIModelId);
        if (!cancelled && tileset.ok && tileset.tilesetUrl) {
          setItwinTilesetUrl(tileset.tilesetUrl);
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const appendLedger = useCallback(
    (
      actor: string,
      category: LedgerEntry["category"],
      message: string,
      provenance = "hero-bridge-snbi.json"
    ) => {
      const entry: LedgerEntry = {
        id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: formatUtcNow(),
        actor,
        category,
        message,
        provenance,
      };
      setLedgerEntries((prev) => [entry, ...prev]);
      void firebaseHandle.appendLedgerEntry(activeBridge.bridgeId, entry);
    },
    [activeBridge.bridgeId, firebaseHandle]
  );

  // Keep active ViewTab when switching bridges (Fix #31 UX friction)
  const handleSelectBridge = (bridgeId: string) => {
    const target = BRIDGE_CANDIDATES.find((b) => b.bridgeId === bridgeId);
    if (!target || target.bridgeId === activeBridge.bridgeId) return;
    setActiveBridgeId(target.bridgeId);
    setSelectedElementId(getDefaultElementForBridge(target));
    setCameraPreset(getDefaultCameraPresetForBridge(target.bridgeId));
    setOrchestrationResult(null);
    setSelectedDsmNodePair(null);
    appendLedger(
      "Shepherd #10",
      "Selection",
      `Focused ${target.name} (${target.bridgeId}, ${target.structureArchetype}, ${target.kpis.utility.averageDailyTraffic.toLocaleString()} ADT).`
    );
  };

  const handleScenarioChange = (next: ScenarioMode) => {
    if (next === scenario) return;
    setScenario(next);
    setOrchestrationResult(null);
    const ccpm = getBridgeCcpm(activeBridge);
    const shortName = BRIDGE_SHORT_LABELS[activeBridge.bridgeId] ?? activeBridge.name;
    if (next === "B") {
      appendLedger(
        "Aetherwing",
        "Scenario",
        `Previewing Scenario B on ${shortName}: CCPM Buffer ${ccpm.scenarioB.bufferConsumedPct}% (${ccpm.scenarioB.zone}), Yr 5 Rating ${activeBridge.kpis.need.projectedYear5RatingIfRehabbed}. Sign off H.R. 8870 priority to lock.`
      );
    } else {
      updateActiveZenQuest({ prioritySignedOff: false });
      appendLedger(
        "Aetherwing",
        "Scenario",
        `Switched to Scenario A on ${shortName}: Defer Maintenance (CCPM ${ccpm.scenarioA.bufferConsumedPct}% ${ccpm.scenarioA.zone}, Yr 5 Rating ${activeBridge.kpis.need.projectedYear5RatingIfDeferred}).`
      );
    }
  };

  const handleSelectDragon = (dragonId: DragonId) => {
    setSelectedAtlasId(dragonId);
    setInspectorSubTab("dragon");
    const dragon = dragonTopology.dragons.find((d) => d.id === dragonId);
    if (dragon) {
      appendLedger(
        dragon.name,
        "Selection",
        `Focused ${dragon.name} (${dragon.role}) — ${dragon.diagnosticQuestion}`,
        "dragon-topology-v1.json"
      );
    }
  };

  const handleSelectLedgerHub = () => {
    setSelectedAtlasId("the-ledger");
    setInspectorSubTab("dragon");
    void checkItwinHealth().then(setItwinHealth);
    appendLedger(
      "Shepherd #10",
      "Selection",
      `Inspected The Ledger & Shepherd #10 Watchdog telemetry for ${BRIDGE_SHORT_LABELS[activeBridge.bridgeId] ?? activeBridge.name}.`,
      "dragon-topology-v1.json"
    );
  };

  const handleSelectHandoff = (handoffId: string) => {
    const handoff = dragonTopology.clockwiseHandoffs.find((h) => h.id === handoffId);
    if (!handoff) return;
    setSelectedAtlasId(handoff.to);
    setInspectorSubTab("dragon");
    appendLedger(
      "Circular Flow",
      "Selection",
      `Traced Handoff ${handoff.label}: ${handoff.from} -> ${handoff.to}.`,
      "dragon-topology-v1.json"
    );
  };

  const handleSelectDsmLink = (link: DsmLink | null) => {
    setSelectedDsmLinkId(link?.id ?? null);
    if (link) {
      setSelectedDsmNodePair({ row: link.to, col: link.from });
      updateActiveZenQuest({ loopClosed: true });
      appendLedger(
        "DSM Dragon #12",
        "Selection",
        `Inspected DSM tether ${link.label} (${link.type}).`,
        "dragon-topology-v1.json"
      );
    }
  };

  const handleSelectDsmCell = (row: DsmNodeId, col: DsmNodeId, link: DsmLink | null) => {
    setSelectedDsmNodePair({ row, col });
    setSelectedDsmLinkId(link?.id ?? null);
    updateActiveZenQuest({ loopClosed: true });
  };

  const handleSelectElement = (elementId: string | null) => {
    setSelectedElementId(elementId);
    if (elementId) {
      updateActiveZenQuest({ signalVerified: true });
      const el = (activeBridge.elements ?? activeBridge.snbi.elements ?? []).find(
        (item) => item.parentElementId === null && item.elementId === elementId
      );
      if (el) {
        appendLedger(
          "Cesium Stage",
          "Selection",
          `Picked NBE [${el.elementId}] ${el.name} (HI ${el.healthIndex}, CS4 ${el.cs4_pct}%, CS3 ${el.cs3_pct}%).`
        );
      }
    }
  };

  const handleSelectRemoteBridge = (bridge: PoorBridgeFeatureProperties) => {
    updateActiveZenQuest({ signalVerified: true });
    const candidateMatch = BRIDGE_CANDIDATES.find((c) => c.bridgeId === bridge.bridgeId);
    if (candidateMatch) {
      handleSelectBridge(candidateMatch.bridgeId);
      return;
    }
    appendLedger(
      "Emberwatch",
      "Selection",
      `Inspected PA Poor marker ${bridge.bridgeId} (${bridge.name}, ${bridge.county}, ${bridge.adt.toLocaleString()} ADT, Off-System: ${bridge.offSystem ? "Yes" : "No"}).`,
      "pa-poor-bridges-sample.geojson"
    );
  };

  const handleToggleToolsmith = (
    key:
      | "isolateCs4Critical"
      | "highlightOffSystemPa"
      | "previewRehabGeometry"
      | "watershedThermalStress"
  ) => {
    const nextValue = !toolsmith[key];
    setToolsmith((prev) => ({ ...prev, [key]: nextValue }));
    if (nextValue) {
      updateActiveZenQuest({ deliveryUnblocked: true });
    }

    const shortName = activeBridge.name.split(" over ")[0];
    if (key === "isolateCs4Critical") {
      if (nextValue) setCameraPreset(getDefaultCameraPresetForBridge(activeBridge.bridgeId));
      appendLedger(
        "Real-Time Toolsmith",
        "Toolsmith",
        nextValue
          ? `Isolated CS4 Critical (>=20%) elements on ${shortName}.`
          : "Cleared CS4 Critical isolation filter; restored full bridge view."
      );
    } else if (key === "highlightOffSystemPa") {
      setCameraPreset(nextValue ? "pa-corridor" : getDefaultCameraPresetForBridge(activeBridge.bridgeId));
      appendLedger(
        "Real-Time Toolsmith",
        "Toolsmith",
        nextValue
          ? "Highlighted H.R. 8870 20% off-system eligible PA Poor bridges across 44 SNBI markers."
          : `Returned camera focus to ${shortName} (${activeBridge.bridgeId}).`
      );
    } else if (key === "previewRehabGeometry") {
      if (nextValue) setCameraPreset("rehab-closeup");
      appendLedger(
        "Real-Time Toolsmith",
        "Toolsmith",
        nextValue
          ? `Rendered MicroStation conceptual rehab geometry for ${activeBridge.structureArchetype}.`
          : "Hid conceptual MicroStation rehab overlay."
      );
    } else if (key === "watershedThermalStress") {
      if (nextValue) setCameraPreset("under-deck");
      appendLedger(
        "Regenerative Future #3",
        "Toolsmith",
        nextValue
          ? `Activated +2.9°C Watershed & Thermal Stress lens on ${shortName} (${activeBridge.kpis.utility.featureIntersected ?? "corridor"}).`
          : "Cleared +2.9°C Watershed & Thermal Stress lens."
      );
    }
  };

  const handleRunCustomToolsmith = (prompt: string) => {
    const querySpec = parseToolsmithPromptLocally(prompt, activeBridge, scenario);
    setToolsmith((prev) => ({
      ...prev,
      customQuery: querySpec,
      previewRehabGeometry: querySpec.showRehabOverlay ? true : prev.previewRehabGeometry,
      watershedThermalStress: querySpec.showWatershedThermalStress
        ? true
        : prev.watershedThermalStress,
    }));
    if (querySpec.elementIds && querySpec.elementIds.length > 0) {
      setSelectedElementId(querySpec.elementIds[0]);
    }
    updateActiveZenQuest({ signalVerified: true, deliveryUnblocked: true });
    appendLedger("Toolsmith #13", "Toolsmith", `${querySpec.summary} (Query: "${prompt}")`);
  };

  const handleClearCustomToolsmith = () => {
    setToolsmith((prev) => ({ ...prev, customQuery: null }));
    appendLedger("Toolsmith #13", "Toolsmith", "Cleared custom Toolsmith query filter.");
  };

  const handleSignOffPriority = () => {
    if (scenario !== "B") {
      setScenario("B");
    }
    updateActiveZenQuest({ signalVerified: true, prioritySignedOff: true });
    const pathway = activeBridge.policyContext.offSystemBridge
      ? "H.R. 8870 20% Off-System Set-Aside + STAG"
      : "H.R. 8870 FY2027–2031 NHS Formula + STAG";
    appendLedger(
      "Human Steward",
      "HumanSignoff",
      `Signed off ${pathway} priority on ${BRIDGE_SHORT_LABELS[activeBridge.bridgeId] ?? activeBridge.name} (Scenario B, Yr 5 Rating ${activeBridge.kpis.need.projectedYear5RatingIfRehabbed}).`
    );
    appendLedger(
      "Zen #11",
      "Zen",
      `Zen Flow Milestone Unlocked on ${activeBridge.name.split(" over ")[0]} (Flow Step 2/4 verified).`,
      "dragon-topology-v1.json"
    );
  };

  const handleRouteSpecAndFocus = (flow: FlowStagnationProfile) => {
    setSelectedElementId(flow.maskedDecayElementId);
    setSelectedDsmNodePair(flow.coupledDsmCell);
    setCameraPreset("under-deck");
    setShowDsmTethers(true);
    updateActiveZenQuest({ signalVerified: true });
    appendLedger(
      "Ignis-Flow #1",
      "Toolsmith",
      `Routed backward spec to NBE #${flow.maskedDecayElementId} & DSM cell (${flow.coupledDsmCell.col} -> ${flow.coupledDsmCell.row}): ${flow.backwardSpecRoute}`,
      "hero-bridge-snbi.json"
    );
  };

  const handleCommitScorecardPact = () => {
    setScorecardCommittedByBridge((prev) => ({ ...prev, [activeBridge.bridgeId]: true }));
    updateActiveZenQuest({ prioritySignedOff: true });
    appendLedger(
      "Incentive #8",
      "HumanSignoff",
      `Committed 3-party Shared Scorecard Pact for ${BRIDGE_SHORT_LABELS[activeBridge.bridgeId] ?? activeBridge.name} (${activeBridge.kpis.constructability.rehabDurationMonths}-mo rehab pain/gain-share).`,
      "dragon-topology-v1.json"
    );
  };

  const handleRunOrchestrateCheck = async () => {
    setOrchestrationLoading(true);
    try {
      const result = await orchestrateDragonBrief({
        bridge: activeBridge,
        dragonId: selectedAtlasId,
        scenario,
        prompt: toolsmith.customQuery?.queryText,
      });
      setOrchestrationResult(result);
      updateActiveZenQuest({ signalVerified: true });
      appendLedger(
        result.dragonName,
        "Orchestrator",
        `3-Gate & 4-Voice check (${result.mode}): ${result.narrativeCoherence}`,
        "dragonOrchestrate"
      );
    } finally {
      setOrchestrationLoading(false);
    }
  };

  const handleProbeItwinHealth = async () => {
    const health = await checkItwinHealth();
    setItwinHealth(health);
    appendLedger(
      "Shepherd #10",
      "Orchestrator",
      `Probed /api/itwin/health: ${health.message ?? (health.configured ? "Connected" : "Fallback mode active")}.`,
      "itwinProxy"
    );
  };

  const handleSubmitHelpRequest = (message: string) => {
    updateActiveZenQuest({ signalVerified: true });
    appendLedger(
      "Metta #4 (Practitioner)",
      "HelpRequest",
      `Open Help Request (No Blame): ${message}`,
      "human-field-signal"
    );
  };

  const handleSelectLedgerEntry = (entry: LedgerEntry) => {
    const bridgeMatch = BRIDGE_CANDIDATES.find((b) => entry.message.includes(b.bridgeId));
    if (bridgeMatch && bridgeMatch.bridgeId !== activeBridge.bridgeId) {
      handleSelectBridge(bridgeMatch.bridgeId);
    }
    const elMatch = entry.message.match(/#(\d{2,3})\b|\[(\d{2,3})\]/);
    const elId = elMatch?.[1] ?? elMatch?.[2];
    if (elId) {
      setSelectedElementId(elId);
    }
  };

  // Stage 1: Stage MCP Job awaiting Human Sovereignty review (AUTO_SAVE = False)
  const handleRunMcpRehabJob = () => {
    const jobId = `job-${activeBridge.bridgeId.slice(-5)}-${String(mcpJobs.length + 1).padStart(2, "0")}`;
    const targetElements =
      toolsmith.customQuery?.elementIds && toolsmith.customQuery.elementIds.length > 0
        ? toolsmith.customQuery.elementIds
        : selectedElementId
          ? [selectedElementId]
          : ["120"];

    const stagedJob: McpJob = {
      id: jobId,
      collection: "mcpJobs",
      bridgeId: activeBridge.bridgeId,
      command: `mstn_python :: mstn_ohl_street_rehab.py --bridge-id ${activeBridge.bridgeId} --elements ${targetElements.join(",")}`,
      dragon: "ironmaw",
      status: "awaiting_human_review",
      updatedAt: "Awaiting human review",
      humanReviewRequired: true,
      humanApproved: false,
      autoSaved: false,
      params: {
        cs4Min: toolsmith.customQuery?.minCs4Pct ?? 20,
        cs3Min: toolsmith.customQuery?.minCs3Pct ?? 40,
        targetElements,
        rehabLevel: "PROPOSED_REHAB_HR8870",
      },
      summary: `Staged DGN rehab elements [${targetElements.join(", ")}] on ${BRIDGE_SHORT_LABELS[activeBridge.bridgeId] ?? activeBridge.name} (AUTO_SAVE = False until human approval).`,
    };

    setMcpJobs((prev) => [stagedJob, ...prev]);
    appendLedger(
      "Ironmaw (MCP)",
      "MCP",
      `Staged mcpJobs/${jobId} for human review (AUTO_SAVE = False) targeting [${targetElements.join(", ")}].`,
      "local-mcp-bridge"
    );
  };

  // Stage 2: Human Steward approves & dispatches queued MCP job
  const handleApproveMcpJob = (jobId: string) => {
    const target = mcpJobs.find((j) => j.id === jobId);
    if (!target) return;

    const approvedStatus: McpJob["status"] =
      firebaseHandle.mode === "firebase" ? "queued" : "completed";
    const approvedJob: McpJob = {
      ...target,
      status: approvedStatus,
      humanApproved: true,
      approvedBy: "Human Steward",
      updatedAt: formatUtcNow(),
      summary:
        firebaseHandle.mode === "firebase"
          ? `Approved by Human Steward -> queued in Firestore bridges/${activeBridge.bridgeId}/mcpJobs.`
          : `Approved by Human Steward -> executed MicroStation DGN preview with DgnFile.DoSaveTo backup (AUTO_SAVE = False).`,
    };

    setMcpJobs((prev) => prev.map((j) => (j.id === jobId ? approvedJob : j)));
    setToolsmith((prev) => ({ ...prev, previewRehabGeometry: true }));
    updateActiveZenQuest({ deliveryUnblocked: true });

    if (firebaseHandle.mode === "firebase") {
      void firebaseHandle.enqueueMcpJob(activeBridge.bridgeId, approvedJob);
    }

    appendLedger(
      "Human Steward",
      "HumanSignoff",
      `Approved MCP job ${jobId} (${approvedStatus}) for ${activeBridge.bridgeId} with AUTO_SAVE = False.`,
      "local-mcp-bridge"
    );
  };

  // Stage 3: Human Steward signs off completed CAD outcome & closes Zen loop
  const handleSignOffCompletedJob = (jobId: string) => {
    setMcpJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              approvedBy: "Human Steward (Outcome Signed Off)",
              updatedAt: formatUtcNow(),
            }
          : j
      )
    );
    updateActiveZenQuest({ deliveryUnblocked: true, loopClosed: true });
    appendLedger(
      "Zen #11",
      "Zen",
      `Closed Flow 4/4 cycle: signed off completed MCP job ${jobId} in The Ledger.`,
      "local-mcp-bridge"
    );
  };

  return (
    <div className="atlas-root">
      {/* Top Masthead (role="banner") */}
      <header className="atlas-masthead">
        <div className="masthead-brand">
          <img src={LEDGER_STAR_URL} alt="The Dragon Atlas emblem" className="masthead-star" />
          <div className="masthead-title-wrap">
            <span className="masthead-kicker">
              THE DRAGON ATLAS — FLIGHT OF DRAGONS v1.1
            </span>
            <div className="masthead-subtitle">
              <div className="bridge-switcher" role="group" aria-label="Select PA Hero Bridge">
                {BRIDGE_CANDIDATES.map((b) => (
                  <button
                    key={b.bridgeId}
                    type="button"
                    className={`bridge-switch-btn ${
                      b.bridgeId === activeBridge.bridgeId ? "is-active" : ""
                    }`}
                    onClick={() => handleSelectBridge(b.bridgeId)}
                    aria-pressed={b.bridgeId === activeBridge.bridgeId}
                  >
                    {BRIDGE_SHORT_LABELS[b.bridgeId] ?? b.name.split(" over ")[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="masthead-controls">
          <div className="scenario-switcher" role="group" aria-label="Decision Scenario">
            <button
              type="button"
              className={`scenario-btn scenario-btn-a ${scenario === "A" ? "is-active" : ""}`}
              onClick={() => handleScenarioChange("A")}
              aria-pressed={scenario === "A"}
            >
              <Icon href={svgStatusError} />
              Scenario A: Defer (Yr 5: {activeBridge.kpis.need.projectedYear5RatingIfDeferred})
            </button>
            <button
              type="button"
              className={`scenario-btn scenario-btn-b ${scenario === "B" ? "is-active" : ""}`}
              onClick={() => handleScenarioChange("B")}
              aria-pressed={scenario === "B"}
            >
              <Icon href={svgStatusSuccess} />
              Scenario B: H.R. 8870 (Yr 5: {activeBridge.kpis.need.projectedYear5RatingIfRehabbed})
            </button>
          </div>

          <button
            type="button"
            className={
              completedZenCount === 4 || (scenario === "B" && activeZenQuest.prioritySignedOff)
                ? "zen-milestone-pill"
                : "concept-pill"
            }
            onClick={() => setInspectorSubTab("decision")}
            title="Zen #11 4-Step Flow Quest Progress"
          >
            <Icon href={svgStatusSuccess} />
            Flow {completedZenCount}/4
          </button>
        </div>
      </header>

      {/* Primary Navigation (role="navigation") */}
      <nav aria-label="Primary" className="atlas-nav">
        <Tabs
          value={activeTab}
          onChange={(_, val: ViewTab) => setActiveTab(val)}
          size="small"
          className="nav-tabs"
        >
          <Tab
            value="split"
            label="Split Command Stage"
            icon={<Icon href={svg3D} />}
            className="nav-tab"
          />
          <Tab
            value="atlas"
            label="Full Dragon Atlas Topology"
            icon={<Icon href={svgNetwork} />}
            className="nav-tab"
          />
          <Tab
            value="dsm"
            label="DSM Matrix, CCPM & MicroStation MCP"
            icon={<Icon href={svgMCPServer} />}
            className="nav-tab"
          />
        </Tabs>

        <div className="nav-meta">
          <span className="shepherd-badge">
            <span className="shepherd-dot" aria-hidden="true" />
            Shepherd #10 •{" "}
            {firebaseHandle.mode === "firebase" ? "Firestore Synced" : "Local Seeded Ledger"}
          </span>
          <span className="nav-meta-dot">•</span>
          <span>CesiumJS 1.148</span>
          <span className="nav-meta-dot">•</span>
          <span>44 PA SNBI Bridges</span>
        </div>
      </nav>

      {/* Main Stage + Right Inspector */}
      <div className="shell-body">
        <main
          aria-label="3D bridge and Dragon Atlas stage"
          className="shell-main"
          aria-busy={activeTab === "split" && cesiumLoading ? "true" : undefined}
        >
          {activeTab === "split" && (
            <div className="split-stage">
              <CesiumBridgeStage
                activeBridge={activeBridge}
                poorBridges={paPoorBridges}
                scenario={scenario}
                selectedElementId={selectedElementId}
                toolsmith={toolsmith}
                cameraPreset={cameraPreset}
                itwinTilesetUrl={itwinTilesetUrl}
                worldBuilderLens={activeWorldBuilderLens}
                onSelectElement={handleSelectElement}
                onChangeCameraPreset={setCameraPreset}
                onSelectRemoteBridge={handleSelectRemoteBridge}
                onLoadingChange={setCesiumLoading}
              />
              <DragonAtlasTopology
                topology={dragonTopology}
                selectedDragonId={selectedDragonId}
                selectedAtlasId={selectedAtlasId}
                selectedDsmLinkId={selectedDsmLinkId}
                showDsmTethers={showDsmTethers}
                compact
                ledgerCount={ledgerEntries.length}
                ledgerMode={firebaseHandle.mode}
                activeBridge={activeBridge}
                onSelectDragon={handleSelectDragon}
                onSelectDsmLink={handleSelectDsmLink}
                onSelectLedgerHub={handleSelectLedgerHub}
                onSelectHandoff={handleSelectHandoff}
                onToggleDsmTethers={setShowDsmTethers}
              />
            </div>
          )}

          {activeTab === "atlas" && (
            <DragonAtlasTopology
              topology={dragonTopology}
              selectedDragonId={selectedDragonId}
              selectedAtlasId={selectedAtlasId}
              selectedDsmLinkId={selectedDsmLinkId}
              showDsmTethers={showDsmTethers}
              ledgerCount={ledgerEntries.length}
              ledgerMode={firebaseHandle.mode}
              activeBridge={activeBridge}
              onSelectDragon={handleSelectDragon}
              onSelectDsmLink={handleSelectDsmLink}
              onSelectLedgerHub={handleSelectLedgerHub}
              onSelectHandoff={handleSelectHandoff}
              onToggleDsmTethers={setShowDsmTethers}
            />
          )}

          {activeTab === "dsm" && (
            <DsmMatrixAndMcpView
              topology={dragonTopology}
              activeBridge={activeBridge}
              scenario={scenario}
              mcpJobs={mcpJobs}
              selectedDsmNodePair={selectedDsmNodePair}
              customQuery={toolsmith.customQuery}
              onRunMcpRehabJob={handleRunMcpRehabJob}
              onApproveMcpJob={handleApproveMcpJob}
              onSignOffCompletedJob={handleSignOffCompletedJob}
              onSelectDsmCell={handleSelectDsmCell}
            />
          )}
        </main>

        <InspectorAside
          activeBridge={activeBridge}
          topology={dragonTopology}
          scenario={scenario}
          selectedAtlasId={selectedAtlasId}
          selectedElementId={selectedElementId}
          toolsmith={toolsmith}
          ledgerEntries={ledgerEntries}
          ledgerMode={firebaseHandle.mode}
          activeSubTab={inspectorSubTab}
          zenQuest={activeZenQuest}
          orchestrationResult={orchestrationResult}
          orchestrationLoading={orchestrationLoading}
          itwinHealth={itwinHealth}
          scorecardCommitted={Boolean(scorecardCommittedByBridge[activeBridge.bridgeId])}
          onChangeSubTab={setInspectorSubTab}
          onSelectElement={handleSelectElement}
          onToggleToolsmith={handleToggleToolsmith}
          onRunCustomToolsmith={handleRunCustomToolsmith}
          onClearCustomToolsmith={handleClearCustomToolsmith}
          onSignOffPriority={handleSignOffPriority}
          onRouteSpecAndFocus={handleRouteSpecAndFocus}
          onCommitScorecardPact={handleCommitScorecardPact}
          onRunOrchestrateCheck={handleRunOrchestrateCheck}
          onProbeItwinHealth={handleProbeItwinHealth}
          onSubmitHelpRequest={handleSubmitHelpRequest}
          onSelectLedgerEntry={handleSelectLedgerEntry}
        />
      </div>
    </div>
  );
}
