# Implementation Plan: Flight of Dragons — Dragon Atlas & H.R. 8870 Bridge Decision Simulator

**Branch**: `001-dragon-atlas-simulator` | **Date**: 2026-12-03 | **Spec**: [`spec.md`](spec.md)  
**Input**: Feature specification from [`specs/001-dragon-atlas-simulator/spec.md`](spec.md) and [`PRD.md`](../../PRD.md) (`Ready`, Version 1.0)

## Summary

Deliver the integrated **Flight of Dragons** vertical slice combining:
1. **`web/`** — A **StrataKit Viewer Shell** (`@stratakit/foundations`, `@stratakit/mui`, `@stratakit/icons`, `@mui/material@^9.5.0`) + **CesiumJS (`cesium@^1.148.1`)** single-page application styled with Figma **Atlas Dark + Relay** tokens, supporting a 4-bridge PA selector (`000000000026334` Ohl St, `000000000002394` Blvd of the Allies, `000000000022452` West Washington St, `000000000009967` Route 30 By-Pass), dynamic 3D archetype & `Cesium3DTileStyle` Scenario A/B + Toolsmith filtering, the **Two-Layer Dragon Atlas** (`01 Emberwatch`..`04 Verdantcoil`, `The Ledger` + `#10 Shepherd`, 6 DSM tethers, all mapped Master Roster dragons `#1`–`#14`), **CCPM Fever Chart**, **Incentive Alignment Shared Scorecard**, **Zen Flow Milestones**, and optional Firestore live sync (`"Local Seeded Ledger"` fallback).
2. **`functions/` & Firebase Config** — **`bridge-dragons-hackathon` (Firebase Blaze)** hosting `web/dist`, Firestore (`firestore.rules`, `firestore.indexes.json`), Storage (`storage.rules`), and Cloud Functions 2nd Gen (`itwinProxy` for Bentley iTwin `client_credentials` + Mesh Export SAS renewal, `dragonOrchestrate` for grounded AI Dragon orchestration).
3. **`local-mcp-bridge/`** — Local Windows Workstation Bridge polling/listening to Firestore `mcpJobs` and invoking **MicroStation `2026.2+` MCP (`copilot mcpstart`)** with `mstn_ohl_street_rehab.py` (plus `--dry-run --once` fallback).

## Technical Context

**Language/Version**: TypeScript `5.x` / React `19` (`web/`), TypeScript `5.7` / Node.js `22` (`functions/`), Node.js ESM `>=20` + MicroStation Python (`local-mcp-bridge/`)  
**Primary Dependencies**: `@stratakit/foundations@^1.2.1`, `@stratakit/mui@^1.4.1`, `@stratakit/icons@^1.1.0`, `@mui/material@^9.5.0`, `cesium@^1.148.1`, `firebase@^11.0.0`, `firebase-admin@^13.0.0`, `firebase-functions@^6.0.0`, `vite@^6.2.0`, `vite-plugin-static-copy@^2.3.0`  
**Storage**: Cloud Firestore (`bridges/{bridgeId}/ledger`, `mcpJobs`), Firebase Storage (`assets/**`, `models/**`), canonical static JSON/GeoJSON (`intake/datasets/hero-bridge-snbi.json`, `pa-poor-bridges-sample.geojson`, `intake/design/dragon-topology-v1.json`)  
**Testing**: `tsc -b && vite build` (`web/`), `tsc` (`functions/`), `node bridge-daemon.mjs --dry-run --once` (`local-mcp-bridge/`), Playwright `1280x800` WebGL browser verification  
**Target Platform**: Modern evergreen browsers (Firebase Hosting static + Cloud Functions 2nd Gen) & Windows 11 workstation for MicroStation `2026.2+` MCP  
**Project Type**: Hybrid web application + serverless Firebase Functions + local workstation bridge  
**Performance Goals**: Interactive 60 fps CesiumJS camera fly-to & recoloring; zero blocking load via `<Backdrop>`; `<150 KB` regional GeoJSON (`pa-poor-bridges-sample.geojson` = ~28.7 KB)  
**Constraints**: Zero UE5 dependencies; zero Bentley secrets in `VITE_*`; OSM imagery capped at `maximumLevel: 19`; StrataKit-only UI components (no Tailwind/shadcn/Bootstrap/iTwinUI/`@stratakit/bricks`/`@mui/icons-material`/`sx=`/`component=`)  
**Scale/Scope**: 4 full PA bridge candidates + 44 PA Poor bridge markers, 15 Master Roster entries (14 named + 1 folded), 6 DSM nodes / 12 typed tethers, 17 traced `PRD-###` requirements (`PRD-001`–`PRD-006`, `PRD-008`–`PRD-018`)

## Constitution Check

*GATE: Checked against [`.specify/memory/constitution.md`](../../.specify/memory/constitution.md) (`v1.0.0`).*

- **Principle I (Circular Flow & Five Rights):** PASS — Layer 1 clockwise handoffs (`01 Signals` → `04 Lessons`) + `The Ledger` circularly feed all views; Zen pacing and Enlightenment filtering avoid info overload.
- **Principle II (Quality at the Source & Verifiable Provenance):** PASS — All coordinates, NBE element percentages, costs, and policy history derive directly from `hero-bridge-snbi.json` and `pa-poor-bridges-sample.geojson`, logged with timestamps in `The Ledger`.
- **Principle III (StrataKit + CesiumJS Unified Viewer Shell):** PASS — `web/` uses `<Root>`, semantic `<header>/<nav>/<main>/<aside>`, confined `<Backdrop>`, `@stratakit/*` + `@mui/material@^9.5.0` + `cesium@^1.148.1`, and `figma-tokens.css` with paired line styles.
- **Principle IV (Secure Firebase Blaze Proxy & Safe MicroStation MCP):** PASS — Bentley OAuth & Mesh Export SAS renewal live in `functions/src/itwinProxy.ts`; `web/` gracefully falls back to `"Local Seeded Ledger"` when `VITE_FIREBASE_*` is unset; `local-mcp-bridge/` includes `--dry-run` safe fallback.
- **Principle V (Spec-Driven Traceability & Human Sovereignty):** PASS — Root `PRD.md` is `Ready`, `.specify/memory/constitution.md` is `v1.0.0`, `.specify/feature.json` tracks `001-dragon-atlas-simulator`, and human operators control Scenario A/B and CAD dispatch choices.

## Project Structure

### Documentation (this feature)

```text
specs/001-dragon-atlas-simulator/
├── spec.md              # Feature specification tracing PRD-001..PRD-018
├── plan.md              # This technical implementation plan
└── tasks.md             # Dependency-ordered task list (completed slice)
```

### Source Code (repository root)

```text
.firebaserc                              # Default project: bridge-dragons-hackathon
firebase.json                            # Hosting (web/dist), rewrites (/api/itwin/**, /api/dragon/**), Firestore, Storage, Functions
firestore.rules                          # Read access + field validation for ledger & mcpJobs
firestore.indexes.json                   # Firestore composite/collection indexes
storage.rules                            # Public read on assets/** and models/**; deny unauth arbitrary writes
.env.example                             # Documented optional VITE_FIREBASE_* and server-only ITWIN_* env vars
.github/workflows/firebase-hosting.yml   # CI build & Firebase Hosting deploy workflow

web/                                     # StrataKit Viewer Shell + CesiumJS SPA (promoted from intake/design/concept-v1/)
├── index.html                           # Inline gold star SVG favicon + title
├── package.json                         # @stratakit/*, @mui/material@^9.5.0, cesium@^1.148.1, firebase@^11.0.0
├── vite.config.ts                       # Cesium static asset copy (Assets, ThirdParty, Widgets, Workers) + assetsInlineLimit: 0
└── src/
    ├── main.tsx                         # StrataKit <Root> wrapper
    ├── App.tsx                          # Viewer Shell (<header>,<nav>,<main>,<aside>), 4-Bridge selector, Scenario A/B, Toolsmith
    ├── types.ts                         # Typed contracts for 4 bridges, 13+ dragons, CCPM Fever Chart, Incentive Alignment
    ├── data/mockData.ts                 # Canonical loader over hero-bridge-snbi.json, pa-poor-bridges-sample.geojson, dragon-topology-v1.json
    ├── services/firebaseLedger.ts       # Optional Firestore onSnapshot sync with "Local Seeded Ledger" fallback
    ├── components/
    │   ├── CesiumBridgeStage.tsx        # CesiumJS 3D globe, 4-bridge fly-to, archetype meshes, GeoJSON markers, CS4/Scenario restyling
    │   ├── DragonAtlasTopology.tsx      # Figma Layer 1 Dragon Atlas + Layer 2 6-DSM tethers + Shepherd #10 Ledger badge
    │   ├── DsmMatrixAndMcpView.tsx      # 6x6 DSM Matrix, CCPM Fever Chart, Incentive Alignment Scorecard, mcpJobs queue
    │   └── InspectorAside.tsx           # Right <aside> Scenario A/B KPIs, Narrative brief, Toolsmith chips & Persona Inspector
    └── styles/app.css                   # Atlas Dark + Relay CSS tokens & responsive 1280x800 layout

functions/                               # Firebase Cloud Functions (2nd Gen, nodejs22)
├── package.json
└── src/
    ├── index.ts                         # Exports itwinProxy and dragonOrchestrate
    ├── bridgeData.ts                    # Canonical PA bridge specs for server-side dragon context
    ├── itwinProxy.ts                    # Server-side Bentley client_credentials token cache & Mesh Export SAS renewal
    └── dragonOrchestrate.ts             # Grounded AI Dragon synthesis & Ledger orchestration endpoint

local-mcp-bridge/                        # Local Windows Workstation Bridge for MicroStation 2026.2+ MCP
├── package.json                         # start, dry-run, watch scripts
├── bridge-daemon.mjs                    # Firestore mcpJobs listener + safe MicroStation MCP / dry-run executor
├── mstn_ohl_street_rehab.py             # MicroStation Python script for CS3/CS4 color coding & conceptual rehab geometry
└── README.md                            # Windows setup, copilot mcpstart & fallback instructions
```

**Structure Decision**: Multi-component hybrid architecture (`web/` + `functions/` + `local-mcp-bridge/`) anchored at repository root and wired by `firebase.json` for **`bridge-dragons-hackathon`**.

## Local Verification & Deployment Commands

```powershell
# Prepend Node/Git on Windows PowerShell (use .cmd/.exe to bypass .ps1 ExecutionPolicy)
$env:PATH = "C:\Program Files\nodejs;C:\Program Files\Git\cmd;$env:PATH"

# 1. Build web/ (StrataKit + CesiumJS)
cd web
& "C:\Program Files\nodejs\npm.cmd" install
& "C:\Program Files\nodejs\npm.cmd" run build
& "C:\Program Files\nodejs\npx.cmd" vite preview --port 4173 --host 127.0.0.1

# 2. Build Cloud Functions (2nd Gen)
cd ..\functions
& "C:\Program Files\nodejs\npm.cmd" install
& "C:\Program Files\nodejs\npm.cmd" run build

# 3. Smoke-test Local MicroStation MCP Bridge (dry-run fallback)
cd ..\local-mcp-bridge
& "C:\Program Files\nodejs\npm.cmd" run dry-run

# 4. Deploy to Firebase Blaze (bridge-dragons-hackathon)
cd ..
& "C:\Program Files\nodejs\npx.cmd" --yes firebase-tools@latest deploy --only hosting,firestore:rules,storage,functions --project bridge-dragons-hackathon
```

## Complexity Tracking

No Constitution Check violations. No complexity exceptions required.
