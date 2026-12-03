# Initial Planning Context: H.R. 8870 & SNBI Ideation-to-Programming Decision Simulator (3-Hour Hackathon Plan)

- **Date:** 2026-12-03
- **Phase:** Adaptive Ideation (`Pre-"Pencils Down"`)
- **Policy Anchor:** [H.R. 8870 — 119th Congress (BUILD America 250 Act)](https://www.congress.gov/bill/119th-congress/house-bill/8870)
- **Open Data Standard:** FHWA **Specifications for the National Bridge Inventory (SNBI)**

---

## 1. Core Concept: Ideation-to-Programming Decision Simulator

Bridge the gap between **policy/funding mandates** and **engineering reality** before a project ever enters detailed design. Today, the information flow between public need, federal funding, and constructability is fractured across spreadsheets, GIS layers, CAD silos, and political prioritization bottlenecks.

### Policy & Open Data Backbone
- **H.R. 8870 (119th Congress — BUILD America 250 Act):** Five-year surface transportation reauthorization (FY2027–FY2031) scaling dedicated bridge program funding (roughly $9.2B / ~$9B+ annually across bridge programs, including an expanded 20% off-system bridge set-aside up from 15%, plus grant transparency, preventive maintenance, and corrosion-tracking priorities).
- **FHWA SNBI Open Standard:**
  - **0–9 Component Condition Rating** (`B.C.12` Condition Classification, `B.C.13` Lowest Rating): `<= 4` triggers **"Poor"** classification; `<= 3` triggers load restrictions / critical findings.
  - **Element Condition States (`CS1`–`CS4`):** Tracks concrete spalling, steel section loss, and structural corrosion severity.
- **US Bridge Dataset Canvassing Goal:** Canvas the national US bridge condition dataset to identify **one compelling candidate hero bridge** that is in **Poor** condition and continues to miss prioritization for repair due to broken political/programming processes despite clear eligibility for H.R. 8870 funding.
- **Upcoming Visual Concept (Figma):** A team Figma file is arriving soon that defines the initial conceptual topology for **how the Dragons connect to one another** (stage in [`intake/design/`](../design/README.md)).

### The Four Live Decision Variables (Ideation → Programming Loop)
Simulate moving from *Ideation* ("This bridge is decaying and politically overlooked") to *Programming* ("We are committing $X million in H.R. 8870 funds to rehabilitate vs. replace it") by weighing four live variables:
1. **Financing** — H.R. 8870 grant/formula eligibility, off-system qualification, estimated rehab vs. full replacement cost.
2. **Constructability** — Targeted rehabilitation / pier reinforcement vs. full replacement complexity and phasing.
3. **Utility** — Traffic volume (ADT), freight corridor importance, detour impact, and community reliance.
4. **Need** — SNBI decay rate (`B.C.12`/`B.C.13`), `CS3`/`CS4` steel corrosion & concrete spalling trajectory.

---

## 2. Lean Technical Architecture (Built for 3 Hours)

Avoid the 3-hour hackathon trap of live cloud iModel syncing, custom C++ UE5 plugins, or Blaze-tier backend plumbing. Deliver a **high-impact vertical slice** anchored on **1 real hero bridge**:

1. **Canonical Data & Decision Engine (`intake/datasets/hero-bridge-snbi.json`):**
   - 1–3 canvassed real US bridge records (with 1 selected hero bridge) formatted with SNBI fields: `B.C.12` Condition Classification, `B.C.13` Lowest Rating, `CS1`–`CS4` element breakdown, year built, traffic count (ADT), off-system / political deferral context, and estimated rehab vs. replacement costs.
2. **MicroStation MCP Server (The Brain & Modeler):**
   - **MicroStation 2026.2** with Bentley Copilot (`copilot mcpstart` in Key-in window) connected to an AI client (Claude or VS Code Copilot).
   - Feed the hero bridge SNBI JSON and prompt the AI to:
     - Evaluate H.R. 8870 funding eligibility based on decay rating and program criteria.
     - Execute **MicroStation Python** via MCP to color-code decaying structural elements (e.g., `CS3`/`CS4` piers or weathering steel girders) or generate conceptual replacement span / pier reinforcement geometry directly in the active DGN.
3. **iTwin for Unreal Engine (The Executive Visualizer):**
   - **Unreal Engine 5.6** with **iTwin plugin `0.1.28`** (note: `0.1.28` strictly requires UE 5.6; `0.1.19–0.1.22` requires UE 5.5).
   - Load the bridge iModel (or fallback glTF/Reality Data asset so cloud sync never blocks Track 2) and build a lightweight **UMG HUD** toggling between:
     - **Scenario A:** *Defer Maintenance → Critical Failure*
     - **Scenario B:** *H.R. 8870 Funded Rehab*
   - Update visual material states / highlights or 4D phasing alongside the 4 KPIs (**Financing, Constructability, Utility, Need**).
4. **Static Firebase Hosting Web Companion (Spark Free Tier):**
   - See updated 3-hour hosting verdict in [`intake/research/stack-firebase-evaluation.md`](../research/stack-firebase-evaluation.md) (§6): deploy a static, zero-billing companion site showcasing the Figma Dragon Connection map, US bridge canvas story, and interactive 4-KPI H.R. 8870 decision simulator without adding backend risk to MicroStation or Unreal.

---

## 3. 3-Hour Hackathon Execution Plan (3 Parallel Tracks)

| Time Block | Track 1: Data & MCP (MicroStation) | Track 2: Visualization (UE 5.6 + iTwin) | Track 3: Pitch, Narrative & Web Companion |
| --- | --- | --- | --- |
| **0:00 – 0:45**<br>*Setup & Sandbox* | Confirm MicroStation 2026.2 + `copilot mcpstart` is live. Canvas US bridge dataset and create `hero-bridge-snbi.json` for 1 hero Poor-rated bridge (`B.C.12`, `B.C.13`, `CS1–CS4`, costs, deferral story). | Launch UE 5.6 with iTwin plugin `0.1.28`. Load base bridge iModel (or fallback glTF/Reality Data asset so Track 2 is never blocked by cloud sync). | Draft the 3-minute story arc: Policy (H.R. 8870) → Open Data (SNBI) → AI Engineering (MCP) → Stakeholder Buy-in (Unreal). Ingest incoming Figma dragon connection map; initialize static Firebase Hosting app. |
| **0:45 – 1:45**<br>*Core Build* | Build & test 2–3 repeatable MCP prompts: (1) Query DGN elements, (2) Map SNBI decay (`CS3`/`CS4`) to DGN levels/colors via Python, (3) Generate conceptual rehab / pier reinforcement geometry. | Build a lightweight Unreal UMG HUD with 4 KPIs (**Financing, Constructability, Utility, Need**) and a slider/toggle for Year 0 vs. Year 5 decay vs. H.R. 8870 Rehabbed state. | Build 3–4 crisp pitch slides (Ideation-to-Programming gap, Architecture diagram, Global SNBI/Dragon Standard vision) + deploy static Firebase Hosting companion with the hero bridge & Dragon Connection UX. |
| **1:45 – 2:30**<br>*Integration & Polish* | Record a **clean backup screen capture** of the MicroStation MCP prompt modifying the live DGN (mandatory live-demo safety net). | Connect Scenario A/B toggle to visual feedback in UE 5.6 (highlighting Poor-rated spans in red/amber or triggering 4D construction view). Record a **backup video**. | Script the live handoff: US bridge dataset / SNBI → MicroStation MCP live DGN edit → Unreal Engine 5.6 executive trade-off view (+ shareable Firebase Hosting QR/URL). |
| **2:30 – 3:00**<br>*Dry Run* | Lock prompts and keep MicroStation open (do **not** close/reopen the Copilot panel during the session). | Full end-to-end timed rehearsal (target **2.5 minutes** to leave Q&A buffer). | Finalize presentation deck and verify HDMI / screen-sharing / live Firebase URL. |

---

## 4. How to Win the Room (3-Minute Demo Flow)

1. **The Hook (30 sec):** Frame the problem around the **$9.2B+ in H.R. 8870 bridge funding** and our real canvassed Poor-rated US candidate bridge stuck in political deferral — agencies don't lack data; they lack a shared *Flight of Dragons* information flow connecting SNBI decay ratings to constructability and financing before programming begins.
2. **The Live AI-to-CAD Moment (60 sec):** Show the AI client connected to MicroStation 2026.2 via MCP (`copilot mcpstart`). Prompt it in plain language to ingest the hero bridge's SNBI inspection JSON, flag `CS4` steel corrosion / spalling, verify H.R. 8870 eligibility, and model a conceptual rehabilitation option in real time.
3. **The Decision Simulator (60 sec):** Switch to Unreal Engine 5.6 with iTwin (and optionally the Firebase-hosted Dragon Web Companion). Toggle **Scenario A (Defer Maintenance → Critical Failure)** vs. **Scenario B (H.R. 8870 Funded Rehab)** so judges immediately see the trade-off across **Financing, Constructability, Utility, and Need**.
4. **Buffer & Close (30 sec):** Tie back to the *Imagination Age / Flight of Dragons* global open-standard vision and open for Q&A.
