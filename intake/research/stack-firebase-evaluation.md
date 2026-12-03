# Stack Research Brief: Evaluating Firebase for the Flight of Dragons Architecture

**Date:** 2026-12-03  
**Status:** v1.0 Architecture Baseline Confirmed (`PRD.md` = `Ready`, Pencils Down `2026-12-03`)  
**Target Scope:** MicroStation MCP + CesiumJS (`cesium@^1.148.1`) in StrataKit Viewer Shell + Bentley iTwin Platform + Firebase (`Bridge-Dragons-Hackathon`, Blaze) + Bridge Dataset + Two-Layer Figma Dragon Atlas + Narrative / Real-Time Toolsmith Dragons

---

## v1.0 Architecture Decision Update (`2026-12-03`)

> **Confirmed v1.0 Baseline (`Bridge-Dragons-Hackathon`):** The team has confirmed **Option A Hybrid (Firebase Blaze)** paired with **CesiumJS (`cesium@^1.148.1`) inside a StrataKit Viewer Shell** (replacing **Unreal Engine 5.6 + `itwin-unreal-plugin`**, which is now superseded/excluded) plus a **Local Windows Workstation Bridge** to **MicroStation 2026.2+ (`copilot mcpstart`)**.
>
> - **Firebase Blaze (`Bridge-Dragons-Hackathon`):**
>   - **Firebase Hosting:** Serves the unified **StrataKit Viewer Shell + CesiumJS + Figma Two-Layer Dragon Atlas** web app.
>   - **Cloud Firestore:** Hosts **`The Ledger`** (shared project record & handoff log) and the **`mcpJobs`** queue for workstation execution.
>   - **Cloud Functions (2nd Gen):** Hosts the secure Bentley iTwin `client_credentials` token proxy, **Mesh Export 3D Tiles SAS URL renewal** (1-hour expiry), and the **AI Dragon Orchestrator** (server-side LLM/Gemini & narrative synthesis).
>   - **Firebase Storage:** Stores exported `.glb` fast-loop meshes, DGN snapshots, and design/report artifacts.
> - **3D Visualization (`CesiumJS` replaces `UE5`):** Streams Bentley iTwin **Mesh Export 3D Tiles** (or fast-loop `.glb` models) over `PA26.geojson` / `pa-poor-bridges-sample.geojson` with dynamic `Cesium3DTileStyle` decay/rehab states—eliminating local GPU/Windows packaging constraints and `CesiumForUnreal` conflicts.
> - **Local Windows Workstation Bridge:** Thin Node.js/Python bridge listening to Firestore `mcpJobs` and driving **MicroStation 2026.2+ MCP (`copilot mcpstart`)** locally on Windows (with `microstation-headless` / `no-microstation-fallback` support).
> - *Note:* Sections §1–§6 below preserve the earlier `Pre-"Pencils Down"` research notes and Option A-Lite 3-hour fallback comparison for historical traceability.

---

## 1. Executive Verdict

> **3-Hour Hackathon Update (`2026-12-03`):** For **today's 3-hour demo**, **DO NOT** build Cloud Functions (Blaze), a live cloud-to-UE5 bridge, or live cloud iModel syncing. Use **Option A-Lite — Firebase Hosting (Free Spark Static-Only) + Local Windows Hero Workstation** (see **§6** below). Deploy a zero-billing static Web Companion (`hero-bridge-snbi.json` + Figma Dragon Connection map + H.R. 8870 4-KPI Simulator) to Firebase Hosting in under 5 minutes, while running **MicroStation 2026.2 MCP (`copilot mcpstart`)** and **Unreal Engine 5.6 (`itwin-unreal-plugin 0.1.28`)** 100% locally off the same canonical JSON.

**Firebase is a strong fit as the Cloud Control Plane, Circular Flow Event Bus, Web Visualization Host, and iTwin Backend Token Proxy — but it CANNOT host or directly drive MicroStation MCP or Unreal Engine 5.**

Because both **MicroStation MCP** and **Unreal Engine 5 + `itwin-unreal-plugin`** are strictly bound to a **local Windows desktop workstation**, mounting the entire project "on Firebase" requires a **Hybrid Architecture**:
- **Firebase Cloud Hub:** Hosts the web-based data visualization / dragon gamification UI, stores circular-flow state & dragon events in Firestore/Realtime DB, stores design snapshots/assets in Firebase Storage, and runs Cloud Functions as the secure iTwin token proxy + AI dragon orchestrator.
- **Local Windows Workstation Bridge:** A lightweight local Node.js or Python process running on the demo machine alongside MicroStation 2026.2+ and Unreal Engine 5.6 that bridges cloud events ↔ local MicroStation MCP ↔ local Unreal Engine WebSockets/HTTP.

If the team prioritizes **single-workstation demo reliability with zero cloud billing setup** over multi-device cloud sync, a **Local-First Workstation Orchestrator** (Option B below) is the main alternative to evaluate before "pencils down."

---

## 2. Hard Technical Constraints (Verified Against Domain Skills)

### 2.1 MicroStation MCP (`microstation-mcp-setup`, `microstation-mcp-safe-operations`)
- **Local Windows Session Only:** MicroStation MCP runs inside a live, open **MicroStation 2026.2 or later** desktop session on Windows (via Bentley Copilot update). A remote Firebase Cloud Function **cannot** connect to MicroStation MCP over the internet.
- **Sandbox & Discovery Rules:** The MicroStation Python environment blocks file and network access outside the active design, and tool names/transport must be discovered at runtime rather than hard-coded.
- **Fallbacks:** If MicroStation 2026.2+ or MCP access is unavailable on a given machine, the pipeline must gracefully fall back to `microstation-headless` (local batch DGN script) or `no-microstation-fallback` (pre-exported DGN, iModel, or 3D Tiles).

### 2.2 Unreal Engine 5 + Bentley `itwin-unreal-plugin` (`unreal-itwin-setup`)
- **Platform Requirements:** Requires **Unreal Engine 5.6 on Windows 11** with a **dedicated GPU** (integrated graphics are unsupported) and a level **without World Partition** (World Partition causes packaging failures).
- **Native OAuth Redirect:** Requires registering a **Native** iTwin app at `developer.bentley.com` with redirect URI `http://127.0.0.1:3000/signin-callback` (plus a 90-day Bentley developer trial for streaming).
- **Plugin Conflict:** `itwin-unreal-plugin` bundles Cesium 3D Tiles internally and **cannot coexist** with the official `CesiumForUnreal` plugin (`CesiumRuntime` name clash).
- **Cloud Hosting Reality:** Running Unreal Engine in the cloud (e.g., Pixel Streaming on GCP/AWS) introduces GPU VM costs, WebRTC latency, and complex OAuth callback forwarding—unnecessary risk for a hackathon unless remote browser streaming of UE5 is an explicit requirement.

### 2.3 Connecting Unreal Engine ↔ Firebase
- **Why NOT a third-party C++ Firebase UE5 plugin:** Compiling native C++ Firebase SDK wrappers inside UE5 alongside `itwin-unreal-plugin` (which itself has strict VS 2022 `17.14`, CMake `3.x`, and `BuildSettingsVersion.V4` requirements) risks linker size errors, toolchain clashes, and lost hackathon hours.
- **Why NOT naive Firestore REST polling from UE5:** Polling Firestore REST APIs from UE5 Blueprints (`VaRest`/HTTP) introduces visible demo lag and can burn through Firestore's 50,000 daily free reads quickly if polled on short intervals.
- **Recommended Pattern — Local Workstation Bridge:** Run a thin Node.js or Python bridge locally on the UE5/MicroStation machine. It maintains a single persistent Firebase Admin / Client SDK `onSnapshot` listener (or RTDB stream) and pushes real-time deltas to Unreal Engine over **local WebSocket (`ws://127.0.0.1:...`) or local HTTP**—while also talking directly to MicroStation MCP.

### 2.4 Bentley iTwin APIs, DGN Sync, & Bridge Dataset (`itwin-backend-token-proxy`, `microstation-to-itwin-publish`)
- **No Browser Token Fetching:** Cross-origin preflight requests from browsers to `https://ims.bentley.com/connect/token` fail with `403` and no CORS headers. Client secrets must never appear in `VITE_*` / frontend bundles.
- **Backend Token Proxy Fit:** Firebase Cloud Functions (2nd gen) can cleanly host an **allowlisted** iTwin token-injecting proxy (`client_credentials` or user `authorization_code` flow), cache the 3600s token in memory, and trigger DGN-to-iModel Synchronization (`MSTN` connector) + Mesh Export `3DTiles` polling.
- **Role Assignment Gotcha:** Even with a valid service token, iTwin API calls return `403` (or an empty `200 []` iModels list) until the service app's email is explicitly added as a participant/member with a role on the target iTwin.

### 2.5 Firebase Plan & Quota Watchouts
- **Blaze Plan Required for Cloud Functions & Outbound Calls:** Firebase's free **Spark** plan does **not** allow deploying Cloud Functions or making outbound requests from Cloud Functions to external APIs (`ims.bentley.com`, `api.bentley.com`, Gemini/OpenAI).
- **Cost Reality:** The **Blaze** (pay-as-you-go) plan has **no base subscription fee** and retains the core free tier (2,000,000 Cloud Function invocations/month, 50k Firestore reads + 20k writes/day, 10 GB Hosting storage). However, it requires attaching a Google Cloud billing account and setting **Budgets & Alerts** (Firebase has no automatic hard spending cap if a runaway listener loops).

---

## 3. Recommended Hybrid Architecture (If Selecting Firebase)

```mermaid
flowchart LR
    subgraph cloud["Firebase Cloud Hub"]
        hosting["Firebase Hosting\nWeb Data Viz, Dragon Gamification & Narrative UI"]
        firestore["Cloud Firestore / RTDB\nCircular Flow Event Bus & Dragon State"]
        functions["Cloud Functions (2nd Gen)\niTwin Token Proxy & AI Dragon Orchestrator"]
        storage["Firebase Storage\nGraphic Assets, Snapshots & DGN Blobs"]
    end

    subgraph bentley["Bentley iTwin Cloud"]
        itwin["Bentley iTwin Platform\nBridge iModel, Mesh Export 3D Tiles & Saved Views"]
    end

    subgraph local["Local Windows Demo Workstation"]
        bridge["Local Workstation Bridge\n(Node.js / Python)"]
        mstn["MicroStation 2026.2+\nLive MCP Server (DGN)"]
        ue5["Unreal Engine 5.6\niTwin Plugin + Bridge 3D Stage"]
    end

    hosting <-->|"Realtime onSnapshot + Auth"| firestore
    hosting -->|"Allowlisted REST API"| functions
    hosting <--> storage
    functions <--> firestore
    functions <-->|"Bearer Token + Sync/Query"| itwin

    bridge <-->|"1 Persistent Listener / Writes"| firestore
    bridge <-->|"MCP (Local Session)"| mstn
    bridge <-->|"Local WebSocket / HTTP"| ue5
    ue5 <-->|"Native OAuth + 3D Tiles Stream"| itwin
```

---

## 4. Stack Comparison Matrix (Decide Before "Pencils Down")

| Dimension | **Option A: Hybrid Firebase Cloud Hub + Local Bridge** | **Option B: Local-First Orchestrator + Optional Static Hosting** | **Option C: Supabase (Postgres/PostGIS) + Local Bridge** |
| --- | --- | --- | --- |
| **Core Stack** | Firebase (Hosting, Firestore/RTDB, Functions 2nd gen, Storage) + Local Node/Python Bridge | Local Node.js / FastAPI server + Local WebSockets + SQLite/JSON + Optional static web build | Supabase (Postgres, Edge Functions, Realtime) + Local Node/Python Bridge |
| **Multi-Device / Judge Access** | **High** — Anyone on phones/laptops can open the hosted Data Viz / Gamification web app and see live updates synced with UE5 | **Low–Medium** — Great on the demo laptop or LAN, requires tunneling (e.g., ngrok/Cloudflare Tunnel) for external devices | **High** — Hosted web + Realtime channels work across devices |
| **Adaptive Ideation Agility** | **Very High** — Schemaless Firestore documents adapt instantly as dragon profiles and UX change | **Very High** — Zero schema migrations; edit local JSON/TypeScript schemas directly | **Medium** — SQL migrations take more friction while ideation is still fluid |
| **Bridge Dataset Query Power** | **Low–Medium** — Firestore handles event streams & small-to-medium JSON well, but weak for complex joins or spatial SQL | **Medium–High** — Python/DuckDB/GeoPandas locally can query heavy CSV/BIM/sensor datasets directly | **High** — Full PostgreSQL + PostGIS spatial queries and relational joins |
| **MicroStation MCP & UE5 Fit** | Requires Local Bridge (cannot avoid local Windows dependency) | **Native Fit** — Everything local talks over `localhost` with sub-millisecond latency | Requires Local Bridge |
| **Billing / Setup Friction** | Requires **Blaze billing card** for Cloud Functions calling Bentley/LLM APIs | **Zero billing setup** — runs locally with existing API keys in `.env` | Generous free tier without immediate card for Edge Functions, but adds SQL setup |
| **Hackathon Demo Wi-Fi Risk** | Medium–High (depends on internet for Firestore + Functions + iTwin streaming) | **Low** for local UI/Bridge/MCP loop (only iTwin streaming needs internet unless cached) | Medium–High |

---

## 5. Verdict & Pre-"Pencils Down" Validation Checks

### Recommendation
- Choose **Option A (Hybrid Firebase + Local Bridge)** **if** the team wants a live multi-device web experience (e.g., judges or teammates interacting with the Dragon Gamification / Data Viz web app on their own devices while watching Unreal Engine + MicroStation react live) **and** someone on the team can enable a Firebase Blaze billing account with budget alerts.
- Choose **Option B (Local-First Orchestrator, optionally deploying only the static frontend to Firebase Hosting)** **if** the primary demo runs from one hero Windows workstation (UE5 + MicroStation + Web Dashboard) and you want maximum live-demo reliability with zero cloud billing setup.
- Re-evaluate **Option C (Supabase/Postgres)** only once the **Bridge Dataset** drops into `intake/datasets/`—if it is a large relational/geospatial inspection database rather than moderate JSON/iModel metadata.

### Validation Checks Before Locking Stack at "Pencils Down"
1. **Firebase Billing Check:** Confirm whether the team has a Firebase project on the **Blaze** plan (with a budget alert configured) if full Option A (Cloud Functions) is chosen — **not required** for Option A-Lite (Spark static Hosting below).
2. **MicroStation MCP Check:** Verify **MicroStation 2026.2+** is installed on the Windows demo machine and confirm Bentley Copilot MCP (`copilot mcpstart`) access works (or confirm `microstation-headless` / sample DGN fallback).
3. **Unreal Engine 5.6 Check:** Confirm **UE 5.6 + Windows 11 + dedicated GPU + iTwin plugin `0.1.28`** (or `0.1.19–0.1.22` if on UE 5.5) and verify the base bridge iModel (or fallback glTF/Reality Data asset) loads cleanly.
4. **Bentley iTwin & Bridge Dataset Check:** Confirm the canvassed US hero Poor-rated bridge in `intake/datasets/hero-bridge-snbi.json` plus any target `iTwinId` / `iModelId`.

---

## 6. Today's 3-Hour Hackathon Demo Decision: Option A-Lite (Spark Static Firebase Hosting + Local Workstation)

With the confirmed **3-hour execution window** (`0:00–3:00` across Track 1 MicroStation MCP, Track 2 UE 5.6 + iTwin `0.1.28`, and Track 3 Pitch/Narrative/Figma), the full Blaze Cloud Functions + Local WebSocket Bridge architecture (§3) is **too heavy for a 3-hour sprint** and introduces avoidable billing, CORS, OAuth-proxy, and Wi-Fi failure risks.

### Why Option A-Lite Wins Today

| Layer | Today's 3-Hour Setup | Why It Wins |
| --- | --- | --- |
| **Web Companion & Dragon Hub** | **Firebase Hosting (Free Spark Plan — static deploy)** | **\$0, no billing card, deploys in <60s.** Gives judges/teammates a live public URL (`https://<project>.web.app`) showing the **US Bridge Canvas**, **H.R. 8870 / SNBI 4-KPI Decision Simulator**, and the incoming **Figma Dragon Connection diagram**, with zero backend failure modes. |
| **Canonical Data Contract** | Single static JSON: `intake/datasets/hero-bridge-snbi.json` | Eliminates drift across all 3 tracks — MicroStation MCP prompts, Unreal 5.6 UMG KPIs, and the Firebase static app all cite the exact same bridge (`B.C.12`, `B.C.13`, `CS1–CS4`, costs, traffic). |
| **CAD / AI Modeler (Track 1)** | **Local Windows MicroStation 2026.2 + `copilot mcpstart`** | Runs directly on the demo workstation with zero cloud round-trip; backed up by a recorded clean screen capture (`1:45–2:30`). |
| **3D Executive Visualizer (Track 2)** | **Local Windows Unreal Engine 5.6 + iTwin `0.1.28` + UMG HUD** | Toggles **Scenario A (Defer Maintenance → Critical Failure)** vs. **Scenario B (H.R. 8870 Funded Rehab)** locally with sub-millisecond UI response; backed up by a recorded video (`1:45–2:30`). |
| **Optional Stretch (Only If Ahead of Schedule)** | **Spark-tier Cloud Firestore (free, no Blaze card)** | Only if Track 3 finishes early: let judges click Scenario A/B on the hosted web app to update a live poll counter on screen. **Never put Firestore on the critical path for MicroStation or Unreal.** |

### Today's 3-Hour Demo Architecture

```mermaid
flowchart LR
    dataset["US Bridge Dataset\n(SNBI + H.R. 8870)"] --> hero["Canonical Hero Bridge\nintake/datasets/hero-bridge-snbi.json"]
    figma["Incoming Figma File\nDragon Connection Concept"] --> web

    subgraph firebase["Firebase Hosting (Free Spark Static — Track 3)"]
        web["Public Web Companion\nhttps://<project>.web.app\nDragon Network + 4-KPI H.R. 8870 Simulator"]
    end

    subgraph workstation["Local Windows Demo Workstation (Zero Cloud Latency)"]
        mstn["Track 1: MicroStation 2026.2\ncopilot mcpstart + Python MCP\nCS3/CS4 Highlight & Rehab Geometry"]
        ue5["Track 2: Unreal Engine 5.6\niTwin Plugin 0.1.28 + UMG HUD\nScenario A (Defer) vs. Scenario B (Rehab)"]
    end

    hero --> web
    hero --> mstn
    hero --> ue5
```

### 5-Minute Firebase Hosting Setup Checklist (Track 3 — Today)
1. **Create / select a Firebase project on the default free `Spark` plan** (skip Blaze upgrade and skip Cloud Functions).
2. **Keep the web companion purely client-side** (e.g., Vite + React/TypeScript or single-page HTML/JS inside `web/` once `PRD.md` hits `Ready`), importing `hero-bridge-snbi.json` directly at build time.
3. **Initialize Hosting only:** `firebase init hosting` → set public dir (`web/dist`), configure as SPA (`Yes`), skip GitHub auto-deploy if short on time.
4. **Deploy cleanly:** `firebase deploy --only hosting` → verify live `https://<project>.web.app` URL and drop a QR code on the final pitch slide.
5. **Security & Hygiene:** Commit `firebase.json` and `.firebaserc` (safe), **never** commit `.env`, service account JSONs, or Bentley secrets (already ignored by `.gitignore`).

### Post-Hackathon Upgrade Path
If the team continues past today's 3-hour demo, this Spark Static app upgrades seamlessly into the full **Option A Hybrid Architecture (§3)** by adding Cloud Functions (Blaze) for the Bentley iTwin token proxy + a Local Workstation Bridge for live bi-directional UE5/MicroStation sync — with zero wasted throwaway code.
