# The Dragon Atlas — Flight of Dragons Web App (`web/`)

Production Firebase Hosting web client for **Flight of Dragons (`PRD-001`–`PRD-018`)**, unifying **Bentley StrataKit**, **CesiumJS (`cesium@^1.148.1`)**, the **13-Dragon Flight Atlas (`dragon-topology-v1.json`)**, **6-Dragon DSM Tethers & CCPM Fever Chart**, and **FHWA SNBI / NBE** data across 4 Pennsylvania candidate bridges (`intake/datasets/hero-bridge-snbi.json`).

## Features

- **4-Bridge Masthead Selector & Tailored 3D CesiumJS Geometry:**
  - `000000000026334` — Ohl Street over Shenango River (`thru-truss`)
  - `000000000002394` — Blvd of the Allies / Charles Anderson (`deck-arch`)
  - `000000000022452` — West Washington St (`steel-girder`)
  - `000000000009967` — Route 30 By-Pass Coatesville (`concrete-pier-girder`)
- **Full 13-Dragon Atlas + 6 DSM Tethers:**
  - 4 Atlas stakeholder cards (`Emberwatch`, `Aetherwing`, `Ironmaw`, `Verdantcoil`) mapped to all Master Roster dragons (`Regenerative Future`, `Metta`, `Zen`, `Storytelling`, `Enlightenment`, `Incentive Alignment`, `Ignis-Terra`, `Ignis-Flow`, `Critical Chain CCPM`, `WorldBuilder`, `Real-Time Toolsmith`, `DSM Dragon`, `Cognitive Bandwidth`) + **Shepherd (#10)** live API/MCP watchdog on **The Ledger**.
- **DSM Scholar Matrix, CCPM Fever Chart & MicroStation MCP Queue:**
  - Interactive 6×6 DSM Matrix (*Row receives required input from Column*), **Critical Chain (CCPM)** Buffer Burn vs. Progress Fever Chart, **Incentive Alignment** Shared Scorecard, and `mcpJobs` + `copilot mcpstart` Python preview.
- **Optional Live Firebase Firestore Ledger Sync (`src/services/firebaseLedger.ts`):**
  - Connects to `bridges/{bridgeId}/{ledger,mcpJobs}` when `VITE_FIREBASE_API_KEY` & `VITE_FIREBASE_PROJECT_ID` are provided; seamlessly runs in `"Local Seeded Ledger"` mode when unset or offline.

## Setup & Build (Windows PowerShell)

```powershell
$env:PATH = "C:\Program Files\nodejs;C:\Program Files\Git\cmd;$env:PATH"
Set-Location "web"
& "C:\Program Files\nodejs\npm.cmd" install
& "C:\Program Files\nodejs\npm.cmd" run build
& "C:\Program Files\nodejs\npx.cmd" vite preview --port 4173 --host 127.0.0.1
```
