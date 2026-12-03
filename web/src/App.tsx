import { useCallback, useEffect, useMemo, useState } from "react";
import { Tab, Tabs } from "@mui/material";
import { Icon } from "@stratakit/mui";
import { svg3D } from "@stratakit/icons/3d";
import { svgNetwork } from "@stratakit/icons/network";
import { svgMCPServer } from "@stratakit/icons/mcp-server";
import { svgStatusError } from "@stratakit/icons/status-error";
import { svgStatusSuccess } from "@stratakit/icons/status-success";
import { svgDocumentation } from "@stratakit/icons/documentation";
import { svgDetails } from "@stratakit/icons/details";
import { CesiumBridgeStage } from "./components/CesiumBridgeStage";
import { DragonAtlasTopology } from "./components/DragonAtlasTopology";
import { DsmMatrixAndMcpView } from "./components/DsmMatrixAndMcpView";
import { HackathonOverviewPage } from "./components/HackathonOverviewPage";
import { InspectorAside } from "./components/InspectorAside";
import { useDeviceLayout } from "./hooks/useDeviceLayout";
import { getBridgeManifestation } from "./data/v12DragonFlightData";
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
  AppRoute,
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
  MobileStageSheet,
  PoorBridgeFeatureProperties,
  ScenarioMode,
  SimulatorDeepLink,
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

const VALID_ATLAS_IDS = new Set<AtlasSelectionId>([
  "emberwatch",
  "aetherwing",
  "ironmaw",
  "verdantcoil",
  "the-ledger",
]);

const VALID_VIEW_TABS = new Set<ViewTab>(["split", "atlas", "dsm"]);

function readRouteFromLocation(): AppRoute {
  if (typeof window === "undefined") return "simulator";
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  return path === "/hackathon-overview" ? "hackathon-overview" : "simulator";
}

function readDeepLinkFromLocation(): SimulatorDeepLink {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const bridgeParam = params.get("bridge") ?? undefined;
  const dragonParam = params.get("dragon") ?? undefined;
  const tabParam = params.get("tab") ?? undefined;
  const scenarioParam = params.get("scenario") ?? undefined;

  return {
    bridgeId:
      bridgeParam && BRIDGE_CANDIDATES.some((b) => b.bridgeId === bridgeParam)
        ? bridgeParam
        : undefined,
    dragonId:
      dragonParam && VALID_ATLAS_IDS.has(dragonParam as AtlasSelectionId)
        ? (dragonParam as AtlasSelectionId)
        : undefined,
    tab:
      tabParam && VALID_VIEW_TABS.has(tabParam as ViewTab)
        ? (tabParam as ViewTab)
        : undefined,
    scenario:
      scenarioParam === "A" || scenarioParam === "B" ? scenarioParam : undefined,
  };
}

function formatManifestedActor(bridgeId: string, seatId: AtlasSelectionId): string {
  const m = getBridgeManifestation(bridgeId, seatId);
  if (seatId === "the-ledger") {
    return `${m.manifestedName} #${m.rosterNumber} (Hub)`;
  }
  const seatNumMap: Record<DragonId, string> = {
    emberwatch: "01",
    aetherwing: "02",
    ironmaw: "03",
    verdantcoil: "04",
  };
  return `${m.manifestedName} #${m.rosterNumber} (Seat ${seatNumMap[seatId]})`;
}

export default function App() {
  const device = useDeviceLayout();
  const initialLink = useMemo(() => readDeepLinkFromLocation(), []);
  const initialBridge = useMemo(
    () =>
      BRIDGE_CANDIDATES.find((b) => b.bridgeId === initialLink.bridgeId) ??
      BRIDGE_CANDIDATES[0],
    [initialLink.bridgeId]
  );

  const [route, setRoute] = useState<AppRoute>(() => readRouteFromLocation());
  const [mobileSheet, setMobileSheet] = useState<MobileStageSheet>(() =>
    initialLink.tab === "atlas"
      ? "flight"
      : initialLink.tab === "dsm"
        ? "dsm"
        : initialLink.dragonId
          ? "inspector"
          : "stage"
  );
  const [activeTab, setActiveTab] = useState<ViewTab>(() => initialLink.tab ?? "split");
  const [activeBridgeId, setActiveBridgeId] = useState<string>(initialBridge.bridgeId);
  const [scenario, setScenario] = useState<ScenarioMode>(() => initialLink.scenario ?? "A");
  const [selectedAtlasId, setSelectedAtlasId] = useState<AtlasSelectionId>(
    () => initialLink.dragonId ?? "aetherwing"
  );
  const [selectedElementId, setSelectedElementId] = useState<string | null>(() =>
    getDefaultElementForBridge(initialBridge)
  );
  const [selectedDsmLinkId, setSelectedDsmLinkId] = useState<string | null>(null);
  const [selectedDsmNodePair, setSelectedDsmNodePair] = useState<{
    row: DsmNodeId;
    col: DsmNodeId;
  } | null>(null);
  const [showDsmTethers, setShowDsmTethers] = useState<boolean>(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>(() =>
    getDefaultCameraPresetForBridge(initialBridge.bridgeId)
  );
  const [cesiumLoading, setCesiumLoading] = useState<boolean>(true);
  const [inspectorSubTab, setInspectorSubTab] = useState<InspectorSubTab>(() =>
    initialLink.dragonId ? "dragon" : "decision"
  );
  const [summoningKey, setSummoningKey] = useState<number>(1);
  const [isSummoning, setIsSummoning] = useState<boolean>(false);
  const [zenPulse, setZenPulse] = useState<boolean>(false);

  const [toolsmith, setToolsmith] = useState<ToolsmithFilterState>({
    isolateCs4Critical: false,
    highlightOffSystemPa: false,
    previewRehabGeometry: false,
    watershedThermalStress: false,
    customQuery: null,
  });

  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>(() =>
    getInitialLedgerForBridge(initialBridge.bridgeId)
  );
  const [mcpJobs, setMcpJobs] = useState<McpJob[]>(() =>
    getInitialMcpJobsForBridge(initialBridge.bridgeId)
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

  const mcpActive = useMemo(
    () =>
      toolsmith.previewRehabGeometry ||
      mcpJobs.some(
        (j) =>
          j.status === "awaiting_human_review" ||
          j.status === "queued" ||
          j.status === "running"
      ),
    [mcpJobs, toolsmith.previewRehabGeometry]
  );

  const zenCelebration =
    zenPulse ||
    completedZenCount === 4 ||
    (scenario === "B" && activeZenQuest.prioritySignedOff);

  useEffect(() => {
    setIsSummoning(true);
    const timer = window.setTimeout(() => setIsSummoning(false), 1800);
    return () => window.clearTimeout(timer);
  }, [summoningKey]);

  useEffect(() => {
    if (!zenPulse) return;
    const timer = window.setTimeout(() => setZenPulse(false), 2400);
    return () => window.clearTimeout(timer);
  }, [zenPulse]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const isOverview = route === "hackathon-overview";
    document.documentElement.classList.toggle("is-overview-route", isOverview);
    return () => {
      document.documentElement.classList.remove("is-overview-route");
    };
  }, [route]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      const nextRoute = readRouteFromLocation();
      setRoute(nextRoute);
      if (nextRoute === "simulator") {
        const link = readDeepLinkFromLocation();
        if (link.bridgeId && link.bridgeId !== activeBridge.bridgeId) {
          const target = BRIDGE_CANDIDATES.find((b) => b.bridgeId === link.bridgeId);
          if (target) {
            setActiveBridgeId(target.bridgeId);
            setSelectedElementId(getDefaultElementForBridge(target));
            setCameraPreset(getDefaultCameraPresetForBridge(target.bridgeId));
            setOrchestrationResult(null);
            setSelectedDsmNodePair(null);
            setSummoningKey((k) => k + 1);
          }
        }
        if (link.dragonId) {
          setSelectedAtlasId(link.dragonId);
          setInspectorSubTab("dragon");
        }
        if (link.tab) {
          setActiveTab(link.tab);
        }
        if (link.scenario) {
          setScenario(link.scenario);
        }
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [activeBridge.bridgeId]);

  const navigateToOverview = useCallback(() => {
    if (typeof window !== "undefined") {
      window.history.pushState(
        { route: "hackathon-overview" },
        "",
        "/hackathon-overview"
      );
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    setRoute("hackathon-overview");
  }, []);

  const handleLaunchSimulatorFromOverview = useCallback(
    (target?: SimulatorDeepLink) => {
      let nextBridgeId = activeBridge.bridgeId;
      if (target?.bridgeId) {
        const found = BRIDGE_CANDIDATES.find((b) => b.bridgeId === target.bridgeId);
        if (found) {
          nextBridgeId = found.bridgeId;
          if (found.bridgeId !== activeBridge.bridgeId) {
            setActiveBridgeId(found.bridgeId);
            setSelectedElementId(getDefaultElementForBridge(found));
            setCameraPreset(getDefaultCameraPresetForBridge(found.bridgeId));
            setOrchestrationResult(null);
            setSelectedDsmNodePair(null);
            setSummoningKey((k) => k + 1);
          }
        }
      }
      if (target?.dragonId) {
        setSelectedAtlasId(target.dragonId);
        setInspectorSubTab("dragon");
      }
      if (target?.tab) {
        setActiveTab(target.tab);
      }
      if (target?.scenario) {
        setScenario(target.scenario);
      }
      if (device.isMobile) {
        if (target?.tab === "atlas") {
          setMobileSheet("flight");
        } else if (target?.tab === "dsm") {
          setMobileSheet("dsm");
        } else if (target?.dragonId) {
          setMobileSheet("inspector");
        } else {
          setMobileSheet("stage");
        }
      }
      if (typeof window !== "undefined") {
        const params = new URLSearchParams();
        if (target?.bridgeId) params.set("bridge", nextBridgeId);
        if (target?.dragonId) params.set("dragon", target.dragonId);
        if (target?.tab) params.set("tab", target.tab);
        if (target?.scenario) params.set("scenario", target.scenario);
        const qs = params.toString();
        const nextUrl = qs ? `/?${qs}` : "/";
        window.history.pushState({ route: "simulator" }, "", nextUrl);
        window.scrollTo({ top: 0, behavior: "auto" });
      }
      setRoute("simulator");
    },
    [activeBridge.bridgeId, device.isMobile]
  );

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
    setSummoningKey((k) => k + 1);
    appendLedger(
      formatManifestedActor(target.bridgeId, "the-ledger"),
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
    const actor = formatManifestedActor(activeBridge.bridgeId, "aetherwing");
    if (next === "B") {
      appendLedger(
        actor,
        "Scenario",
        `Previewing Scenario B on ${shortName}: CCPM Buffer ${ccpm.scenarioB.bufferConsumedPct}% (${ccpm.scenarioB.zone}), Yr 5 Rating ${activeBridge.kpis.need.projectedYear5RatingIfRehabbed}. Sign off H.R. 8870 priority to lock.`
      );
    } else {
      updateActiveZenQuest({ prioritySignedOff: false });
      appendLedger(
        actor,
        "Scenario",
        `Switched to Scenario A on ${shortName}: Defer Maintenance (CCPM ${ccpm.scenarioA.bufferConsumedPct}% ${ccpm.scenarioA.zone}, Yr 5 Rating ${activeBridge.kpis.need.projectedYear5RatingIfDeferred}).`
      );
    }
  };

  const handleSelectDragon = (dragonId: DragonId) => {
    setSelectedAtlasId(dragonId);
    setInspectorSubTab("dragon");
    const dragon = dragonTopology.dragons.find((d) => d.id === dragonId);
    const manifestation = getBridgeManifestation(activeBridge.bridgeId, dragonId);
    if (dragon) {
      appendLedger(
        formatManifestedActor(activeBridge.bridgeId, dragonId),
        "Selection",
        `Focused ${manifestation.manifestedName} #${manifestation.rosterNumber} (${dragon.role}) — ${manifestation.diagnosticQuestion}`,
        "dragon-topology-v1.json"
      );
    }
  };

  const handleSelectLedgerHub = () => {
    setSelectedAtlasId("the-ledger");
    setInspectorSubTab("dragon");
    void checkItwinHealth().then(setItwinHealth);
    appendLedger(
      formatManifestedActor(activeBridge.bridgeId, "the-ledger"),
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
      formatManifestedActor(activeBridge.bridgeId, "emberwatch"),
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
    const forgeActor = formatManifestedActor(activeBridge.bridgeId, "ironmaw");
    const fireActor = formatManifestedActor(activeBridge.bridgeId, "emberwatch");
    if (key === "isolateCs4Critical") {
      if (nextValue) setCameraPreset(getDefaultCameraPresetForBridge(activeBridge.bridgeId));
      appendLedger(
        forgeActor,
        "Toolsmith",
        nextValue
          ? `Isolated CS4 Critical (>=20%) elements on ${shortName}.`
          : "Cleared CS4 Critical isolation filter; restored full bridge view."
      );
    } else if (key === "highlightOffSystemPa") {
      setCameraPreset(nextValue ? "pa-corridor" : getDefaultCameraPresetForBridge(activeBridge.bridgeId));
      appendLedger(
        forgeActor,
        "Toolsmith",
        nextValue
          ? "Highlighted H.R. 8870 20% off-system eligible PA Poor bridges across 44 SNBI markers."
          : `Returned camera focus to ${shortName} (${activeBridge.bridgeId}).`
      );
    } else if (key === "previewRehabGeometry") {
      if (nextValue) setCameraPreset("rehab-closeup");
      appendLedger(
        forgeActor,
        "Toolsmith",
        nextValue
          ? `Rendered MicroStation conceptual rehab geometry for ${activeBridge.structureArchetype}.`
          : "Hid conceptual MicroStation rehab overlay."
      );
    } else if (key === "watershedThermalStress") {
      if (nextValue) setCameraPreset("under-deck");
      appendLedger(
        fireActor,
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
    appendLedger(
      formatManifestedActor(activeBridge.bridgeId, "ironmaw"),
      "Toolsmith",
      `${querySpec.summary} (Query: "${prompt}")`
    );
  };

  const handleClearCustomToolsmith = () => {
    setToolsmith((prev) => ({ ...prev, customQuery: null }));
    appendLedger(
      formatManifestedActor(activeBridge.bridgeId, "ironmaw"),
      "Toolsmith",
      "Cleared custom Toolsmith query filter."
    );
  };

  const handleSignOffPriority = () => {
    if (scenario !== "B") {
      setScenario("B");
    }
    updateActiveZenQuest({ signalVerified: true, prioritySignedOff: true });
    setZenPulse(true);
    const pathway = activeBridge.policyContext.offSystemBridge
      ? "H.R. 8870 20% Off-System Set-Aside + STAG"
      : "H.R. 8870 FY2027–2031 NHS Formula + STAG";
    appendLedger(
      "Human Steward",
      "HumanSignoff",
      `Signed off ${pathway} priority on ${BRIDGE_SHORT_LABELS[activeBridge.bridgeId] ?? activeBridge.name} (Scenario B, Yr 5 Rating ${activeBridge.kpis.need.projectedYear5RatingIfRehabbed}).`
    );
    appendLedger(
      formatManifestedActor(activeBridge.bridgeId, "verdantcoil"),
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
      formatManifestedActor(activeBridge.bridgeId, "emberwatch"),
      "Toolsmith",
      `Routed backward spec to NBE #${flow.maskedDecayElementId} & DSM cell (${flow.coupledDsmCell.col} -> ${flow.coupledDsmCell.row}): ${flow.backwardSpecRoute}`,
      "hero-bridge-snbi.json"
    );
  };

  const handleCommitScorecardPact = () => {
    setScorecardCommittedByBridge((prev) => ({ ...prev, [activeBridge.bridgeId]: true }));
    updateActiveZenQuest({ prioritySignedOff: true });
    setZenPulse(true);
    appendLedger(
      formatManifestedActor(activeBridge.bridgeId, "aetherwing"),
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
        formatManifestedActor(activeBridge.bridgeId, selectedAtlasId),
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
      formatManifestedActor(activeBridge.bridgeId, "the-ledger"),
      "Orchestrator",
      `Probed /api/itwin/health: ${health.message ?? (health.configured ? "Connected" : "Fallback mode active")}.`,
      "itwinProxy"
    );
  };

  const handleSubmitHelpRequest = (message: string) => {
    updateActiveZenQuest({ signalVerified: true });
    appendLedger(
      `${formatManifestedActor(activeBridge.bridgeId, "emberwatch")} • Practitioner`,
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
      formatManifestedActor(activeBridge.bridgeId, "ironmaw"),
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
    setZenPulse(true);
    appendLedger(
      formatManifestedActor(activeBridge.bridgeId, "verdantcoil"),
      "Zen",
      `Closed Flow 4/4 cycle: signed off completed MCP job ${jobId} in The Ledger.`,
      "local-mcp-bridge"
    );
  };

  if (route === "hackathon-overview") {
    return (
      <div className="atlas-root is-overview-route">
        <HackathonOverviewPage
          activeBridgeId={activeBridge.bridgeId}
          scenario={scenario}
          ledgerMode={firebaseHandle.mode}
          onLaunchSimulator={handleLaunchSimulatorFromOverview}
        />
      </div>
    );
  }

  if (device.isMobile) {
    return (
      <div className="atlas-root is-mobile-shell">
        <header className="mobile-masthead" aria-label="Mobile Dragon Atlas Header">
          <div className="mobile-masthead-top">
            <div className="mobile-brand-cluster">
              <img src={LEDGER_STAR_URL} alt="The Dragon Atlas emblem" className="masthead-star" />
              <div className="mobile-brand-text">
                <span className="masthead-kicker">DRAGON ATLAS v1.2</span>
                <span className="mobile-bridge-name">
                  {BRIDGE_SHORT_LABELS[activeBridge.bridgeId] ??
                    activeBridge.name.split(" over ")[0]}
                </span>
              </div>
            </div>

            <div className="mobile-top-actions">
              <div className="mobile-scenario-toggle" role="group" aria-label="Decision Scenario">
                <button
                  type="button"
                  className={`mobile-scenario-btn scenario-btn-a ${
                    scenario === "A" ? "is-active" : ""
                  }`}
                  onClick={() => handleScenarioChange("A")}
                  aria-pressed={scenario === "A"}
                  aria-label={`Scenario A Defer Year 5 Rating ${activeBridge.kpis.need.projectedYear5RatingIfDeferred}`}
                >
                  A • {activeBridge.kpis.need.projectedYear5RatingIfDeferred}
                </button>
                <button
                  type="button"
                  className={`mobile-scenario-btn scenario-btn-b ${
                    scenario === "B" ? "is-active" : ""
                  }`}
                  onClick={() => handleScenarioChange("B")}
                  aria-pressed={scenario === "B"}
                  aria-label={`Scenario B H.R. 8870 Year 5 Rating ${activeBridge.kpis.need.projectedYear5RatingIfRehabbed}`}
                >
                  B • {activeBridge.kpis.need.projectedYear5RatingIfRehabbed}
                </button>
              </div>

              <button
                type="button"
                className="mobile-overview-pill"
                onClick={navigateToOverview}
                aria-label="Open Hackathon Overview"
              >
                <Icon href={svgDocumentation} />
                <span>Overview</span>
              </button>
            </div>
          </div>

          <div
            className="mobile-bridge-strip"
            role="group"
            aria-label="Swipeable 4-Bridge Selector"
          >
            {BRIDGE_CANDIDATES.map((b) => {
              const isActive = b.bridgeId === activeBridge.bridgeId;
              return (
                <button
                  key={b.bridgeId}
                  type="button"
                  className={`mobile-bridge-chip ${isActive ? "is-active" : ""}`}
                  onClick={() => handleSelectBridge(b.bridgeId)}
                  aria-pressed={isActive}
                >
                  <span className="mobile-bridge-chip-title">
                    {BRIDGE_SHORT_LABELS[b.bridgeId] ?? b.name.split(" over ")[0]}
                  </span>
                  <span className="mobile-bridge-chip-meta">
                    BC13: {b.snbi.BC13_lowestConditionRating} •{" "}
                    {b.kpis.utility.averageDailyTraffic.toLocaleString()} ADT
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        <main
          aria-label="Mobile Dragon Atlas workspace"
          className="mobile-shell-main"
          aria-busy={mobileSheet === "stage" && cesiumLoading ? "true" : undefined}
        >
          {mobileSheet === "stage" && (
            <CesiumBridgeStage
              activeBridge={activeBridge}
              poorBridges={paPoorBridges}
              scenario={scenario}
              selectedElementId={selectedElementId}
              toolsmith={toolsmith}
              cameraPreset={cameraPreset}
              itwinTilesetUrl={itwinTilesetUrl}
              worldBuilderLens={activeWorldBuilderLens}
              isMobile
              onOpenInspector={() => setMobileSheet("inspector")}
              onSelectElement={handleSelectElement}
              onChangeCameraPreset={setCameraPreset}
              onSelectRemoteBridge={handleSelectRemoteBridge}
              onLoadingChange={setCesiumLoading}
            />
          )}

          {mobileSheet === "flight" && (
            <DragonAtlasTopology
              topology={dragonTopology}
              selectedDragonId={selectedDragonId}
              selectedAtlasId={selectedAtlasId}
              selectedDsmLinkId={selectedDsmLinkId}
              showDsmTethers={showDsmTethers}
              ledgerCount={ledgerEntries.length}
              ledgerMode={firebaseHandle.mode}
              activeBridge={activeBridge}
              scenario={scenario}
              summoningKey={summoningKey}
              mcpActive={mcpActive}
              zenCelebration={zenCelebration}
              isMobile
              onSelectDragon={(dId) => {
                handleSelectDragon(dId);
                setMobileSheet("inspector");
              }}
              onSelectDsmLink={handleSelectDsmLink}
              onSelectLedgerHub={() => {
                handleSelectLedgerHub();
                setMobileSheet("inspector");
              }}
              onSelectHandoff={handleSelectHandoff}
              onToggleDsmTethers={setShowDsmTethers}
            />
          )}

          {mobileSheet === "inspector" && (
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
              isSummoning={isSummoning}
              mcpActive={mcpActive}
              zenCelebration={zenCelebration}
              isMobile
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
          )}

          {mobileSheet === "dsm" && (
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

        <nav aria-label="Mobile Primary" className="mobile-bottom-nav">
          <button
            type="button"
            className={`mobile-nav-btn ${mobileSheet === "stage" ? "is-active" : ""}`}
            onClick={() => setMobileSheet("stage")}
            aria-current={mobileSheet === "stage" ? "page" : undefined}
          >
            <Icon href={svg3D} />
            <span>Stage</span>
          </button>
          <button
            type="button"
            className={`mobile-nav-btn ${mobileSheet === "flight" ? "is-active" : ""}`}
            onClick={() => setMobileSheet("flight")}
            aria-current={mobileSheet === "flight" ? "page" : undefined}
          >
            <Icon href={svgNetwork} />
            <span>Flight</span>
          </button>
          <button
            type="button"
            className={`mobile-nav-btn ${mobileSheet === "inspector" ? "is-active" : ""}`}
            onClick={() => setMobileSheet("inspector")}
            aria-current={mobileSheet === "inspector" ? "page" : undefined}
          >
            <Icon href={svgDetails} />
            <span>Inspector</span>
          </button>
          <button
            type="button"
            className={`mobile-nav-btn ${mobileSheet === "dsm" ? "is-active" : ""}`}
            onClick={() => setMobileSheet("dsm")}
            aria-current={mobileSheet === "dsm" ? "page" : undefined}
          >
            <Icon href={svgMCPServer} />
            <span>DSM</span>
          </button>
          <button
            type="button"
            className="mobile-nav-btn"
            onClick={navigateToOverview}
          >
            <Icon href={svgDocumentation} />
            <span>Overview</span>
          </button>
        </nav>
      </div>
    );
  }

  return (
    <div className="atlas-root">
      {/* Top Masthead (role="banner") */}
      <header className="atlas-masthead">
        <div className="masthead-brand">
          <img src={LEDGER_STAR_URL} alt="The Dragon Atlas emblem" className="masthead-star" />
          <div className="masthead-title-wrap">
            <span className="masthead-kicker">
              THE DRAGON ATLAS — FLIGHT OF DRAGONS v1.2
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

          <button
            type="button"
            className="overview-nav-btn"
            onClick={navigateToOverview}
            title="Open Hackathon Committee & Architecture Overview (/hackathon-overview)"
          >
            <Icon href={svgDocumentation} />
            <span>Hackathon Overview</span>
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
                scenario={scenario}
                summoningKey={summoningKey}
                mcpActive={mcpActive}
                zenCelebration={zenCelebration}
                isMobile={false}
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
              scenario={scenario}
              summoningKey={summoningKey}
              mcpActive={mcpActive}
              zenCelebration={zenCelebration}
              isMobile={false}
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
          isSummoning={isSummoning}
          mcpActive={mcpActive}
          zenCelebration={zenCelebration}
          isMobile={false}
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
