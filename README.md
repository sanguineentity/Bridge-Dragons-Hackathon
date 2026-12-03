# Bridge Dragons Hackathon — Flight of Dragons

Shared GitHub repository, **Spec-Driven Development (SDD)** workspace, and full-stack prototype for the **Flight of Dragons** hackathon team (**`bridge-dragons-hackathon`**).

- **Live App:** https://bridge-dragons-hackathon.web.app/
- **Repository:** https://github.com/sanguineentity/Bridge-Dragons-Hackathon
- **Framework:** Spec-Driven Development via Spec Kit ([`.specify/`](.specify/), [`.github/skills/speckit-*`](.github/skills/), and [`AGENTS.md`](AGENTS.md))
- **Status (`2026-12-03`):** **`PRD.md` `Ready` (Version `1.1`)** — active vertical slice `002-dragon-flight-v1-1` ([`specs/002-dragon-flight-v1-1/`](specs/002-dragon-flight-v1-1/)) building on baseline MVP `001-dragon-atlas-simulator` ([`specs/001-dragon-atlas-simulator/`](specs/001-dragon-atlas-simulator/)), with [`.specify/memory/constitution.md`](.specify/memory/constitution.md) ratified (`v1.0.0`).

---

## Project Vision & Confirmed v1.1 Architecture

- **North Star:** Transition construction and infrastructure from the **Information Age** to the **Imagination Age** by unleashing a coordinated **Flight of Dragons** that keeps humans in **flow state** via the **Five Rights** (Right Information, Right Decisions, Right Sequence, Right Level of Detail, Right Time), **Circular Information Flow**, and **Quality at the Source** (see [`Charlie_Voice_Notes_Dragon_Analysis.md`](Charlie_Voice_Notes_Dragon_Analysis.md)).
- **Core Prototype — Ideation-to-Programming Decision Simulator:** Unifies **[H.R. 8870 (119th Congress — BUILD America 250 Act)](https://www.congress.gov/bill/119th-congress/house-bill/8870)** (introduced `05/19/2026`, reported `62–2`, ~$9.2B/yr FY2027–2031 bridge formula + STAG discretionary grants + **20% off-system bridge set-aside**) with **FHWA SNBI / NBE** condition data (`B.C.12`, `B.C.13`, `channelRating`, `scourRating`, `CS1`–`CS4`) across 4 real Pennsylvania bridges, weighing **Financing, Constructability, Utility, and Need**.
- **Confirmed v1.1 Stack (`web/` + `functions/` + `local-mcp-bridge/` + `firebase.json`):**
  1. **Web Command Stage (`web/` — StrataKit Viewer Shell + `CesiumJS cesium@^1.148.1`):** Semantic StrataKit shell (`<header>`, `<nav>`, `<main>`, `<aside>`) styled with Figma **Atlas Dark + Relay** tokens (`intake/design/figma-tokens.css`), 4-bridge CesiumJS 3D fly-to & tailored structural archetypes, 2026-vs-2045 living-place corridor ribbons, flyable 44 PA Poor markers, optional iTwin Mesh Export `Cesium3DTileset`, live *"Ask Toolsmith"* `ToolsmithQuerySpec` + `Cesium3DTileStyle` filtering, Two-Layer Figma Dragon Atlas + 6 non-overlapping orbital DSM tethers + Tarjan SCC/DMM analysis, per-bridge **CCPM Fever Chart**, full-text **Incentive Alignment Shared Scorecard**, **Zen 4-Step Flow Quest (`Flow X/4`)**, and calm 3-chunk `InspectorAside` (`Decision` | `Dragon` | `Tools & Ledger`).
  2. **Cloud Control Plane (`functions/`, `firebase.json`, `firestore.rules`, `storage.rules` — `bridge-dragons-hackathon` Blaze):** Firebase Hosting (`web/dist`), Cloud Firestore (`bridges/{bridgeId}`, `ledger` with `timestamp` + `createdAt`, `mcpJobs` via `enqueueMcpJob`, with `"Local Seeded Ledger"` offline fallback), Cloud Functions 2nd Gen (`itwinProxy` for Bentley `client_credentials` + Mesh Export 1-hr SAS renewal, `dragonOrchestrate` on `nodejs22` covering all 14 Master Roster lenses, 3 Regenerative Gates, and 4-Voice Debate), and Firebase Storage (`assets/**`, `models/**`).
  3. **CAD / AI Modeler (`local-mcp-bridge/` → `MicroStation 2026.2+` MCP):** Local Windows Workstation Bridge listening to Firestore `mcpJobs` across all 4 PA bridges (`--all-bridges` + `--bridge=<id>`) and driving bridge-parameterized **MicroStation `2026.2+` (`copilot mcpstart`)** via `mstn_ohl_street_rehab.py` (`AUTO_SAVE = False`, `DgnFile.DoSaveTo` backup, `humanReviewRequired: true`, with `--dry-run --once` fallback).

---

## Summary of Changes by Release

> *Newest release appears first. Append future release blocks directly above the previous release.*

### Version 1.1 — 2026-12-03 (14-Dragon Swarm Review & Upgrade — Slice `002-dragon-flight-v1-1`)

Synthesized from the **14-Dragon `/swarm` review** (`#1`–`#14` from `Dragon_List_v1.md`) and **`1280x800` live site audit** staged in [`intake/reviews/2026-12-03-dragon-flight-v1-1-review.md`](intake/reviews/2026-12-03-dragon-flight-v1-1-review.md) and traced through [`specs/002-dragon-flight-v1-1/`](specs/002-dragon-flight-v1-1/):

1. **Multi-Bridge Telemetry, Zen Quest & SNBI Watershed/Scour Provenance:**
   - Bound **#9 CCPM Fever Chart**, **3 per-bridge `feedingChains`**, **`activeConstraint`**, full-text **#8 Incentive Alignment Shared Scorecard** (removing 32-char `.slice()` truncation), and **#11 Zen 4-Step Circular Flow Quest (`Flow X/4`)** dynamically across all 4 PA bridges in `intake/design/dragon-topology-v1.json`, `web/src/data/mockData.ts`, and `DsmMatrixAndMcpView.tsx`.
   - Hydrated SNBI watershed and scour fields (`channelRating`, `scourRating`, `waterwayClosureYear`, `waterwayClosureDetail`, and `featureIntersected`) across `web/src/types.ts`, `functions/src/bridgeData.ts`, `InspectorAside.tsx`, and `dragonOrchestrate.ts`.
2. **`1280x800` StrataKit Shell Polish, Chunked Inspector & Interactive Atlas Controls:**
   - Refactored `InspectorAside.tsx` into 3 calm sub-tabs (**`Decision` | `Dragon` | `Tools & Ledger`**) under a 1-line **Next Calm Step** prompt (`App.tsx`, `app.css`), eliminating `1280x800` scroll overload and mid-word `.slice()` truncation while preserving the active view tab on bridge switches.
   - Repositioned the 6 Layer-2 orbital **DSM Tethers** outside `.atlas-card-*` bounds and sized `.ledger-shepherd-tag` cleanly inside `.ledger-hub` (`DragonAtlasTopology.tsx`), fitted Tab 3 `.dsm-mcp-grid` cleanly at `1280x800`, and made **`Shepherd #10` (`.ledger-hub`)** and clockwise handoffs **`01`–`04`** interactive `<button>` controls.
3. **CesiumJS 2026-vs-2045 Corridors, Flyable PA Markers, iTwin 3D Tiles & Live Toolsmith:**
   - Added azimuth-aligned **2026-vs-2045 living-place corridor ribbons** (`Shenango River`, `CSX RR & Bike Trail`, `NCIR / ISS Railroad`, `West Br. Brandywine Creek`), clickable/flyable **44 PA Poor markers** (`onSelectRemoteBridge`), and optional `/api/itwin/mesh-export/tileset` **`Cesium3DTileset`** streaming in `CesiumBridgeStage.tsx`.
   - Built a live ***"Ask Toolsmith"*** natural-language query engine (`ToolsmithQuerySpec` + dynamic **`Cesium3DTileStyle`** expression builder) in `dragonClient.ts`, `InspectorAside.tsx`, and `CesiumBridgeStage.tsx`, including a `+2.9°C Watershed & Thermal Stress` filter.
4. **Closed-Loop `/api/dragon/orchestrate`, Tarjan SCC/DMM, Metta Trust, Human Sovereignty & Multi-Bridge MCP:**
   - Wired `web/src/services/dragonClient.ts` to `POST /api/dragon/orchestrate` and `GET /api/itwin/health` (with `content-type: application/json` guarding and zero-error offline fallback) and expanded `functions/src/dragonOrchestrate.ts` across **all 14 Master Roster lenses** (`normalizeDragonId`), truthful **`offSystemBridge` vs. NHS+STAG** funding branching, **Ignis-Terra 3 Regenerative Gates + 4-Voice Debate**, and **Storytelling Coherence/Fidelity** checks.
   - Added pure deterministic **Tarjan SCC clusters**, 1-hop sequence impact, and **DMM Work-vs-Org Alignment Table** in `web/src/utils/dsmAnalysis.ts`, **Metta non-blaming `"HelpRequest"`** Ledger composer + `High Signal` | `All` filtering, explicit **Human Sovereignty Sign-Off Gates** (Scenario B sign-off & `mcpJobs` `awaiting_human_review` → human approve), Firestore `timestamp`/`createdAt` & `enqueueMcpJob` alignment (`firebaseLedger.ts`), and 4-bridge parameterized `local-mcp-bridge/` (`bridge-daemon.mjs --all-bridges`, `mstn_ohl_street_rehab.py`).

### Version 1.0 — 2026-12-03 ("Pencils Down" Baseline MVP — Slice `001-dragon-atlas-simulator`)

- **SDD Governance Baseline:** Ratified canonical [`PRD.md`](PRD.md) v1.0 (`PRD-001`–`PRD-006`, `PRD-008`–`PRD-018`; `PRD-007` `Later`) and [`.specify/memory/constitution.md`](.specify/memory/constitution.md) (`v1.0.0`), establishing slice [`specs/001-dragon-atlas-simulator/`](specs/001-dragon-atlas-simulator/).
- **Web Stage (`web/`):** Built the StrataKit Viewer Shell + **CesiumJS `1.148.1`** web command stage (superseding UE5), integrating 4 PA SNBI/NBE candidate bridges + 44 PA Poor markers (`hero-bridge-snbi.json`, `pa-poor-bridges-sample.geojson`), the Two-Layer Figma Dragon Atlas (`dragon-topology-v1.json`), and the 6x6 DSM matrix.
- **Cloud Control Plane & Local CAD Bridge:** Provisioned **Firebase Blaze (`bridge-dragons-hackathon`)** Hosting, Firestore (`The Ledger` + `mcpJobs`), Storage, and 2nd Gen Cloud Functions (`itwinProxy`, `dragonOrchestrate`), paired with the Windows **MicroStation `2026.2+` MCP** bridge (`local-mcp-bridge/`).

---

## 4 Canonical PA Candidate Bridges (`intake/datasets/hero-bridge-snbi.json`)

Joined from [`PA26.geojson`](intake/datasets/PA26.geojson), [`Selected_Bridges_December_03_2026_12_59_02.txt`](intake/datasets/Selected_Bridges_December_03_2026_12_59_02.txt), and [`NBEExport_December_03_2026_01_00_47.txt`](intake/datasets/NBEExport_December_03_2026_01_00_47.txt) (plus 44 PA Poor bridges in [`pa-poor-bridges-sample.geojson`](intake/datasets/pa-poor-bridges-sample.geojson)):

1. **`000000000026334` — Ohl Street over Shenango River** *(Primary Hero — `thru-truss`)*: Greenville Borough, Mercer County, PA (`41.400128, -80.390519`); `L01` County **Off-System**, built `1909`, `255.9 ft`, `2` spans, `3,024` ADT (`2 mi` detour); `B.C.12=Poor`, `B.C.13=1`, Closed `C` for **17 years** since `2009-06-01`, **2025 Shenango River boating closure**, slated for **`$500k–$1M` permanent demolition**; `[120]` Steel Truss `40% CS4 / 20% CS3` (`HI=33.4`), `[152]` Floor Beam `21% CS4 / 78% CS3` (`HI=25.76`); `$4.2M` rehab (`$840k` local match, `8 mo`) vs. `$11.8M` replacement / `$15.4M` Year-5 deferred failure cost.
2. **`000000000002394` — Blvd of the Allies (Charles Anderson Memorial Bridge)** *(`deck-arch`)*: Pittsburgh, Allegheny County, PA (`40.434506, -79.949767`); `L03` Municipal NHS Arterial, built `1938`, `779.9 ft`, `3` spans, `21,211` ADT (`1,060` trucks); `B.C.13=1`, emergency-closed `C` on `2023-02-01`, reactive TIP bump delayed to `2028`; `[302]` Compression Joint Seal `HI=13.86`, `[311]`/`[313]` Bearings `100% CS3` (`HI=33`), `[141]` Steel Arch `4% CS4 / 31% CS3` (`HI=66.43`); `$26.5M` rehab (`$5.3M` local match, `24 mo`) vs. `$68M` replacement / `$82M` deferred.
3. **`000000000022452` — West Washington St over NCIR / ISS Railroad** *(`steel-girder`)*: New Castle, Lawrence County, PA (`40.999825, -80.351736`); `L03` Municipal **Off-System**, built `1924`, `73.2 ft`, `1` span, `7,349` ADT (`4 mi` detour); `B.C.13=4`, Load Posted `PP-T` since `2013-09-06`; `94% CS1` concrete deck (`HI=98.02`) hiding `[107]` Steel Girder `37% CS4 / 62% CS3` (`HI=20.57`); `$2.1M` rehab (`$420k` local match, `6 mo`) vs. `$5.9M` replacement / `$7.8M` deferred.
4. **`000000000009967` — Route 30 By-Pass over West Br. Brandywine Creek** *(`concrete-pier-girder`)*: Coatesville, Chester County, PA (`40.000592, -75.824289`); `S01` State Highway NHS, built `1963`, `253.9 ft`, `4` spans, `30,490` ADT (`2,744` trucks, `7 mi` detour); `B.C.13=4`, Load Posted `PO`; `[205]` Reinforced Concrete Column `44% CS4 / 55% CS3` (`HI=18.33`), `[234]` Pier Cap `15% CS4 / 42% CS3` (`HI=54.56`) under `99% CS1` prestressed girders & deck; `$6.4M` rehab (`$1.28M` local match, `10 mo`) vs. `$19.5M` replacement / `$26.2M` deferred.

---

## Master Dragon Roster (`intake/dragons/Dragon_List_v1.md` — 15 Entries)

Unified in [`intake/design/dragon-topology-v1.json`](intake/design/dragon-topology-v1.json) onto the 4 Figma Atlas stakeholders (**`01 Emberwatch`**, **`02 Aetherwing`**, **`03 Ironmaw`**, **`04 Verdantcoil`**) + **`The Ledger`** hub:

| # | Dragon | Status | Lineage / Mentor | Atlas / System Role |
| --- | --- | --- | --- | --- |
| **1** | **Ignis-Flow** | Forged | 4-Agent Construction Flow Swarm | `03 Ironmaw` — Invisible flow & frozen-decision detector (`PRD-001`–`PRD-003`) |
| **2** | **Ignis-Terra** | Forged | Living Systems / 4-Voice Debate | `02 Aetherwing` — Net Positive, 2045 Good Ancestor & Human Sovereignty gates |
| **3** | **Regenerative Future** *(formerly Bioregional +2.9°C)* | Anchored | Chris Luebkeman (*[y]our 2040*) | `01 Emberwatch` — Living-place & +2.9°C bioregional resilience |
| **4** | **The Metta Dragon** | Forged | Elisa Lopez Hernandez (*Metta Lean*) | `01 Emberwatch` — Psychological safety & relational flow (`PRD-001`, `PRD-006`) |
| **5** | **The WorldBuilder Dragon** | Forged | Romulo Bertoya / Alex McDowell | `03 Ironmaw` — Shared 2040–2050 3D CesiumJS + iTwin prototyping (`PRD-009`) |
| **6** | **Storytelling / Narrative Paradigm** | Forged | Charlie Dunn / Walter Fisher | `02 Aetherwing` — Narrative Coherence & Fidelity sense-maker (`PRD-004`, `PRD-011`) |
| **7** | **The Enlightenment Dragon** | Forged | Brey Tucker / Fred Brooks | `02 Aetherwing` — Essential vs. accidental complexity & mission clarity (`PRD-001`, `PRD-002`) |
| **8** | **The Incentive Alignment Dragon** | Forged | Clark Ellis | `02 Aetherwing` — Commercial alignment & shared-scorecard guardian (`PRD-001`, `PRD-011`) |
| **9** | **Critical Chain (CCPM) Dragon** | Forged | Clark Ellis (CCPM & TOC) | `03 Ironmaw` — Fever Chart buffer burn & constraint relief (`PRD-001`, `PRD-011`) |
| **10** | **The Shepherd Dragon** | Forged | Jingchao Feng | `The Ledger` — Real-time API/MCP integration & stuck-decision watchdog (`PRD-008`, `PRD-017`) |
| **11** | **The Zen Dragon** | Forged | Eloise Yalovitser | `01 Emberwatch` — Calm right-sized pacing & craft-honoring flow milestones (`PRD-002`, `PRD-011`, `PRD-012`) |
| **12** | **DSM Dragon** | Concept Defined | DSM & DMM Methodology | `04 Verdantcoil` — Deterministic 6x6 dependency & org alignment engine (`PRD-001`, `PRD-007`) |
| **13** | **Real-Time Toolsmith** | Proposed | Charlie Dunn | `03 Ironmaw` — Live bespoke CesiumJS filters & MicroStation MCP Python tools (`PRD-005`, `PRD-008`) |
| **14** | **Cognitive Bandwidth / Smart Thinking** | Seeded Candidate | Art Markman | `04 Verdantcoil` — Working-memory & human-AI judgment guardrail (`PRD-002`, `PRD-012`) |
| **15** | **Proactive Spec & Early-Design Routing** | Inferred *(Folded into #1)* | Charlie Dunn (*Cleanroom Piping*) | Folded into `#1 Ignis-Flow` — Early spec dot detection & routing (`PRD-003`) |

---

## Local Run & Firebase Deploy Commands

```powershell
# Windows PowerShell: prepend Node/Git to PATH and invoke .cmd/.exe directly
$env:PATH = "C:\Program Files\nodejs;C:\Program Files\Git\cmd;$env:PATH"

# 1. Run & build Web App (StrataKit Viewer Shell + CesiumJS)
cd web
& "C:\Program Files\nodejs\npm.cmd" install
& "C:\Program Files\nodejs\npm.cmd" run dev      # Dev server
& "C:\Program Files\nodejs\npm.cmd" run build    # Production bundle -> web/dist/
& "C:\Program Files\nodejs\npx.cmd" vite preview --port 4173 --host 127.0.0.1

# 2. Build Firebase Cloud Functions (2nd Gen)
cd ..\functions
& "C:\Program Files\nodejs\npm.cmd" install
& "C:\Program Files\nodejs\npm.cmd" run build

# 3. Run Local MicroStation MCP Bridge (Windows MicroStation 2026.2+ or dry-run)
cd ..\local-mcp-bridge
& "C:\Program Files\nodejs\npm.cmd" install
& "C:\Program Files\nodejs\npm.cmd" run dry-run  # Safe offline/fallback test
# & "C:\Program Files\nodejs\npm.cmd" start      # Live Firestore mcpJobs <-> copilot mcpstart

# 4. Deploy to Firebase Blaze (bridge-dragons-hackathon)
cd ..
& "C:\Program Files\nodejs\npx.cmd" --yes firebase-tools@latest deploy --only hosting,firestore:rules,storage,functions --project bridge-dragons-hackathon
```

*(Copy `.env.example` to `.env` locally for optional `VITE_FIREBASE_*` live Firestore sync; never commit `.env`, service account keys, `node_modules/`, `dist/`, `.firebase/`, or `*.tsbuildinfo`.)*

---

## Repository Map

| Path | Role |
| --- | --- |
| [`PRD.md`](PRD.md) | Canonical Product Requirements Document (`Ready`, Version 1.1, `PRD-001`–`PRD-018`) |
| [`.specify/memory/constitution.md`](.specify/memory/constitution.md) | Ratified Flight of Dragons Constitution (`v1.0.0`) |
| [`specs/002-dragon-flight-v1-1/`](specs/002-dragon-flight-v1-1/) | Version 1.1 feature specification (`spec.md`), plan (`plan.md`), and task breakdown (`tasks.md`) |
| [`specs/001-dragon-atlas-simulator/`](specs/001-dragon-atlas-simulator/) | Baseline v1.0 feature specification (`spec.md`), plan (`plan.md`), and task breakdown (`tasks.md`) |
| [`web/`](web/) | Production StrataKit Viewer Shell + CesiumJS (`cesium@^1.148.1`) web app |
| [`functions/`](functions/) | Firebase Cloud Functions 2nd Gen (`itwinProxy`, `dragonOrchestrate`) |
| [`local-mcp-bridge/`](local-mcp-bridge/) | Local Windows Workstation Bridge for MicroStation `2026.2+` MCP (`copilot mcpstart`) |
| [`firebase.json`](firebase.json) & [`.firebaserc`](.firebaserc) | `bridge-dragons-hackathon` Hosting, Firestore, Storage, and Functions configuration |
| [`intake/`](intake/) | Staged PA datasets (`hero-bridge-snbi.json`, `pa-poor-bridges-sample.geojson`), Figma tokens/assets, Master Dragon Roster, stack research, and [`intake/reviews/2026-12-03-dragon-flight-v1-1-review.md`](intake/reviews/2026-12-03-dragon-flight-v1-1-review.md) |
| [`AGENTS.md`](AGENTS.md) | SDD governance & traceability rules |
