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
  INITIAL_LEDGER_ENTRIES,
  INITIAL_MCP_JOBS,
  LEDGER_STAR_URL,
  paPoorBridges,
} from "./data/mockData";
import { createFirebaseLedgerHandle } from "./services/firebaseLedger";
import type {
  BridgeCandidate,
  CameraPreset,
  DragonId,
  LedgerEntry,
  McpJob,
  PoorBridgeFeatureProperties,
  ScenarioMode,
  ToolsmithFilterState,
  ViewTab,
} from "./types";

function formatUtcNow(): string {
  const now = new Date();
  return `${now.toISOString().slice(11, 19)} UTC`;
}

function getDefaultElementForBridge(bridge: BridgeCandidate): string | null {
  const els = (bridge.elements ?? bridge.snbi.elements ?? []).filter(
    (e) => e.parentElementId === null
  );
  const worst = [...els].sort((a, b) => b.cs4_pct - a.cs4_pct)[0];
  return worst?.elementId ?? null;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>("split");
  const [activeBridgeId, setActiveBridgeId] = useState<string>(BRIDGE_CANDIDATES[0].bridgeId);
  const [scenario, setScenario] = useState<ScenarioMode>("A");
  const [selectedDragonId, setSelectedDragonId] = useState<DragonId>("aetherwing");
  const [selectedElementId, setSelectedElementId] = useState<string | null>("120");
  const [showDsmTethers, setShowDsmTethers] = useState<boolean>(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("ohl-truss");
  const [cesiumLoading, setCesiumLoading] = useState<boolean>(true);
  const [toolsmith, setToolsmith] = useState<ToolsmithFilterState>({
    isolateCs4Critical: false,
    highlightOffSystemPa: false,
    previewRehabGeometry: false,
  });
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>(INITIAL_LEDGER_ENTRIES);
  const [mcpJobs, setMcpJobs] = useState<McpJob[]>(INITIAL_MCP_JOBS);

  const firebaseHandle = useMemo(() => createFirebaseLedgerHandle(), []);

  const activeBridge = useMemo(
    () =>
      BRIDGE_CANDIDATES.find((b) => b.bridgeId === activeBridgeId) ?? BRIDGE_CANDIDATES[0],
    [activeBridgeId]
  );

  // Subscribe to Firestore bridges/{bridgeId}/{ledger,mcpJobs} if env vars exist
  useEffect(() => {
    const unsubLedger = firebaseHandle.subscribeLedger(activeBridge.bridgeId, setLedgerEntries);
    const unsubJobs = firebaseHandle.subscribeMcpJobs(activeBridge.bridgeId, setMcpJobs);
    return () => {
      unsubLedger();
      unsubJobs();
    };
  }, [activeBridge.bridgeId, firebaseHandle]);

  const appendLedger = useCallback(
    (actor: string, category: LedgerEntry["category"], message: string) => {
      const entry: LedgerEntry = {
        id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: formatUtcNow(),
        actor,
        category,
        message,
      };
      setLedgerEntries((prev) => [entry, ...prev]);
      void firebaseHandle.appendLedgerEntry(activeBridge.bridgeId, entry);
    },
    [activeBridge.bridgeId, firebaseHandle]
  );

  const handleSelectBridge = (bridgeId: string) => {
    const target = BRIDGE_CANDIDATES.find((b) => b.bridgeId === bridgeId);
    if (!target || target.bridgeId === activeBridge.bridgeId) return;
    setActiveBridgeId(target.bridgeId);
    setSelectedElementId(getDefaultElementForBridge(target));
    setCameraPreset("ohl-truss");
    appendLedger(
      "Shepherd #10",
      "Selection",
      `Flew CesiumJS to ${target.name} (${target.bridgeId}, ${target.structureArchetype}, ${target.kpis.utility.averageDailyTraffic.toLocaleString()} ADT).`
    );
    if (activeTab !== "split") {
      setActiveTab("split");
    }
  };

  const handleScenarioChange = (next: ScenarioMode) => {
    if (next === scenario) return;
    setScenario(next);
    if (next === "B") {
      appendLedger(
        "Zen #11",
        "Zen",
        `Zen Flow Milestone: H.R. 8870 Scenario B active on ${activeBridge.name.split(" over ")[0]} (CCPM Buffer 34% Green, Yr 5 Rating ${activeBridge.kpis.need.projectedYear5RatingIfRehabbed}).`
      );
    } else {
      appendLedger(
        "Aetherwing",
        "Scenario",
        `Switched to Scenario A on ${activeBridge.name.split(" over ")[0]}: Defer Maintenance (Yr 5 Rating ${activeBridge.kpis.need.projectedYear5RatingIfDeferred}).`
      );
    }
  };

  const handleSelectDragon = (dragonId: DragonId) => {
    setSelectedDragonId(dragonId);
    const dragon = dragonTopology.dragons.find((d) => d.id === dragonId);
    if (dragon) {
      appendLedger(
        dragon.name,
        "Selection",
        `Focused ${dragon.name} (${dragon.role}) — ${dragon.diagnosticQuestion.slice(0, 68)}…`
      );
    }
  };

  const handleSelectElement = (elementId: string | null) => {
    setSelectedElementId(elementId);
    if (elementId) {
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
    const candidateMatch = BRIDGE_CANDIDATES.find((c) => c.bridgeId === bridge.bridgeId);
    if (candidateMatch) {
      handleSelectBridge(candidateMatch.bridgeId);
      return;
    }
    appendLedger(
      "Emberwatch",
      "Selection",
      `Inspected PA Poor marker ${bridge.bridgeId} (${bridge.name}, ${bridge.county}, ${bridge.adt.toLocaleString()} ADT, Off-System: ${bridge.offSystem ? "Yes" : "No"}).`
    );
  };

  const handleToggleToolsmith = (key: keyof ToolsmithFilterState) => {
    const nextValue = !toolsmith[key];
    setToolsmith((prev) => ({ ...prev, [key]: nextValue }));

    if (key === "isolateCs4Critical") {
      if (nextValue) setCameraPreset("ohl-truss");
      appendLedger(
        "Real-Time Toolsmith",
        "Toolsmith",
        nextValue
          ? `Isolated CS4 Critical (>=20%) elements on ${activeBridge.name.split(" over ")[0]}.`
          : "Cleared CS4 Critical isolation filter; restored full bridge view."
      );
    } else if (key === "highlightOffSystemPa") {
      setCameraPreset(nextValue ? "pa-corridor" : "ohl-truss");
      appendLedger(
        "Real-Time Toolsmith",
        "Toolsmith",
        nextValue
          ? "Highlighted H.R. 8870 20% off-system eligible PA Poor bridges across 44 SNBI markers."
          : `Returned camera focus to ${activeBridge.name.split(" over ")[0]} (${activeBridge.bridgeId}).`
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
    }

    if (activeTab !== "split") {
      setActiveTab("split");
    }
  };

  const handleRunMcpRehabJob = () => {
    const jobId = `job-0${mcpJobs.length + 1}`;
    const newJob: McpJob = {
      id: jobId,
      collection: "mcpJobs",
      bridgeId: activeBridge.bridgeId,
      command: `mstn_python :: apply_hr8870_rehab_preview(${activeBridge.bridgeId})`,
      dragon: "ironmaw",
      status: "completed",
      updatedAt: formatUtcNow(),
      summary: `Executed sandboxed MicroStation Python for ${activeBridge.name.split(" over ")[0]}; synced rehab geometry.`,
    };
    setMcpJobs((prev) => [
      newJob,
      ...prev.map((j) =>
        j.id === "job-03"
          ? { ...j, status: "completed" as const, updatedAt: formatUtcNow() }
          : j
      ),
    ]);
    setToolsmith((prev) => ({ ...prev, previewRehabGeometry: true }));
    appendLedger(
      "Ironmaw (MCP)",
      "MCP",
      `Completed Firestore mcpJobs/${jobId} via copilot mcpstart for ${activeBridge.bridgeId}.`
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
              THE DRAGON ATLAS — FLIGHT OF DRAGONS v1.0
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
          {scenario === "B" ? (
            <span className="zen-milestone-pill">
              <Icon href={svgStatusSuccess} /> Zen Flow Restored
            </span>
          ) : (
            <span className="concept-pill">13-Dragon Flight</span>
          )}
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
                onSelectElement={handleSelectElement}
                onChangeCameraPreset={setCameraPreset}
                onSelectRemoteBridge={handleSelectRemoteBridge}
                onLoadingChange={setCesiumLoading}
              />
              <DragonAtlasTopology
                topology={dragonTopology}
                selectedDragonId={selectedDragonId}
                showDsmTethers={showDsmTethers}
                compact
                ledgerCount={ledgerEntries.length}
                ledgerMode={firebaseHandle.mode}
                onSelectDragon={handleSelectDragon}
                onToggleDsmTethers={setShowDsmTethers}
              />
            </div>
          )}

          {activeTab === "atlas" && (
            <DragonAtlasTopology
              topology={dragonTopology}
              selectedDragonId={selectedDragonId}
              showDsmTethers={showDsmTethers}
              ledgerCount={ledgerEntries.length}
              ledgerMode={firebaseHandle.mode}
              onSelectDragon={handleSelectDragon}
              onToggleDsmTethers={setShowDsmTethers}
            />
          )}

          {activeTab === "dsm" && (
            <DsmMatrixAndMcpView
              topology={dragonTopology}
              activeBridge={activeBridge}
              scenario={scenario}
              mcpJobs={mcpJobs}
              onRunMcpRehabJob={handleRunMcpRehabJob}
            />
          )}
        </main>

        <InspectorAside
          activeBridge={activeBridge}
          topology={dragonTopology}
          scenario={scenario}
          selectedDragonId={selectedDragonId}
          selectedElementId={selectedElementId}
          toolsmith={toolsmith}
          ledgerEntries={ledgerEntries}
          ledgerMode={firebaseHandle.mode}
          onSelectElement={handleSelectElement}
          onToggleToolsmith={handleToggleToolsmith}
        />
      </div>
    </div>
  );
}
