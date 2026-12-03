# Feature Specification: Flight of Dragons — Version 1.1 (14-Dragon Review & Live Flow Integration)

**Feature Branch**: `002-dragon-flight-v1-1`  
**Created**: 2026-12-03  
**Status**: Ready for Implementation  
**Canonical PRD**: [`PRD.md`](../../PRD.md) (`Ready`, Version 1.1)  
**Review Archive**: [`intake/reviews/2026-12-03-dragon-flight-v1-1-review.md`](../../intake/reviews/2026-12-03-dragon-flight-v1-1-review.md)  
**PRD Coverage**: `PRD-001`, `PRD-002`, `PRD-003`, `PRD-004`, `PRD-005`, `PRD-006`, `PRD-008`, `PRD-009`, `PRD-010`, `PRD-011`, `PRD-012`, `PRD-013`, `PRD-014`, `PRD-015`, `PRD-016`, `PRD-017`, `PRD-018` (`PRD-007` remains `Later`)  
**Constitution**: [`.specify/memory/constitution.md`](../../.specify/memory/constitution.md) (`v1.0.0`)

## User Scenarios & Testing

### User Story 1 - Multi-Bridge Parity, Calm 1280x800 Command Stage & +2.9°C Living-Place World (Priority: P1)

A public agency bridge engineer switches freely across all 4 Pennsylvania Poor-rated candidate bridges (`000000000026334` Ohl St, `000000000002394` Blvd of the Allies, `000000000022452` West Washington St, `000000000009967` Route 30 By-Pass) or clicks any of the 44 PA Poor bridge markers in CesiumJS (`web/`). Without being kicked off their active tab or overwhelmed by a scrolling 368px sidebar wall, they inspect each bridge's **2026-vs-2045 living-place corridor ribbon** (`Shenango River`, `CSX RR & Bike Trail`, `NCIR / ISS Railroad`, `West Br. Brandywine Creek`), `+2.9°C` channel/scour telemetry (`channelRating`, `scourRating`, `waterwayClosureDetail`), **4-beat Narrative Brief**, **3-line Enlightenment sequence**, **World Clash / 2045 Day-in-the-Life**, and per-bridge **CCPM Fever Chart + feedingChains + Incentive Alignment Shared Scorecard**—all inside a calm 3-sub-tab `InspectorAside` (`Decision` | `Dragon` | `Tools & Ledger`) (`PRD-002`, `PRD-004`, `PRD-009`, `PRD-010`, `PRD-011`, `PRD-012`, `PRD-013`, `PRD-014`).

**Independent Test**: Open `web/` at `1280x800`, switch across all 4 bridges in the Masthead while on Tab 2 and Tab 3, verify active tab persistence, zero `aside` vertical scroll overload, zero `.slice()` mid-word truncation, and bridge-accurate updates across CesiumJS corridor ribbons, CCPM Fever Chart, `feedingChains`, and Incentive Alignment Scorecard.

**Acceptance Scenarios**:

1. **Given** `web/` at `1280x800` on any tab, **When** the user switches from Ohl St (`000000000026334`) to Blvd of the Allies (`000000000002394`), West Washington St (`000000000022452`), or Route 30 By-Pass (`000000000009967`), **Then** the active view tab is preserved, CesiumJS flies to that bridge's `cesium.camera` + renders its matching 2026-vs-2045 corridor ribbon, and the CCPM Fever Chart, `feedingChains`, `activeConstraint`, Incentive Alignment Shared Scorecard, and 4-beat story reflect that exact bridge's `hero-bridge-snbi.json` data (no Mercer County / Shenango copy leaking onto other bridges).
2. **Given** `InspectorAside` at `1280x800`, **When** the user switches among `Decision`, `Dragon`, and `Tools & Ledger` below the 1-line **Next Calm Step** strip, **Then** each chunk fits cleanly without scroll clutter or `.slice(0, 32)` / `.slice(0, 44)` mid-word truncation, and `channelRating`, `scourRating`, `featureIntersected`, and `waterwayClosureDetail` render accurately.

---

### User Story 2 - Interactive Dragon Atlas, Deterministic DSM/DMM, Metta Trust & Human Sovereignty (Priority: P1)

A cross-functional project team inspects the **Two-Layer Dragon Atlas** (`web/`) at `1280x800` with zero DSM-over-card overlap and zero `.ledger-shepherd-tag` overflow. Clicking any Atlas dragon (`01 Emberwatch`..`04 Verdantcoil`), any clockwise handoff (`01 Signals`..`04 Lessons`), **`The Ledger` / `#10 Shepherd` hub**, or any **DSM tether** highlights coupled dragons and opens persona diagnostics (`diagnosticQuestion`, `rosterDetails`, **Ignis-Flow LRM / Proactive Spec Routing**, **Ignis-Terra 3 Regenerative Gates + 4-Voice Debate**, **Storytelling Coherence & Fidelity**, **Metta non-blaming `"HelpRequest"` composer**, and **Shepherd #10 Watchdog**). In Tab 3, deterministic **DSM SCC clusters + 1-hop sequence impact + DMM Work-vs-Org alignment** show which cross-boundary coordination pod replaces Scenario A silos, while **Human-in-the-Loop Sovereignty gates** require explicit human sign-off for Scenario B commitment and MicroStation CAD dispatch—advancing the **#11 Zen 4-Step Circular Flow Quest (`Flow X/4`)** (`PRD-001`, `PRD-003`, `PRD-006`, `PRD-011`, `PRD-012`, `PRD-018`).

**Independent Test**: At `1280x800`, toggle `Show 6 DSM Tethers` in Tab 2 and verify zero node-over-card overlap and clean `.ledger-hub` sizing; click `The Ledger` hub, a clockwise handoff, and a *Ring of Fire*; submit a Metta Help Request; verify Tab 3 fits without clipping and displays deterministic SCC clusters + DMM Work-vs-Org table; sign off Scenario B and verify `Flow X/4` advances.

**Acceptance Scenarios**:

1. **Given** Tab 2 (`Two-Layer Dragon Atlas`) at `1280x800` with `Show 6 DSM Tethers` enabled, **When** rendered, **Then** the 6 DSM nodes sit cleanly outside the 4 dragon cards and `.ledger-shepherd-tag` fits inside `.ledger-hub`; clicking `The Ledger` opens `#10 Shepherd` health/stall alerts, and clicking any DSM tether highlights its coupled Atlas dragons.
2. **Given** Tab 3 (`DSM Matrix & MCP`) at `1280x800`, **When** clicking any DSM cell/tether and toggling Scenario A vs. B, **Then** `dsmAnalysis.ts` renders deterministic SCC clusters, 1-hop upstream/downstream sequence impact, and the DMM Work-vs-Org alignment table without clipping the CCPM Fever Chart or Scorecard.
3. **Given** `InspectorAside`, **When** the practitioner toggles Scenario B, **Then** KPIs and CesiumJS preview Scenario B as `"Proposed"`, and only clicking **"Sign Off H.R. 8870 Priority"** logs a `"HumanSignoff"` entry to `The Ledger` and completes Zen Step 02 (`Flow X/4`).

---

### User Story 3 - Live `/api/dragon/orchestrate`, Toolsmith Query Builder & Multi-Bridge MicroStation MCP (Priority: P2)

A practitioner asks **Real-Time Toolsmith (`PRD-005`)** an ad-hoc question (e.g., `"CS3 >= 50% bearings"` or `"deceptive good deck CS4 girders"`) or runs an AI Dragon check (`/api/dragon/orchestrate`) / iTwin health & optional `Cesium3DTileset` probe (`/api/itwin/health`, `/api/itwin/mesh-export/tileset`). The browser calls Cloud Functions cleanly (or uses deterministic local fallback offline with zero failed network requests), applies structured `ToolsmithQuerySpec` + `Cesium3DTileStyle` filtering to CesiumJS, and queues a bridge-parameterized **MicroStation `2026.2+` MCP** job (`awaiting_human_review` → human approve → Firestore `mcpJobs` `status: "queued"`) handled by `local-mcp-bridge/bridge-daemon.mjs` (`--all-bridges`) and `mstn_ohl_street_rehab.py` (`AUTO_SAVE = False`, backup verified) with aligned `createdAt` + `timestamp` Firestore queries (`PRD-005`, `PRD-008`, `PRD-015`, `PRD-016`, `PRD-017`).

**Independent Test**: Run a Toolsmith natural-language query and `/api/dragon/orchestrate` synthesis in `web/` (both offline in `vite preview` and against live Functions); approve an `awaiting_human_review` MCP job and confirm `local-mcp-bridge` dry-run `--once` and `functions/` build exit `0`.

**Acceptance Scenarios**:

1. **Given** `web/` running offline (`vite preview`) or on Firebase Hosting, **When** invoking `"Ask Toolsmith"`, `"Run 3-Gate & 4-Voice Check"`, or `"Synthesize Brief (/api/dragon/orchestrate)"`, **Then** `dragonClient.ts` returns structured JSON on Hosting or clean deterministic local fallback offline with `0` console errors and `0` failed network requests, applying `ToolsmithQuerySpec` + `Cesium3DTileStyle` live in CesiumJS.
2. **Given** any of the 4 PA bridges selected, **When** a practitioner stages a MicroStation rehab job, **Then** it enters `"awaiting_human_review"`, transitions to `"queued"` (`enqueueMcpJob` with `humanApproved: true` + `createdAt` + `timestamp`) only after human approval, and `bridge-daemon.mjs` / `mstn_ohl_street_rehab.py` process that exact `bridgeId` with `AUTO_SAVE = False` and `category: "MCP"` Ledger logging.

---

### Edge Cases

- **Static `vite preview` / Offline `/api/*` Routing:** `firebase.json` rewrites `/api/dragon/**` and `/api/itwin/**` only on Firebase Hosting; locally, Vite returns `200 text/html` (`index.html`) or 404. `dragonClient.ts` MUST check `response.headers.get("content-type")?.includes("application/json")` and handle non-JSON responses silently via deterministic local fallback—emitting `0` console errors and `0` failed requests.
- **Firestore Security Rules (`firestore.rules`):** `firestore.rules` restricts `mcpJobs.status` to `['queued', 'running', 'completed', 'failed', 'dry-run']`. Local `"awaiting_human_review"` staging stays client-side until human approval, which writes `status: "queued"` + `humanReviewRequired: true, humanApproved: true, autoSaved: false` to Firestore.
- **Empty Firestore Subcollections on Bridge Switch:** When switching bridges in `firebase` mode, `subscribeLedger` and `subscribeMcpJobs` MUST reset/re-seed state cleanly on `snap.empty` rather than retaining the previous bridge's entries.
- **Off-System vs. NHS H.R. 8870 Truthfulness:** `000000000026334` (Ohl St) and `000000000022452` (W. Wash St) are `offSystemBridge: true` (`20% Off-System Set-Aside + STAG`); `000000000002394` (Blvd of the Allies) and `000000000009967` (Rt 30 By-Pass) are `offSystemBridge: false` (`FY2027–2031 NHS Formula + STAG`, 80/20 split). Both `web/` and `functions/` MUST enforce this distinction.

## Requirements

### Functional Requirements

- **FR-001 (`PRD-001`, `PRD-006`, `PRD-018`)**: Interactive `The Ledger` / `#10 Shepherd` center hub, clickable clockwise handoffs `01`–`04`, non-blaming Metta `"HelpRequest"` Ledger composer, `diagnosticQuestion` + `rosterDetails` rendering, and lifted `selectedDsmLinkId` highlighting coupled Atlas dragons.
- **FR-002 (`PRD-002`, `PRD-011`, `PRD-012`)**: Chunked 3-sub-tab `InspectorAside` (`Decision` | `Dragon` | `Tools & Ledger`) + 1-line **Next Calm Step** strip, **#11 Zen 4-Step Circular Flow Quest (`Flow X/4`)**, high-signal Ledger filter (`High Signal` | `All`), zero `.slice()` mid-word truncation, preserved active tab on bridge switch, and `1280x800` Tab 2/Tab 3 layout fixes (non-overlapping DSM nodes, contained `.ledger-shepherd-tag`, unclipped CCPM/Scorecard).
- **FR-003 (`PRD-003`, `PRD-010`, `PRD-013`, `PRD-014`)**: Per-bridge hydration of `channelRating`, `scourRating`, `waterwayClosureYear/Detail`, and `featureIntersected`; per-bridge CCPM Fever Chart + 3 `feedingChains` + `activeConstraint`; per-bridge Incentive Alignment Shared Scorecard; pure `dsmAnalysis.ts` SCC clusters, 1-hop sequence impact, and DMM Work-vs-Org table; and Ignis-Flow LRM / masked-decay `"Route Spec & Focus 3D"` action.
- **FR-004 (`PRD-004`, `PRD-009`)**: `02 Aetherwing` 4-beat Narrative Brief + Coherence/Fidelity audit, Ignis-Terra 3 Regenerative Gates + 4-Voice Debate, WorldBuilder 2026-vs-2045 World Clash / Protagonist lens, CesiumJS azimuth-aligned 2026-vs-2045 corridor ribbons, clickable 44 PA Poor markers, bridge-specific `cesium.camera` presets, and optional `/api/itwin/mesh-export/tileset` `Cesium3DTileset` loading.
- **FR-005 (`PRD-005`, `PRD-008`, `PRD-015`, `PRD-016`, `PRD-017`)**: Live **"Ask Toolsmith"** query composer + declarative `ToolsmithQuerySpec` & `Cesium3DTileStyle` evaluator; live `/api/dragon/orchestrate` + `/api/itwin/health` client with offline deterministic fallback; explicit Human Judgment Gates (Scenario B sign-off & `mcpJobs` `awaiting_human_review` → `queued`); Firestore `createdAt`/`timestamp` alignment + `enqueueMcpJob`; expanded `dragonOrchestrate.ts` (`#1`–`#14`, `offSystemBridge` branching, 3 Gates + 4 Voices); and multi-bridge parameterized `local-mcp-bridge/` (`bridge-daemon.mjs`, `mstn_ohl_street_rehab.py`).

## Success Criteria

- **SC-001**: `web/` (`1.1.0`) and `functions/` (`1.1.0`) build cleanly with exit code `0` (`npm run build`), and `local-mcp-bridge/` passes `--dry-run --once` across bridge IDs.
- **SC-002**: Live browser verification at `1280x800` across all 3 tabs and all 4 bridges confirms `0` console errors, `0` page errors, `0` failed network requests, non-overlapping Tab 2 DSM tethers & `.ledger-shepherd-tag`, unclipped Tab 3 CCPM/Scorecard, non-scrolling chunked `InspectorAside`, and active WebGL CesiumJS canvas.
- **SC-003**: Static audit confirms `0` StrataKit forbidden patterns (`tailwind`, `shadcn`, `bootstrap`, `itwinui`, `@stratakit/bricks`, `@mui/icons-material`, `sx=`, `component=`) and `0` client-side secrets.
- **SC-004**: Every `PRD-001`–`PRD-006` and `PRD-008`–`PRD-018` requirement traces cleanly through `spec.md`, `plan.md`, and `tasks.md`.
