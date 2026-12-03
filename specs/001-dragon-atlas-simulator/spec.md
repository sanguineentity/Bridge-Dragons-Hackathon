# Feature Specification: Flight of Dragons — Dragon Atlas & H.R. 8870 Bridge Decision Simulator

**Feature Branch**: `001-dragon-atlas-simulator`  
**Created**: 2026-12-03  
**Status**: Implemented  
**Canonical PRD**: [`PRD.md`](../../PRD.md) (`Ready`, Version 1.0)  
**PRD Coverage**: `PRD-001`, `PRD-002`, `PRD-003`, `PRD-004`, `PRD-005`, `PRD-006`, `PRD-008`, `PRD-009`, `PRD-010`, `PRD-011`, `PRD-012`, `PRD-013`, `PRD-014`, `PRD-015`, `PRD-016`, `PRD-017`, `PRD-018` (`PRD-007` remains `Later`)  
**Constitution**: [`.specify/memory/constitution.md`](../../.specify/memory/constitution.md) (`v1.0.0`)

## User Scenarios & Testing

### User Story 1 - Explore 4 PA Poor-Rated Bridges & Simulate H.R. 8870 Decisions in 3D CesiumJS (Priority: P1)

A public agency / bridge engineer or hackathon judge opens the **StrataKit Viewer Shell** web application (`web/`), inspects Pennsylvania's 44 Poor-rated bridges (`pa-poor-bridges-sample.geojson`) centered on **`000000000026334` — Ohl Street over Shenango River** (Greenville Borough, Mercer County, PA, `41.400128, -80.390519`, Closed `C` for 17 years since `2009-06-01`, 2025 Shenango River boating closure, slated `$500k–$1M` demolition), switches smoothly across all 4 PA candidate bridges in the Masthead (`Ohl St` `thru-truss`, `Blvd of the Allies / Charles Anderson` `deck-arch`, `West Washington St` `steel-girder`, `Route 30 By-Pass` `concrete-pier-girder`), and toggles **Scenario A (Defer Maintenance → Critical Failure)** vs. **Scenario B (H.R. 8870 Funded Rehab)** to weigh **Financing, Constructability, Utility, and Need** while watching the 3D bridge members recolor live in CesiumJS (`PRD-002`, `PRD-004`, `PRD-009`, `PRD-010`, `PRD-013`, `PRD-014`, `PRD-016`).

**Why this priority**: Anchors the entire *Ideation-to-Programming Decision Simulator* vertical slice in verified FHWA SNBI / NBE bridge records and H.R. 8870 (STAG + 20% off-system set-aside) policy context.

**Independent Test**: Load `web/` locally or on Firebase Hosting, switch across all 4 PA bridges in the Masthead, toggle Scenario A vs. Scenario B, and verify CesiumJS camera fly-to, tailored 3D structural geometry recoloring, and exact KPI updates (`$4.2M` / `$840k` local match / `8 mo` / Year-5 Rating `7` vs. `$15.4M` deferred / Rating `0` for Ohl St).

**Acceptance Scenarios**:

1. **Given** the default Split Command Stage on Ohl Street (`000000000026334`), **When** the user toggles from Scenario A to Scenario B, **Then** all 4 KPIs update from `$15.4M` deferred failure cost & Rating `0` to `$4.2M` rehab (`$840k` local match), `8 mo` vs. `24 mo` replacement, `3,024` ADT, and Year-5 Rating `7`, CesiumJS recolors the 2-span Steel Thru Truss members, and a **#11 Zen Flow Milestone** unlocks in `The Ledger`.
2. **Given** the Masthead 4-Bridge Selector, **When** the user selects `000000000002394` (Blvd of the Allies, `40.434506, -79.949767`), `000000000022452` (West Washington St, `40.999825, -80.351736`), or `000000000009967` (Route 30 By-Pass Coatesville, `40.000592, -75.824289`), **Then** CesiumJS flies smoothly to those exact PA coordinates and renders the matching structural archetype (`deck-arch`, `steel-girder`, or `concrete-pier-girder`) with that bridge's verified SNBI/NBE elements.

---

### User Story 2 - Navigate the Two-Layer Figma Dragon Atlas, 13-Dragon Roster & DSM Dependencies (Priority: P1)

A cross-functional project team inspects the **Two-Layer Dragon Atlas** (`intake/design/dragon-topology-v1.json`) to trace circular handoffs (`01 Signals → 02 Priorities → 03 Outcomes → 04 Lessons`) among **`01 Emberwatch`**, **`02 Aetherwing`**, **`03 Ironmaw`**, and **`04 Verdantcoil`**, linked by dashed gold connectors to **`The Ledger`** (monitored by **#10 Shepherd** Watchdog). Toggling the **6 DSM Tethers** and opening the **DSM Matrix & MCP** tab reveals the 6x6 dependency matrix (`Row ← Column` directionality), 12 typed tethers including 4 red two-way *Rings of Fire*, the **#9 Critical Chain (CCPM) Fever Chart**, and the **#8 Incentive Alignment Shared Scorecard** across all mapped Master Roster dragons (`PRD-001`, `PRD-003`, `PRD-006`, `PRD-011`, `PRD-012`, `PRD-018`).

**Why this priority**: Implements Charlie Dunn's *Flight of Dragons* circular information flow and Figma Atlas + DSM unification so human roles and Master Roster dragons collaborate across silos rather than linear queues.

**Independent Test**: Open the Dragon Atlas view and toggle "Show 6 DSM Tethers", click each of the 4 Atlas dragons + `The Ledger`, and open the DSM Matrix & MCP tab to verify all 13/14 Master Roster mappings, Shepherd #10 watchdog badge, CCPM Fever Chart (`28%/86% Red` vs. `68%/34% Green`), and Incentive Alignment scorecard.

**Acceptance Scenarios**:

1. **Given** the Dragon Atlas view, **When** the user clicks any dragon (`Emberwatch`, `Aetherwing`, `Ironmaw`, `Verdantcoil`) or `The Ledger`, **Then** the Persona Inspector displays its exact Figma role, receives/passes handoffs, mapped DSM nodes, mapped Master Roster dragons (`#1`–`#14`), diagnostic question, and Shepherd #10 watchdog status.
2. **Given** the DSM Matrix & MCP view, **When** Scenario A vs. Scenario B is toggled, **Then** the CCPM Fever Chart updates buffer trajectory (`28% progress / 86% buffer Red` in Scenario A vs. `68% progress / 34% buffer Green` in Scenario B) alongside the 6x6 DSM matrix and Incentive Alignment shared scorecard.

---

### User Story 3 - Trigger Real-Time Toolsmith Filters & Local MicroStation MCP Jobs via Firebase Blaze (Priority: P2)

A practitioner invokes **Real-Time Toolsmith (`PRD-005`)** action chips (*"Isolate CS4 Critical (>=20%)"*, *"Highlight H.R. 8870 Off-System PA Bridges"*, *"Preview MicroStation Rehab Geometry"*) or dispatches a MicroStation rehab job. The web app restyles CesiumJS in real time, routes backend requests through **`bridge-dragons-hackathon` Cloud Functions 2nd Gen** (`itwinProxy`, `dragonOrchestrate`) and **Cloud Firestore** (`bridges/{bridgeId}/ledger`, `mcpJobs`), and enables **`local-mcp-bridge/`** on Windows to drive **MicroStation `2026.2+` MCP (`copilot mcpstart`)** safely (or degrade cleanly to `"Local Seeded Ledger"` / dry-run fallback when offline or without MicroStation) (`PRD-005`, `PRD-008`, `PRD-015`, `PRD-017`).

**Why this priority**: Connects the browser Command Stage to live CAD modeling and secure iTwin/LLM cloud orchestration without exposing secrets or blocking offline demos.

**Independent Test**: Click each Toolsmith chip in `web/` to verify live CesiumJS styling and `The Ledger` updates; build `functions/` (`npm run build`) and run `local-mcp-bridge` dry-run (`npm run dry-run`) to confirm `mcpJobs` handling and fallback behavior.

**Acceptance Scenarios**:

1. **Given** `web/` running with unset `VITE_FIREBASE_*` environment variables, **When** the user triggers Toolsmith chips or Scenario A/B toggles, **Then** the app operates in `"Local Seeded Ledger"` mode with zero console or network errors, updating CesiumJS and appending timestamped provenance entries to `The Ledger`.
2. **Given** `functions/` and `local-mcp-bridge/` configured for `bridge-dragons-hackathon`, **When** `/api/itwin/**` or `/api/dragon/**` is called or an `mcpJobs` document is queued, **Then** `itwinProxy` keeps Bentley `client_credentials` strictly server-side with Mesh Export SAS renewal, `dragonOrchestrate` synthesizes grounded dragon responses, and `local-mcp-bridge/bridge-daemon.mjs` executes `mstn_ohl_street_rehab.py` (or dry-run fallback) and records completion in `The Ledger`.

---

### Edge Cases

- **Offline / Missing `VITE_FIREBASE_*` Config:** `web/src/services/firebaseLedger.ts` detects missing env vars or offline state and seamlessly falls back to `"Local Seeded Ledger"` with zero console errors.
- **OSM Max Zoom & Texture Limits:** `CesiumBridgeStage.tsx` caps `OpenStreetMapImageryProvider` at `maximumLevel: 19` to prevent zoom-20 404/CORS failures.
- **Unconfigured iTwin or MicroStation:** `itwinProxy` returns structured config diagnostics without leaking secrets; `local-mcp-bridge/` supports `--dry-run --once` per `no-microstation-fallback`.
- **1280x800 Viewport Density:** DSM tether orbital badges and the 6x6 DSM table wrap cleanly without clipping cards or overflowing action buttons.

## Requirements

### Functional Requirements

- **FR-001 (`PRD-001`, `PRD-006`, `PRD-018`)**: System MUST render the Two-Layer Dragon Model (`01 Emberwatch`, `02 Aetherwing`, `03 Ironmaw`, `04 Verdantcoil`, `The Ledger` + `#10 Shepherd`, 6 DSM constraints, 12 typed tethers, and Master Roster `#1`–`#14` mappings) with circular handoffs logged to `The Ledger`.
- **FR-002 (`PRD-002`, `PRD-004`, `PRD-010`, `PRD-014`)**: System MUST load verified PA bridge data from `hero-bridge-snbi.json` and `pa-poor-bridges-sample.geojson` for all 4 candidates (`000000000026334`, `000000000002394`, `000000000022452`, `000000000009967`) and ground all narrative briefs and KPIs strictly in those facts.
- **FR-003 (`PRD-009`, `PRD-012`)**: System MUST render a compliant **StrataKit Viewer Shell** (`<header>`, `<nav>`, `<main>`, `<aside>`, `<Root>`, loading `<Backdrop>`) embedding **CesiumJS (`cesium@^1.148.1`)** with 4-bridge fly-to, archetype 3D geometry, Mesh Export 3D Tiles readiness, and Atlas Dark + Relay CSS tokens (`figma-tokens.css`).
- **FR-004 (`PRD-003`, `PRD-011`, `PRD-013`)**: System MUST toggle **Scenario A** vs. **Scenario B (H.R. 8870 Funded Rehab)** to update the 4 KPIs (**Financing, Constructability, Utility, Need**), CesiumJS element states, DSM *Ring of Fire* alerts, **#9 CCPM Fever Chart**, **#8 Incentive Alignment Shared Scorecard**, and **#11 Zen Flow Milestone** badge.
- **FR-005 (`PRD-005`, `PRD-008`, `PRD-015`, `PRD-017`)**: System MUST provide Real-Time Toolsmith filters in CesiumJS and wire Firebase Blaze Cloud Functions (`itwinProxy`, `dragonOrchestrate`), Firestore (`bridges/{bridgeId}/ledger`, `mcpJobs`), Firebase Storage rules, and `local-mcp-bridge/` for MicroStation `2026.2+` MCP (`copilot mcpstart`).
- **FR-006 (`PRD-016`)**: System MUST build to self-contained `web/dist` for Firebase Hosting (`bridge-dragons-hackathon`) with zero forbidden UI libraries (`tailwind`, `shadcn`, `bootstrap`, `itwinui`, `@stratakit/bricks`, `@mui/icons-material`, `sx=`, `component=`) and zero exposed secrets.

### Key Entities

- **BridgeCandidate (`hero-bridge-snbi.json`)**: `bridgeId`, `name`, `structureArchetype` (`thru-truss` | `deck-arch` | `steel-girder` | `concrete-pier-girder`), `location`, `specs`, `policyContext`, `snbi` (with NBE `elements[]`), `kpis` (`financing`, `constructability`, `utility`, `need`), `cesium.camera`.
- **DragonTopology (`dragon-topology-v1.json`)**: `ledger` (with `watchdogDragon` Shepherd #10), 4 `dragons`, 4 `clockwiseHandoffs`, `telemetry` (`ccpmFeverChart`, `incentiveAlignmentScorecard`, `zenFlowMilestones`), `masterRoster` (`#1`–`#14`), `dsmTethers` (`nodes`, `relationshipTypes`, `links`).
- **LedgerEntry & McpJob (Firestore `bridges/{bridgeId}/{ledger|mcpJobs}`)**: Provenance records (`dragon`, `action`, `summary`, `timestamp`, `source`) and workstation CAD jobs (`bridgeId`, `status`, `script`, `params`, `timestamp`).

## Success Criteria

### Measurable Outcomes

- **SC-001**: `web/` and `functions/` TypeScript/Vite builds succeed with exit code `0`, emitting `web/dist/index.html` and `web/dist/cesium/`.
- **SC-002**: Live browser preview at `1280x800` loads with `0` console errors, `0` page errors, `0` failed network requests, active WebGL CesiumJS canvas, and clean switching across all 4 PA bridges and 3 navigation views.
- **SC-003**: Static audit confirms `0` StrataKit forbidden patterns (`tailwind`, `shadcn`, `bootstrap`, `itwinui`, `@stratakit/bricks`, `@mui/icons-material`, `sx=`, `component=`) and `0` committed secrets.
- **SC-004**: Every implemented `PRD-001`–`PRD-006` and `PRD-008`–`PRD-018` requirement maps 1:1 to verified artifacts in `web/`, `functions/`, `local-mcp-bridge/`, and `firebase.json`.

## Assumptions

- Target hackathon deployment project is **`bridge-dragons-hackathon`** on Firebase Blaze (`firebase.json`, `.firebaserc`).
- When Bentley iTwin `ITWIN_CLIENT_ID`/`ITWIN_CLIENT_SECRET` or live Windows MicroStation `2026.2+` are not attached to a browser session, tailored CesiumJS 3D archetypes, `pa-poor-bridges-sample.geojson`, `"Local Seeded Ledger"` mode, and `local-mcp-bridge` dry-run mode preserve full interactive demonstrability.
