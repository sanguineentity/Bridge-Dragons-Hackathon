# Tasks: Flight of Dragons — Version 1.1

**Input**: Design documents from [`specs/002-dragon-flight-v1-1/`](.)  
**Prerequisites**: [`plan.md`](plan.md), [`spec.md`](spec.md), [`PRD.md`](../../PRD.md) (`Ready`, Version 1.1), [`2026-12-03-dragon-flight-v1-1-review.md`](../../intake/reviews/2026-12-03-dragon-flight-v1-1-review.md)

## Format: `[ID] [P?] [Owner] Description`

- **[P]**: Can execute in parallel once Wave 2 SDD contracts are complete (strictly disjoint file ownership per `plan.md`)
- **Owners**: `sdd-architect` (Phase 1), `contracts-data-author` (Phase 2), `atlas-dsm-author` / `cesium-stage-author` / `shell-inspector-author` / `cloud-mcp-author` (Phase 3), Verification & Close-out (Phase 4)

---

## Phase 1: SDD Intake & Specification Foundation (`sdd-architect`)

- [x] T001 Reconcile all 14 Master Roster Dragon reviews (`#1`–`#14`) + `1280x800` live site audit into `intake/reviews/2026-12-03-dragon-flight-v1-1-review.md` (`PRD-001`–`PRD-018`)
- [x] T002 Update canonical `PRD.md` to `Ready (Version 1.1)` with Confirmed Decisions Log reconciliation while preserving `PRD-007` (`Later`) and Constitution `v1.0.0` exclusions
- [x] T003 Create `specs/002-dragon-flight-v1-1/{spec.md,plan.md,tasks.md}` and update `.specify/feature.json` to `{"feature": "002-dragon-flight-v1-1", "status": "in-progress", "prd": "PRD.md"}`

**Checkpoint**: SDD v1.1 contracts and disjoint Wave 3 file ownership locked.

---

## Phase 2: Contracts & Canonical Multi-Bridge Data (`contracts-data-author`)

> **Blocking Prerequisite for Wave 3 UI/Stage Builds:** Defines shared TypeScript interfaces and verified per-bridge helper exports in `web/src/types.ts` and `web/src/data/mockData.ts`.

- [x] T004 [contracts-data-author] Update `intake/design/dragon-topology-v1.json` (`version: "1.1.0"`) with per-bridge `ccpmByBridge` (all 4 PA bridges + 3 `feedingChains` each), `incentiveByBridge` (all 4 PA bridges), and 4-step `zenQuestSteps` (`PRD-001`, `PRD-010`, `PRD-011`, `PRD-018`)
- [x] T005 [contracts-data-author] Extend `web/src/types.ts` with v1.1 contracts from `plan.md`: `channelRating`/`scourRating`/`waterwayClosure*`, `AtlasSelectionId`, `InspectorSubTab`, `LedgerFilterMode`, `PerBridgeCcpmTelemetry`, `IncentiveScorecardRow`, `ZenQuestState`, `FlowStagnationProfile`, `WorldBuilderLens`, `FourBeatStory`, `EssentialSequenceStep`, `ToolsmithQuerySpec`, `McpJob` `awaiting_human_review` + `params`, `DragonOrchestrateResponse`, and `ItwinHealthResponse`/`ItwinTilesetResponse` (`PRD-001`–`PRD-018`)
- [x] T006 [contracts-data-author] Implement verified per-bridge helpers (`getBridgeCcpm`, `getBridgeIncentiveScorecard`, `getBridgeZenMilestoneSummary`, `getBridgeFourBeatStory`, `getBridgeFlowStagnation`, `getBridgeWorldBuilderLens`, `getBridgeEssentialSequence`, `buildMicrostationPythonSnippet`, `getInitialMcpJobsForBridge`, `getInitialLedgerForBridge`), replace blaming `"asset neglect"` copy in `getBridgeBrief`, and bump `web/package.json` to `"1.1.0"` (`PRD-002`, `PRD-004`, `PRD-010`, `PRD-011`, `PRD-013`, `PRD-015`)

**Checkpoint**: `web/src/types.ts` and `web/src/data/mockData.ts` export all v1.1 contracts cleanly.

---

## Phase 3: Parallel Wave 3 Implementation (Disjoint File Ownership)

### Stream A — Dragon Atlas, Deterministic DSM/DMM & Per-Bridge CCPM/Scorecard (`atlas-dsm-author`)

- [x] T007 [P] [atlas-dsm-author] Create pure `web/src/utils/dsmAnalysis.ts` computing Tarjan/Kosaraju SCC clusters, 1-hop upstream/downstream sequence impact, cross-boundary contradiction flags, and the DMM Work-vs-Org alignment table contrasting Scenario A silos vs. Scenario B replacement coordination pods (`PRD-001`, `PRD-003`, `PRD-018`)
- [x] T008 [P] [atlas-dsm-author] Update `web/src/components/DragonAtlasTopology.tsx` to reposition the 6 DSM orbital anchors outside `.atlas-card-*` bounds at `1280x800`, make `.ledger-hub` (`#10 Shepherd`) and `handoff-01`..`handoff-04` interactive `<button>`s, highlight Atlas dragon cards coupled to `selectedDsmLinkId`, and keep `.ledger-shepherd-tag` contained inside `.ledger-hub` (`PRD-001`, `PRD-006`, `PRD-012`, `PRD-018`)
- [x] T009 [P] [atlas-dsm-author] Update `web/src/components/DsmMatrixAndMcpView.tsx` to bind CCPM Fever Chart (`feedingChains` + `activeConstraint`) and full-text Incentive Alignment Shared Scorecard to `activeBridge` (zero `.slice(0, 32)` truncation), render deterministic SCC clusters + 1-hop impact + DMM Work-vs-Org table (`dsmAnalysis.ts`), fix unlinked cell copy, interpolate `buildMicrostationPythonSnippet(activeBridge)`, fit `1280x800` cleanly without bottom clipping, and expose Human Sovereignty review triggers (`onApproveMcpJob`, `onSignOffCompletedJob`) (`PRD-003`, `PRD-008`, `PRD-011`, `PRD-012`, `PRD-015`)

### Stream B — CesiumJS 2026-vs-2045 Corridor, Clickable Markers & Declarative Toolsmith Engine (`cesium-stage-author`)

- [x] T010 [P] [cesium-stage-author] Update `web/src/components/CesiumBridgeStage.tsx` to render azimuth-aligned 2026-vs-2045 living-place corridor ribbons (`Shenango River`, `CSX RR & Bike Trail`, `NCIR / ISS Railroad`, `West Br. Brandywine Creek`), fly smoothly to clicked remote PA Poor markers (`onSelectRemoteBridge`), support optional `/api/itwin/mesh-export/tileset` `Cesium3DTileset` loading with procedural fallback, and evaluate dynamic `ToolsmithFilterState` (`watershedThermalStress` + `customQuery` numeric thresholds & `Cesium3DTileStyle`) (`PRD-005`, `PRD-009`, `PRD-013`, `PRD-018`)

### Stream C — StrataKit Shell, Chunked Inspector, `/api/dragon/orchestrate` Client & Firestore Alignment (`shell-inspector-author`)

- [x] T011 [P] [shell-inspector-author] Create `web/src/services/dragonClient.ts` calling `POST /api/dragon/orchestrate`, `GET /api/itwin/health`, and `GET /api/itwin/mesh-export/tileset` with `content-type: application/json` guarding and deterministic offline fallback (`0` failed requests or console errors), plus `parseToolsmithPromptLocally` (`PRD-004`, `PRD-005`, `PRD-016`, `PRD-017`)
- [x] T012 [P] [shell-inspector-author] Update `web/src/services/firebaseLedger.ts` to query `orderBy("timestamp", "desc")`, support both `timestamp` and `createdAt`, reset/re-seed state cleanly on `snap.empty` when switching bridges, and implement `enqueueMcpJob` writing Firestore-rules-compliant `status: "queued"` + `humanReviewRequired: true, humanApproved: true, autoSaved: false` (`PRD-001`, `PRD-008`, `PRD-017`)
- [x] T013 [P] [shell-inspector-author] Refactor `web/src/components/InspectorAside.tsx`, `web/src/App.tsx`, and `web/src/styles/app.css` into a calm 3-sub-tab Inspector (`Decision` | `Dragon` | `Tools & Ledger`) below a 1-line **Next Calm Step** strip (`1280x800` zero scroll overload, zero `.slice()` cuts, preserved `activeTab` across bridge switches); add **#11 Zen `Flow X/4`** quest, Scenario B **"Sign Off H.R. 8870 Priority"** gate, `mcpJobs` `awaiting_human_review` → human approve flow, **Metta `"HelpRequest"`** composer, **Ignis-Terra 3-Gate + 4-Voice** check, **Storytelling 4-beat + Coherence/Fidelity** card, **Ignis-Flow `"Route Spec & Focus 3D"`**, **WorldBuilder 2026-vs-2045** card, **Shepherd #10** interactive hub telemetry, live **"Ask Toolsmith"** input, `High Signal` | `All` Ledger filter, and Tab 2/Tab 3 `1280x800` CSS fixes (strictly StrataKit + `figma-tokens.css`, zero `sx=`/`component=`) (`PRD-001`–`PRD-006`, `PRD-011`–`PRD-013`, `PRD-018`)

### Stream D — Cloud Functions & Bridge-Parameterized Local MicroStation MCP (`cloud-mcp-author`)

- [x] T014 [P] [cloud-mcp-author] Update `functions/src/bridgeData.ts`, `functions/src/dragonOrchestrate.ts`, and `functions/package.json` (`"1.1.0"`): hydrate `channelRating`, `scourRating`, `featureIntersected`, `waterwayClosureYear/Detail`; expand `normalizeDragonId` to all 14 roster lenses; branch `aetherwing` & `narrativeFidelity` accurately on `offSystemBridge` (`20% off-system` vs. `NHS formula + STAG`); emit `regenerativeGates`, `fourVoices`, `livingPlaceSummary`, `ccpmSummary`, `incentiveSummary`, and structured `toolsmithAction.querySpec`; and write both `timestamp` and `createdAt` (`FieldValue.serverTimestamp()`) + `category: "Orchestrator"` to Firestore `ledger` (`PRD-004`, `PRD-005`, `PRD-010`, `PRD-013`, `PRD-017`)
- [x] T015 [P] [cloud-mcp-author] Update `local-mcp-bridge/bridge-daemon.mjs` and `local-mcp-bridge/mstn_ohl_street_rehab.py`: watch all 4 PA bridges by default (`--all-bridges` + `--bridge=<id>`), pass `job.params` (`cs4Min`, `cs3Min`, `targetElements`, `rehabLevel`) to parameterized `BRIDGE_TARGETS` Python logic (`DgnFile.DoSaveTo` backup + `AUTO_SAVE = False` + undoable transaction preserved), and log `category: "MCP"`, `createdAt`, and `timestamp` to Firestore `ledger` (`PRD-008`, `PRD-015`, `PRD-017`)

---

## Phase 4: Build, Static Compliance, Live 1280x800 Audit & SDD Close-Out

- [x] T016 Run `npm run build` in `web/` and `functions/`, run `node local-mcp-bridge/bridge-daemon.mjs --dry-run --once` across candidate bridges, and confirm zero StrataKit forbidden imports/props (`tailwind`, `shadcn`, `bootstrap`, `itwinui`, `@stratakit/bricks`, `@mui/icons-material`, `sx=`, `component=`) and zero client-side secrets
- [x] T017 Verify rendered `web/` at `1280x800` across all 3 tabs and all 4 PA bridges (`0` console errors, `0` page errors, `0` failed network requests, non-overlapping Tab 2 DSM tethers & `.ledger-shepherd-tag`, unclipped Tab 3 CCPM/Scorecard, calm chunked `InspectorAside`, and active WebGL CesiumJS canvas)
- [x] T018 Close out `specs/002-dragon-flight-v1-1/tasks.md` (`[x]`) and `.specify/feature.json` (`"status": "implemented"`) after verification passes
