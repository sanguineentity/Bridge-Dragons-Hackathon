# Tasks: Flight of Dragons — Dragon Atlas & H.R. 8870 Bridge Decision Simulator

**Input**: Design documents from [`specs/001-dragon-atlas-simulator/`](.)  
**Prerequisites**: [`plan.md`](plan.md) (required), [`spec.md`](spec.md) (required), [`PRD.md`](../../PRD.md) (`Ready`, Version 1.0)

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story / workstream (`US1` = 4-Bridge CesiumJS & H.R. 8870 Simulator, `US2` = Two-Layer Dragon Atlas & DSM/CCPM, `US3` = Firebase Blaze Control Plane & Local MicroStation MCP Bridge)

---

## Phase 1: Setup & Canonical Data / Design Foundations (`PRD-010`, `PRD-012`, `PRD-014`, `PRD-018`)

- [x] T001 [P] Extract and validate canonical PA SNBI + NBE 4-bridge dataset (`000000000026334` Ohl St, `000000000002394` Blvd of the Allies, `000000000022452` West Washington St, `000000000009967` Route 30 By-Pass) in `intake/datasets/hero-bridge-snbi.json` and 44-bridge GeoJSON in `intake/datasets/pa-poor-bridges-sample.geojson`
- [x] T002 [P] Crop Figma dragon portraits (`emberwatch.png`, `aetherwing.png`, `ironmaw.png`, `verdantcoil.png`) and create `ledger-star.svg` in `intake/design/assets/`
- [x] T003 [P] Publish Atlas Dark + Relay CSS custom properties in `intake/design/figma-tokens.css` and full Two-Layer Dragon Model topology (`#1`–`#14`, Shepherd #10, CCPM Fever Chart, Incentive Alignment scorecard, Zen milestones, 6 DSM nodes, 12 typed tethers) in `intake/design/dragon-topology-v1.json`
- [x] T004 Ratify `PRD.md` (`Ready`, Version 1.0), `.specify/memory/constitution.md` (`v1.0.0`), `.specify/feature.json`, and `specs/001-dragon-atlas-simulator/{spec.md,plan.md,tasks.md}`, and reconcile `AGENTS.md`, `README.md`, `intake/README.md`, `intake/design/README.md`, `intake/dragons/Dragon_List_v1.md`, and `intake/research/stack-firebase-evaluation.md`

---

## Phase 2: Foundational Infrastructure (`PRD-016`, `PRD-017`)

- [x] T005 [P] Configure Firebase project `.firebaserc` (`bridge-dragons-hackathon`), `firebase.json` (Hosting `web/dist`, rewrites `/api/itwin/**` and `/api/dragon/**`, Firestore, Storage, Functions `nodejs22`), `firestore.rules`, `firestore.indexes.json`, `storage.rules`, `.env.example`, and `.github/workflows/firebase-hosting.yml`
- [x] T006 [P] Promote `intake/design/concept-v1/` to root `web/` with Vite + Cesium static asset copy (`vite.config.ts`) and StrataKit `<Root>` (`web/src/main.tsx`), removing `intake/design/concept-v1/`

**Checkpoint**: Canonical data, Figma tokens/assets, Firebase config, and `web/` shell foundation ready.

---

## Phase 3: User Story 1 — 4-Bridge CesiumJS & H.R. 8870 Decision Simulator (`PRD-002`, `PRD-004`, `PRD-009`, `PRD-010`, `PRD-013`, `PRD-014`, `PRD-016`)

**Goal**: Interactive CesiumJS 3D globe + 4-bridge switcher + Scenario A/B H.R. 8870 4-KPI simulator inside a StrataKit Viewer Shell.

- [x] T007 [P] [US1] Wire `hero-bridge-snbi.json`, `pa-poor-bridges-sample.geojson`, and `dragon-topology-v1.json` typed loaders in `web/src/types.ts` and `web/src/data/mockData.ts`
- [x] T008 [US1] Implement `web/src/components/CesiumBridgeStage.tsx` with token-free OSM (`maximumLevel: 19`), smooth 4-bridge camera fly-to, tailored 3D archetypes (`thru-truss`, `deck-arch`, `steel-girder`, `concrete-pier-girder`), 44 PA Poor GeoJSON markers, and Scenario A/B + NBE element recoloring
- [x] T009 [US1] Implement Masthead 4-Bridge Selector, 4-KPI Scenario A vs. Scenario B Inspector, Narrative Paradigm brief (`PRD-004`), and confined `<Backdrop>` inside semantic `<header>/<nav>/<main>/<aside>` landmarks in `web/src/App.tsx` and `web/src/styles/app.css`

---

## Phase 4: User Story 2 — Two-Layer Dragon Atlas, 13-Dragon Roster & DSM/CCPM (`PRD-001`, `PRD-003`, `PRD-006`, `PRD-011`, `PRD-012`, `PRD-018`)

**Goal**: Unify Layer 1 Figma Dragon Atlas with Layer 2 6-DSM dependencies, Master Roster personas, CCPM Fever Chart, Incentive Alignment scorecard, and Zen milestones.

- [x] T010 [P] [US2] Implement `web/src/components/DragonAtlasTopology.tsx` rendering `01 Emberwatch`..`04 Verdantcoil`, cyan handoffs (`01 Signals`..`04 Lessons`), gold dashed links to `The Ledger` (`Shepherd #10` watchdog badge), and non-occluded 6-DSM orbital tether overlay
- [x] T011 [P] [US2] Implement `web/src/components/DsmMatrixAndMcpView.tsx` with 6x6 DSM matrix (`Row <- Column` directionality), **#9 CCPM Fever Chart** (`28%/86% Red` vs. `68%/34% Green`), and **#8 Incentive Alignment Shared Scorecard**
- [x] T012 [US2] Surface all mapped Master Roster dragons (`#1`–`#14`) in Persona Inspector & Atlas cards and trigger **#11 Zen Flow Milestone** badge on Scenario B resolution in `web/src/App.tsx`

---

## Phase 5: User Story 3 — Real-Time Toolsmith, Firebase Blaze Control Plane & Local MicroStation MCP Bridge (`PRD-005`, `PRD-008`, `PRD-015`, `PRD-017`)

**Goal**: Connect browser Toolsmith chips & Ledger provenance to Firebase Blaze Cloud Functions / Firestore and local Windows MicroStation `2026.2+` MCP (`copilot mcpstart`).

- [x] T013 [P] [US3] Implement optional Firestore live sync (`bridges/{bridgeId}`, `ledger`, `mcpJobs`) with seamless `"Local Seeded Ledger"` offline fallback in `web/src/services/firebaseLedger.ts`
- [x] T014 [P] [US3] Implement Firebase Cloud Functions 2nd Gen (`functions/src/index.ts`, `itwinProxy.ts`, `dragonOrchestrate.ts`, `bridgeData.ts`) for server-side Bentley `client_credentials` token caching, Mesh Export 3D Tiles SAS renewal, and AI Dragon orchestration
- [x] T015 [P] [US3] Implement `local-mcp-bridge/bridge-daemon.mjs`, `local-mcp-bridge/mstn_ohl_street_rehab.py`, and `local-mcp-bridge/README.md` for Firestore `mcpJobs` ↔ MicroStation `2026.2+` (`copilot mcpstart`) with `--dry-run --once` fallback
- [x] T016 [US3] Wire Real-Time Toolsmith action chips (*"Isolate CS4 Critical (>=20%)"*, *"Highlight H.R. 8870 Off-System PA Bridges"*, *"Preview MicroStation Rehab Geometry"*) and `mcpJobs` dispatch in `web/src/App.tsx` & `web/src/components/DsmMatrixAndMcpView.tsx`

---

## Phase 6: Polish & Verification Gates

- [x] T017 Verify `npm run build` passes with exit code `0` in both `web/` (emitting `web/dist/index.html` and `web/dist/cesium/`) and `functions/`
- [x] T018 Verify zero StrataKit forbidden patterns in `web/src/`, zero committed secrets, `1280x800` Playwright WebGL verification across all 4 PA bridges and 3 views, and clean `origin/main` push
