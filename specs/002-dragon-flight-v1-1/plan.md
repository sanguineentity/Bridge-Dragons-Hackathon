# Implementation Plan: Flight of Dragons — Version 1.1

**Branch**: `002-dragon-flight-v1-1` | **Date**: 2026-12-03 | **Spec**: [`spec.md`](spec.md)  
**Input**: [`specs/002-dragon-flight-v1-1/spec.md`](spec.md), [`PRD.md`](../../PRD.md) (`Ready`, Version 1.1), and [`intake/reviews/2026-12-03-dragon-flight-v1-1-review.md`](../../intake/reviews/2026-12-03-dragon-flight-v1-1-review.md)

## Summary

Upgrade **Flight of Dragons (`1.1.0`)** across `intake/design/dragon-topology-v1.json`, `web/`, `functions/`, and `local-mcp-bridge/` to resolve every gap identified in the 14-Dragon (`#1`–`#14`) first-pass review and `1280x800` live site audit while strictly preserving **Constitution Principles I–V** (`StrataKit` + `CesiumJS` only, `PRD-007` remains `Later`, `firestore.rules` and `firebase.json` unchanged).

## Technical Context & Constitution Check

- **Stack**: React `19` / TypeScript `5.8` / Vite `6.2` + `@stratakit/{foundations,mui,icons}` + `@mui/material@^9.5.0` + `cesium@^1.148.1` (`web/`); TypeScript `5.7` / Node.js `22` Cloud Functions 2nd Gen (`functions/`); Node ESM + MicroStation Python (`local-mcp-bridge/`).
- **Constitution Principles I–V**:
  - **I (Circular Flow & Five Rights):** Interactive clockwise handoffs `01`–`04`, Metta non-blaming `"HelpRequest"`, calm 3-chunk `InspectorAside` (`Decision` | `Dragon` | `Tools & Ledger`), and 4-step Zen quest (`Flow X/4`).
  - **II (Quality at the Source):** Hydrates `channelRating`, `scourRating`, `waterwayClosureYear/Detail`, `featureIntersected` from `hero-bridge-snbi.json`; distinguishes `offSystemBridge` vs. NHS+STAG accurately in `web/` and `functions/`.
  - **III (StrataKit + CesiumJS Shell):** Zero `tailwind`, `shadcn`, `bootstrap`, `@itwin/itwinui-react`, `@stratakit/bricks`, `@mui/icons-material`, `sx=`, or `component=`. Tokens from `intake/design/figma-tokens.css` only.
  - **IV (Secure Blaze Proxy & Safe MCP):** All secrets stay in Cloud Functions; `dragonClient.ts` calls `/api/dragon/orchestrate` & `/api/itwin/health` with silent non-JSON/offline deterministic fallback (`0` failed requests); `mstn_ohl_street_rehab.py` keeps `DgnFile.DoSaveTo` backup + `AUTO_SAVE = False`.
  - **V (Traceability & Human Sovereignty):** Scenario B has explicit **"Sign Off H.R. 8870 Priority"** gate; `mcpJobs` stage locally as `"awaiting_human_review"` and write Firestore `status: "queued"` only after human approval (staying within `firestore.rules` `['queued','running','completed','failed','dry-run']`).

---

## Disjoint Wave 3 File Ownership

Each Wave 3 author owns **strictly disjoint files**—no two authors may edit the same file:

| Author | Exclusive Owned Files |
| --- | --- |
| **`contracts-data-author`** | `intake/design/dragon-topology-v1.json`, `web/src/types.ts`, `web/src/data/mockData.ts`, `web/package.json` (`1.1.0`) |
| **`atlas-dsm-author`** | `web/src/utils/dsmAnalysis.ts` *(new)*, `web/src/components/DragonAtlasTopology.tsx`, `web/src/components/DsmMatrixAndMcpView.tsx` |
| **`cesium-stage-author`** | `web/src/components/CesiumBridgeStage.tsx` |
| **`shell-inspector-author`** | `web/src/services/dragonClient.ts` *(new)*, `web/src/services/firebaseLedger.ts`, `web/src/components/InspectorAside.tsx`, `web/src/App.tsx`, `web/src/styles/app.css` |
| **`cloud-mcp-author`** | `functions/src/bridgeData.ts`, `functions/src/dragonOrchestrate.ts`, `functions/package.json` (`1.1.0`), `local-mcp-bridge/bridge-daemon.mjs`, `local-mcp-bridge/mstn_ohl_street_rehab.py` |

---

## Exact TypeScript & Data Contracts (`web/src/types.ts` + `mockData.ts`)

`contracts-data-author` MUST define and preserve these exact exported types and helper signatures so all downstream Wave 3 components compile without cross-file drift:

```ts
// Core identifiers (keep DragonId unchanged for existing Record<DragonId, ...> maps)
export type ViewTab = "split" | "atlas" | "dsm";
export type ScenarioMode = "A" | "B";
export type DragonId = "emberwatch" | "aetherwing" | "ironmaw" | "verdantcoil";
export type AtlasSelectionId = DragonId | "the-ledger";
export type InspectorSubTab = "decision" | "dragon" | "tools-ledger";
export type LedgerFilterMode = "high-signal" | "all";

export interface DragonRosterDetail {
  rosterNumber: number;
  name: string;
  formerly?: string;
  status: string;
  lineage: string;
  role: string;
  diagnosticQuestion: string;
}

// Extend BridgeCandidate.snbi & policyContext with verified hero-bridge-snbi.json fields:
// snbi: { ..., channelRating?: number | null; scourRating?: string; }
// policyContext: { ..., billStatus?: string; stagEligible?: boolean; closedSinceYear?: number; closureDurationYears?: number; waterwayClosureYear?: number; waterwayClosureDetail?: string; plannedDemolitionCostRangeUsd?: [number, number]; plannedDemolitionFundingSplit?: string; }

// Extend DragonNode:
// rosterDetails?: DragonRosterDetail[];
// learningScope?: string;

export interface PerBridgeCcpmScenario {
  criticalChainCompletedPct: number;
  bufferConsumedPct: number;
  zone: "Red" | "Yellow" | "Green";
  statusLabel: string;
  activeConstraint: string;
}

export interface CcpmFeedingChain {
  name: string;
  bufferHealth: "Green" | "Yellow" | "Red";
  bufferPctUsed: number;
}

export interface PerBridgeCcpmTelemetry {
  bridgeId: string;
  scenarioA: PerBridgeCcpmScenario;
  scenarioB: PerBridgeCcpmScenario;
  feedingChains: CcpmFeedingChain[];
}

export interface IncentiveScorecardRow {
  party: string;
  siloedRisk: string;
  alignedMechanism: string;
}

export interface ZenQuestStep {
  stepNumber: 1 | 2 | 3 | 4;
  id: "signalVerified" | "prioritySignedOff" | "deliveryUnblocked" | "loopClosed";
  label: string;
  summary: string;
}

export interface ZenQuestState {
  signalVerified: boolean;
  prioritySignedOff: boolean;
  deliveryUnblocked: boolean;
  loopClosed: boolean;
}

export interface FlowStagnationProfile {
  bridgeId: string;
  lrmStatus: string;
  zombieDecisionYears: number;
  maskedDecayElementId: string;
  maskedDecayAlert: string;
  backwardSpecRoute: string;
  coupledDsmCell: { row: DsmNodeId; col: DsmNodeId };
  replacementPod: string;
}

export interface WorldBuilderLens {
  bridgeId: string;
  corridorName: string;
  corridorType: "waterway" | "rail-trail" | "rail" | "creek";
  missingProtagonist: string;
  worldClash: string;
  dayIn2026: string;
  dayIn2045: string;
}

export interface FourBeatStory {
  whatHappened: string;
  whosHurt: string;
  year5And2045Stakes: string;
  decisionNeededNow: string;
  fundingPathLabel: string;
}

export interface EssentialSequenceStep {
  order: 1 | 2 | 3;
  stage: "Drop Legacy Constraint" | "Resolve Coupled Ring of Fire" | "Next Human Decision";
  text: string;
}

export interface ToolsmithQuerySpec {
  queryText: string;
  minCs4Pct?: number;
  minCs3Pct?: number;
  maxHi?: number;
  elementIds?: string[];
  offSystemOnly?: boolean;
  minAdt?: number;
  showRehabOverlay?: boolean;
  showWatershedThermalStress?: boolean;
  cesium3dTileStyleExpr: string;
  summary: string;
}

export interface ToolsmithFilterState {
  isolateCs4Critical: boolean;
  highlightOffSystemPa: boolean;
  previewRehabGeometry: boolean;
  watershedThermalStress: boolean;
  customQuery: ToolsmithQuerySpec | null;
}

export type CameraPreset = "ohl-truss" | "pa-corridor" | "under-deck" | "rehab-closeup";

export interface LedgerEntry {
  id: string;
  timestamp: string;
  actor: string;
  category:
    | "Toolsmith"
    | "Scenario"
    | "MCP"
    | "Selection"
    | "Zen"
    | "HelpRequest"
    | "HumanSignoff"
    | "Orchestrator";
  message: string;
  provenance?: string;
}

export interface McpJobParams {
  cs4Min?: number;
  cs3Min?: number;
  targetElements?: string[];
  rehabLevel?: string;
}

export interface McpJob {
  id: string;
  collection: "mcpJobs";
  bridgeId: string;
  command: string;
  dragon: DragonId;
  status: "awaiting_human_review" | "queued" | "running" | "completed" | "failed" | "dry-run";
  updatedAt: string;
  summary: string;
  humanReviewRequired?: boolean;
  humanApproved?: boolean;
  approvedBy?: string;
  autoSaved?: boolean;
  params?: McpJobParams;
}

export interface RegenerativeGateResult {
  gate: "Net Positive" | "2045 Good Ancestor" | "Human Sovereignty";
  passed: boolean;
  evidence: string;
}

export interface FourVoiceSynthesis {
  voice: "Ecologist" | "Master Builder" | "2045 Futurist" | "Systems Skeptic";
  stance: string;
}

export interface DragonOrchestrateResponse {
  bridgeId: string;
  dragonId: DragonId;
  dragonName: string;
  dragonRole: string;
  scenario: ScenarioMode;
  mode: "gemini" | "deterministic-snbi-fallback" | "local-offline-fallback";
  narrative: string;
  narrativeCoherence: string;
  narrativeFidelity: string;
  regenerativeGates: RegenerativeGateResult[];
  fourVoices: FourVoiceSynthesis[];
  livingPlaceSummary: string;
  ccpmSummary: string;
  incentiveSummary: string;
  toolsmithAction: {
    filterId: string;
    cesiumHighlight: string;
    recommendedMcpCommand: string;
    querySpec?: ToolsmithQuerySpec;
  };
  dsmTethers: string[];
  handoffNext: { dragonId: DragonId; label: string };
  kpis: {
    financingUsd: number;
    localMatchUsd: number;
    durationMonths: number;
    projectedYear5Rating: number;
  };
  ledgerPersisted: boolean;
  ledgerEntryId: string | null;
  timestamp: string;
}

export interface ItwinHealthResponse {
  ok: boolean;
  configured: boolean;
  fallbackMode: boolean;
  message?: string;
}

export interface ItwinTilesetResponse {
  ok: boolean;
  tilesetUrl?: string;
  expiresAt?: string;
  fallbackMode?: boolean;
}
```

### `web/src/data/mockData.ts` Exports
Must preserve all v1.0 exports and add:
- `getBridgeCcpm(bridge: BridgeCandidate): PerBridgeCcpmTelemetry`
- `getBridgeIncentiveScorecard(bridge: BridgeCandidate): IncentiveScorecardRow[]`
- `getBridgeZenMilestoneSummary(bridge: BridgeCandidate): { id: string; title: string; badge: string; summary: string }`
- `getBridgeFourBeatStory(bridge: BridgeCandidate, scenario: ScenarioMode): FourBeatStory`
- `getBridgeFlowStagnation(bridge: BridgeCandidate): FlowStagnationProfile`
- `getBridgeWorldBuilderLens(bridge: BridgeCandidate, scenario: ScenarioMode): WorldBuilderLens`
- `getBridgeEssentialSequence(bridge: BridgeCandidate, scenario: ScenarioMode): EssentialSequenceStep[]`
- `buildMicrostationPythonSnippet(bridge: BridgeCandidate, query?: ToolsmithQuerySpec | null): string`
- `getInitialMcpJobsForBridge(bridgeId: string): McpJob[]`
- `getInitialLedgerForBridge(bridgeId: string): LedgerEntry[]`

---

## Component & Backend Integration Notes

1. **`atlas-dsm-author`**:
   - `web/src/utils/dsmAnalysis.ts`: Export `analyzeDsmGraph(nodes, links, dragons)` computing Tarjan/Kosaraju strongly connected components (`clusters: Array<{ id: string; nodeIds: DsmNodeId[]; isCoupled: boolean; crossesOrgBoundary: boolean; summary: string }>`), `impactByNode: Record<DsmNodeId, { upstream: DsmNodeId[]; downstream: DsmNodeId[]; ringsOfFire: string[] }>`, and `dmmAlignmentRows: Array<{ nodeId: DsmNodeId; nodeName: string; ownerDragonId: DragonId; ownerLabel: string; crossBoundaryCount: number; scenarioASiloContradiction: string; scenarioBReplacementPod: string }>`.
   - `DragonAtlasTopology.tsx`: Reposition `DSM_NODE_POSITIONS` into open orbital corridors that do NOT intersect `.atlas-card-*` boxes (`1280x800`), constrain `.ledger-hub` / `.ledger-shepherd-tag` width cleanly, make `.ledger-hub` a `<button>` (`onSelectLedgerHub`), make `handoff-01`..`handoff-04` interactive `<button>`s (`onSelectHandoff`), and highlight Atlas dragon cards coupled to `selectedDsmLinkId`.
   - `DsmMatrixAndMcpView.tsx`: Use `getBridgeCcpm(activeBridge)`, `getBridgeIncentiveScorecard(activeBridge)`, `buildMicrostationPythonSnippet(activeBridge)`, and `analyzeDsmGraph(...)`. Render `feedingChains` + `activeConstraint`, full-text Incentive Alignment rows (zero `.slice(0, 32)`), SCC clusters + 1-hop impact + DMM Work-vs-Org toggleable sub-view (`Matrix & Telemetry` | `DMM Org Alignment` or clean right-sized cards that fit `1280x800` without bottom clipping), fix unlinked DSM cell copy (`"No direct dependency (see coupled clusters)"`), and show Human Sovereignty review buttons (`onApproveMcpJob`, `onSignOffCompletedJob`).

2. **`cesium-stage-author`**:
   - `CesiumBridgeStage.tsx`: Render azimuth-aligned 2026-vs-2045 corridor ribbons beneath each bridge (`Shenango River`, `CSX RR & Bike Trail`, `NCIR / ISS Railroad`, `West Br. Brandywine Creek`), fly to clicked remote PA Poor markers (`onSelectRemoteBridge`), load optional `Cesium3DTileset` when `itwinTilesetUrl` is provided, and evaluate `ToolsmithFilterState` (`watershedThermalStress` highlighting scour/bearing/joint elements `213`/`205`/`234`/`313`/`302` + `customQuery` numeric thresholds & `Cesium3DTileStyle`). Keep `EllipsoidTerrainProvider` + OSM `maximumLevel: 19` + confined `<Backdrop>`.

3. **`shell-inspector-author`**:
   - `dragonClient.ts`: `POST /api/dragon/orchestrate`, `GET /api/itwin/health`, `GET /api/itwin/mesh-export/tileset` with `content-type: application/json` guard and deterministic offline fallback (`0` failed requests or console errors), plus `parseToolsmithPromptLocally`.
   - `firebaseLedger.ts`: Align `ledger` reads (`orderBy("timestamp", "desc")`, handling `Timestamp` or `string`), reset/re-seed on `snap.empty` per bridge, and add `enqueueMcpJob` writing `status: "queued"` + `createdAt` + `timestamp` + `humanReviewRequired: true, humanApproved: true, autoSaved: false`.
   - `InspectorAside.tsx` + `App.tsx` + `app.css`: Keep active `ViewTab` when switching bridges; render 1-line **Next Calm Step** + 3 sub-tabs (`Decision` | `Dragon` | `Tools & Ledger`) fitting `1280x800` without scroll overload or `.slice()` truncation; surface `Flow X/4` Zen quest pill; add Scenario B **"Sign Off H.R. 8870 Priority"** gate, Metta `"HelpRequest"` composer, `"Run 3-Gate & 4-Voice Check"` (`/api/dragon/orchestrate`), **"Route Spec & Focus 3D"**, live **"Ask Toolsmith"** input, Shepherd #10 health/stall telemetry, and `High Signal` | `All` Ledger filter.

4. **`cloud-mcp-author`**:
   - `functions/src/bridgeData.ts`: Add `channelRating`, `scourRating`, `featureIntersected`, `waterwayClosureYear`, `waterwayClosureDetail` for all 4 PA bridges.
   - `functions/src/dragonOrchestrate.ts`: Map all 14 roster lenses in `normalizeDragonId`; branch `aetherwing` & `narrativeFidelity` truthfully on `bridge.offSystemBridge`; include `regenerativeGates`, `fourVoices`, `livingPlaceSummary`, `ccpmSummary`, `incentiveSummary`, `toolsmithAction.querySpec` (with `cesium3dTileStyleExpr`); write `timestamp: FieldValue.serverTimestamp()`, `createdAt: FieldValue.serverTimestamp()`, and `category: "Orchestrator"` to Firestore `ledger`.
   - `local-mcp-bridge/bridge-daemon.mjs` & `mstn_ohl_street_rehab.py`: Watch all 4 PA bridges by default (`--all-bridges` or `--bridge=<id>`), pass `job.params` into `mstn_ohl_street_rehab.py` (`BRIDGE_TARGETS` dictionary for all 4 PA bridges, `--bridge-id`, `--cs4-min`, `--cs3-min`, `--elements`), write `category: "MCP"` + `createdAt` + `timestamp`, and preserve `DgnFile.DoSaveTo` backup + `AUTO_SAVE = False`.
