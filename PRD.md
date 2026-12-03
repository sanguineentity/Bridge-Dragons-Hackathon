# Flight of Dragons — Product Requirements Document

**Status:** `Draft (Adaptive Ideation — Pre-Pencils-Down)`  
**Last Updated:** 2026-12-03  
**Framework:** Spec-Driven Development (SDD) via Spec Kit (`.specify/` + `.github/skills/speckit-*`)

> **Adaptive Ideation Notice:** Per team direction (`2026-12-03`), this repository is in **Adaptive Ideation ("Pre-Pencils-Down")** mode. New team inputs (dragon profiles, bridge dataset schemas, graphic design/UX mockups, and stack findings) should be staged in [`intake/`](intake/README.md) and merged incrementally into this PRD while preserving existing `PRD-###` IDs. Do **not** proceed to `/speckit-constitution`, `/speckit-specify`, planning, or implementation until the team agrees on **"pencils down"** and confirms this PRD as **`Ready`**.

---

## 1. Problem and Audience

### Target Audience
- **Primary users (from source):** Infrastructure and construction project participants across traditional silos — **Owner, Designer / Design Firm, General Contractor (GC), Trade Contractors, Inspection/Operations Teams, and Field Workers** — with specific emphasis on practitioners making early technical decisions and workers needing real-time visibility. *(Source: `Charlie_Voice_Notes_Dragon_Analysis.md` §3, §4.2, §5; `Transitioning to the Imagination Age_2.mp3`, `Improving Project Information Flow_2.mp3`, `Real-time Software Feature Needs_2.mp3`)*
- **Primary hackathon demo persona:** Public agency / city planner & bridge engineer weighing **H.R. 8870** grant programming against **SNBI** structural decay and constructability (`Proposed — Pre-Pencils-Down`).

### Problem Statement
AEC and infrastructure project information currently moves in rigid, one-way channels — **left-to-right** (`Owner → Designer → GC → Trade → Field`) and **top-down** — trapped inside spreadsheets, GIS layers, CAD silos, and slow political/programming bottlenecks. As a result:
1. **Broken Ideation-to-Programming flow:** Agencies do not lack data or federal funding (e.g., **H.R. 8870 — BUILD America 250 Act**, scaling federal bridge funding to ~$9B+/year with a 20% off-system bridge set-aside), yet Poor-rated US bridges routinely fail to get prioritized for repair due to disconnected political, financial, and engineering workflows. *(Source: `intake/notes/2026-12-03-hr8870-snbi-3hr-hackathon-plan.md`)*
2. **Mis-timed and mis-routed information:** Critical project specifications and field/inspection signals fail to reach the right decision-maker early enough (illustrated by Charlie Dunn's cleanroom piping high/low-point valve case study), causing avoidable change orders, rework, schedule risk, and wasted cost. *(Source: `Improving Project Information Flow_2.mp3`)*
3. **Data overload without narrative clarity:** Raw engineering, BIM, and SNBI dataset records do not match how humans naturally make decisions, pulling practitioners out of flow state. *(Source: `Transitioning to the Imagination Age_2.mp3`, `Note_20261203_0722.mp3`)*
4. **Rigid, slow-evolving tools:** Workers performing active work request beneficial new views or capabilities that could immediately improve visibility and decisions, yet legacy AEC platforms cannot deliver them in real time. *(Source: `Real-time Software Feature Needs_2.mp3`)*

### North Star Outcome
Transition infrastructure/construction from the **Information Age** to the **Imagination Age** by unleashing a coordinated **Flight of Dragons** that keeps humans in **flow state** via the **Five Rights**:
1. **The Right Information** (high signal-to-noise, captured with quality at the source)
2. **To Make the Right Decisions**
3. **In the Right Sequence**
4. **At the Right Level of Detail**
5. **At the Right Time**

*(Source: `Charlie_Voice_Notes_Dragon_Analysis.md` §1, §3; `Transitioning to the Imagination Age_2.mp3`)*

---

## 2. MVP User Journey

> *Note: Steps marked `(Proposed — Unconfirmed)` reflect active Pre-"Pencils Down" ideation centered on the 3-hour **Ideation-to-Programming Decision Simulator** vertical slice and remain subject to hero bridge selection, incoming Figma dragon diagram, and final team sign-off.*

```mermaid
flowchart TD
    canvas["US Bridge Condition Dataset (SNBI + H.R. 8870)\nCanvasses Poor-rated bridges (B.C.12 = Poor, B.C.13 <= 4)\noverlooked by political prioritization -> hero-bridge-snbi.json"] --> mstn["Track 1: MicroStation 2026.2 + MCP (copilot mcpstart)\nAI checks H.R. 8870 eligibility & runs MicroStation Python\nto highlight CS3/CS4 corrosion & model conceptual rehab"]
    canvas --> ue5["Track 2: Unreal Engine 5.6 + iTwin Plugin 0.1.28\nUMG HUD weighs Financing, Constructability, Utility, Need\nToggles Scenario A (Defer -> Failure) vs. Scenario B (H.R. 8870 Rehab)"]
    canvas --> web["Track 3: Firebase Hosting (Spark Static Web Companion)\nFigma Dragon Connection Map + Narrative Paradigm Story\n& Interactive 4-KPI Decision Simulator"]
    mstn --> decision{"Executive / Engineer\nIdeation -> Programming Decision"}
    ue5 --> decision
    web --> decision
    decision -- "Needs custom view / query" --> toolsmith["Real-Time Toolsmith Dragon\nAdapts prompt, DGN view, or web KPI filter on demand\n(TBD Figma UX)"]
    toolsmith --> decision
    decision -- "Program H.R. 8870 Rehab" --> loop["Circular Flow Loop\nShared Funding, Constructability & Field Truth Across All Roles"]
```

---

## 3. Scope

### Proposed MVP / Demo Outcome *(3-Hour Hackathon Vertical Slice — Pre-"Pencils Down")*
- **Architectural & Philosophical Anchor:** Charlie Dunn's **Flight of Dragons** (Circular Information Flow, Quality at the Source, Five Rights, Narrative Paradigm Dragon, Real-Time Toolsmith Dragon).
- **Primary Hackathon Concept — Ideation-to-Programming Decision Simulator *(User Input 2026-12-03)*:** Anchor on **1 real Poor-rated US hero bridge** canvassed from the national bridge condition dataset under **[H.R. 8870 (119th Congress — BUILD America 250 Act)](https://www.congress.gov/bill/119th-congress/house-bill/8870)** and **FHWA SNBI** (`B.C.12`, `B.C.13`, `CS1`–`CS4`), delivered in **3 parallel tracks over 3 hours**:
  1. **Track 1 — Data & MicroStation MCP (`2026.2`, `copilot mcpstart`):** Canonical `hero-bridge-snbi.json` driving repeatable AI-to-CAD prompts that verify H.R. 8870 eligibility, color-code `CS3`/`CS4` decaying elements via MicroStation Python, and generate conceptual rehab/reinforcement geometry (with recorded backup video).
  2. **Track 2 — Executive Visualizer (`UE 5.6` + `itwin-unreal-plugin 0.1.28`):** Bridge iModel (or fallback glTF/Reality Data asset) with a UMG HUD presenting 4 KPIs (**Financing, Constructability, Utility, Need**) and toggling **Scenario A (Defer Maintenance → Critical Failure)** vs. **Scenario B (H.R. 8870 Funded Rehab)** (with recorded backup video).
  3. **Track 3 — Pitch, Figma Dragon Network & Static Firebase Hosting Web Companion:** Incoming Figma concept showing how dragons connect to one another, paired with a zero-billing **Firebase Hosting (Spark static)** companion app and 3-minute demo deck.

### Later Ideas (Out of First Slice Unless Promoted)
- Live cloud iModel syncing, Blaze-tier Firebase Cloud Functions (`client_credentials` token proxy), and a live Local Workstation WebSocket Bridge connecting Firestore ↔ UE5 ↔ MicroStation (post-hackathon upgrade path in `intake/research/stack-firebase-evaluation.md` §3).
- Integration of additional dragons from the team's full **Master Dragon Roster** as new team inputs arrive in `intake/dragons/`.
- Live bi-directional synchronization across multiple enterprise AEC platforms and multi-bridge portfolio analytics.
- Inclusion of the exact **Marshall McLuhan** quote from Charlie Dunn's 2017 Oracle OpenWorld presentation in narrative/framing surfaces (`Charlie_Voice_Notes_Dragon_Analysis.md` §6, §7.1).

### Explicit Exclusions
- Replacing existing legacy software frameworks with another rigid, siloed "Agentic AI" or "Wolf Pack Theory" workflow label that reinforces traditional company/role barriers *(Source: `Note_20261203_0723.mp3`)*.
- **3-Hour Demo Exclusions *(User Input 2026-12-03)*:** Live cloud iModel syncing during the 3-hour build, custom C++ Firebase/UE5 plugins, UE5 Pixel Streaming in the cloud, and Blaze-tier Firebase Cloud Functions on the demo critical path.

---

## 4. Requirements

> **Traceability Rule:** Existing IDs `PRD-001` through `PRD-012` are preserved intact from prior intakes. New items (`PRD-013` through `PRD-016`) are appended sequentially as `Proposed (Ideation — Pre-Pencils-Down)` until confirmed at "pencils down."

| ID | Priority | Requirement (Observable Behavior) | Testable Acceptance Criterion | Source Reference |
| --- | --- | --- | --- | --- |
| **PRD-001** | `MVP (Proposed)` | **Circular Information Flow:** Project updates, specifications, and field realities flow circularly across roles (Owner, Designer, GC, Trade, Field) rather than strictly one-way (left-to-right or top-down), preserving feedback loops across organizational boundaries. | Given an input captured from any role (e.g., an Owner spec or Field observation), the system propagates relevant context to impacted roles and reflects downstream responses back to the originating role in the same loop without manual linear handoff. | `Charlie_Voice_Notes_Dragon_Analysis.md` §3 Principle 1; `Transitioning to the Imagination Age_2.mp3` |
| **PRD-002** | `MVP (Proposed)` | **Quality at the Source (Signal over Noise):** The system captures and validates information close to the actual work and filters out non-essential noise so users receive only the right level of detail for the current decision. | Given noisy/raw project records alongside a critical requirement, the surfaced decision view highlights the actionable signal with provenance to its source and omits irrelevant background data unless requested. | `Charlie_Voice_Notes_Dragon_Analysis.md` §1, §3 Principle 2; `Transitioning to the Imagination Age_2.mp3` |
| **PRD-003** | `MVP (Proposed)` | **Proactive Early-Design Specification Routing:** The Flight detects critical specification dependencies early (e.g., high- and low-point piping valves required by spec, or analogous bridge design/inspection triggers) and routes them to the right decision-maker before downstream fabrication, MEP layering, or installation occurs. | Given a benchmark project dataset containing an unapplied specification or early-design trigger, the system flags the conflict prior to the downstream milestone and routes it directly to the responsible designer view with sequence impact shown. | `Charlie_Voice_Notes_Dragon_Analysis.md` §4.3, §5 Failure Mode A; `Improving Project Information Flow_2.mp3` |
| **PRD-004** | `MVP (Proposed)` | **Narrative Paradigm Dragon (Story-Based Decision Interface):** Rather than dumping raw tabular specs or alerts, the Narrative Paradigm Dragon transforms project data into a coherent, structured story with narrative fidelity tailored to human decision-making (what happened, why it matters, what happens next if unaddressed, and what decision is needed now). | Given a flagged specification conflict or project decision, the user sees a coherent narrative brief grounded in verifiable source facts (no fabricated spec claims) that states the decision needed, sequence stakes, and linked evidence. | `Charlie_Voice_Notes_Dragon_Analysis.md` §4.1, §6; `Note_20261203_0722.mp3` |
| **PRD-005** | `MVP (Proposed)` | **Real-Time Toolsmith / Adaptive Software Dragon:** When a practitioner doing active work requests a new view, filter, visualization, or helper capability to see information better, the dragon generates or updates that tool/view in real time without waiting for a vendor release cycle. *(Execution model TBD with Graphic Design/UX input.)* | Given a natural-language worker request for a new insight or view, the system produces a working, interactive view/tool within the live session using the current project data. | `Charlie_Voice_Notes_Dragon_Analysis.md` §4.2, §5 Failure Mode B; `Real-time Software Feature Needs_2.mp3`; User Input `2026-12-03` |
| **PRD-006** | `MVP (Proposed)` | **Flight of Dragons Identity & Cross-Boundary Framing:** The interface and conceptual model embody the *Flight of Dragons* (distinct dragons with named "magical powers" collaborating across silos) rather than generic corporate ticket queues or rigid single-role silos. | Each active capability in the demo is clearly attributed to its dragon persona/power (including the Narrative Paradigm Dragon and the named Real-Time Toolsmith Dragon) and operates visibly across role boundaries. | `Charlie_Voice_Notes_Dragon_Analysis.md` §2; `Note_20261203_0723.mp3` |
| **PRD-007** | `Later` | **Master Dragon Roster Expansion:** Support ingesting and orchestrating additional dragons defined in other team datasets beyond Charlie Dunn's voice notes. | Additional dragon profiles from team datasets can be registered into the Flight with defined magical powers, triggers, and mentors without redesigning the core flow. | `Charlie_Voice_Notes_Dragon_Analysis.md` §2, §4, §7.3 |
| **PRD-008** | `Proposed (Ideation — Pre-Pencils-Down)` | **MicroStation MCP Connectivity:** Connect the Flight of Dragons to a live Windows MicroStation (`2026.2+`) MCP session (with `microstation-headless` / prepared DGN-iModel fallback per `no-microstation-fallback`) to query and safely synchronize bridge design context. | When MicroStation MCP is connected, a read-only discovery/smoke call returns live DGN session state into the circular flow; when unavailable, the system switches cleanly to prepared DGN/iModel fallback data with status clearly indicated. | User Input `2026-12-03` (Q2); `.github/skills/microstation-mcp-setup/SKILL.md` |
| **PRD-009** | `Proposed (Ideation — Pre-Pencils-Down)` | **Unreal Engine + Bentley iTwin Plugin Visualization:** Stream the project iModel and Saved Views inside Unreal Engine 5 (`itwin-unreal-plugin`) as an immersive 3D stage synchronized with Flight of Dragons events. | Launching the Unreal level authenticates via Native iTwin OAuth (`127.0.0.1:3000`), streams the Bridge iModel to `Completed` export status, and visibly reacts (e.g., Saved View focus or highlight) to a triggered dragon event. | User Input `2026-12-03` (Q2); `.github/skills/unreal-itwin-setup/SKILL.md` |
| **PRD-010** | `Proposed (Ideation — Pre-Pencils-Down)` | **Bridge Dataset Connectivity:** Ingest and link the team's bridge dataset (structural, inspection, sensor, or BIM/iModel metadata — exact schema `Not yet known`) so dragon narratives, early-design routing, and 3D views reflect real bridge records. | Given the confirmed bridge dataset in `intake/datasets/` or iTwin APIs, queries return verified bridge elements/metrics and surface accurate provenance inside narrative and visualization views. | User Input `2026-12-03` (Q2) |
| **PRD-011** | `Proposed (Ideation — Pre-Pencils-Down)` | **Interactive Data Visualization & Dragon Gamification:** Deliver an engaging data visualization and dragon gamification experience (mechanics, progression, and visual metaphors `TBD`) that keeps practitioners in flow state while resolving cross-silo decisions. | A user interacting with the data visualization sees live bridge metrics/events paired with dragon gamification feedback (e.g., dragon actions, flow-state progress, or silo-bridging rewards) tied to real project state changes. | User Input `2026-12-03` (Q2) |
| **PRD-012** | `Proposed (Ideation — Pre-Pencils-Down)` | **Graphic Design Conceptualization & UX System:** Align dragon visual identity, narrative presentation, adaptive Toolsmith interactions (`PRD-005`), and dashboard/3D HUD layout with graphic design team concepts (`TBD` — incoming Figma dragon-connection file). | The demo UI implements the confirmed graphic design concept tokens, dragon connection topology, and UX flows staged in `intake/design/`. | User Input `2026-12-03` (Q2, Q4, Figma incoming) |
| **PRD-013** | `Proposed (Ideation — Pre-Pencils-Down)` | **H.R. 8870 & SNBI Ideation-to-Programming Decision Simulator:** Unify **H.R. 8870 (119th Congress — BUILD America 250 Act)** bridge funding logic with **FHWA SNBI** ratings (`B.C.12`, `B.C.13`, `CS1`–`CS4`), displaying 4 live KPIs (**Financing, Constructability, Utility, Need**) and toggling **Scenario A (Defer Maintenance → Critical Failure)** vs. **Scenario B (H.R. 8870 Funded Rehab)**. | Toggling Scenario A vs. Scenario B updates all 4 KPIs and visual 3D/material states consistently from the same SNBI JSON source, clearly illustrating Year 0 vs. Year 5 decay vs. funded rehabilitation. | `intake/notes/2026-12-03-hr8870-snbi-3hr-hackathon-plan.md` |
| **PRD-014** | `Proposed (Ideation — Pre-Pencils-Down)` | **US Bridge Dataset Canvassing & Hero Neglected Bridge Selection:** Canvas the US bridge condition dataset to identify 1 real Poor-condition bridge (`B.C.12 = Poor`, `B.C.13 <= 4`) overlooked by political prioritization processes despite H.R. 8870 eligibility, and publish a canonical `intake/datasets/hero-bridge-snbi.json`. | `intake/datasets/hero-bridge-snbi.json` contains a verified real US bridge record with SNBI ratings, `CS1`–`CS4` element decay, traffic/utility, cost estimates, and political deferral narrative shared across all 3 tracks. | User Input `2026-12-03`; `intake/datasets/README.md` |
| **PRD-015** | `Proposed (Ideation — Pre-Pencils-Down)` | **Live AI-to-CAD MicroStation MCP Decay & Concept Modeling:** Connect an AI client to MicroStation `2026.2+` via `copilot mcpstart`, feed the hero bridge SNBI JSON, evaluate H.R. 8870 grant eligibility, and run MicroStation Python to color-code `CS3`/`CS4` decaying elements or model conceptual rehab/pier reinforcement geometry (with backup screen capture). | Running the repeatable MCP prompt sequence queries DGN elements, applies SNBI decay color coding or generates conceptual rehab geometry inside the active DGN, and has a clean backup recording ready for live demo fallback. | `intake/notes/2026-12-03-hr8870-snbi-3hr-hackathon-plan.md` |
| **PRD-016** | `Proposed (Ideation — Pre-Pencils-Down)` | **Static Firebase Hosting Web Companion (Spark Free Tier):** Deploy a zero-billing static companion web app on Firebase Hosting showcasing the incoming Figma Dragon Connection concept, the hero US bridge story, and an interactive 4-KPI H.R. 8870 simulator decoupled from local MicroStation/UE5 runtime risk. | Visiting the live `https://<project>.web.app` URL loads the Figma-aligned dragon network and interactive 4-KPI simulator from `hero-bridge-snbi.json` without requiring Blaze billing, Cloud Functions, or live workstation connectivity. | `intake/research/stack-firebase-evaluation.md` §6 |

---

## 5. Demo Success

> *Working draft aligned to the **3-Minute Demo Flow** — to be finalized at "pencils down."*

A participant or hackathon judge can observe that the MVP succeeds when:
1. **The Hook (30s):** The team presents 1 real canvassed **Poor-rated US bridge** stuck in political deferral despite **$9.2B+ in H.R. 8870** bridge funding, framed through the *Flight of Dragons* circular flow (`PRD-001`, `PRD-002`, `PRD-013`, `PRD-014`).
2. **The Live AI-to-CAD Moment (60s):** Live MicroStation `2026.2` MCP (`copilot mcpstart`) ingests `hero-bridge-snbi.json`, flags `CS4` steel corrosion/spalling, checks H.R. 8870 eligibility, and executes MicroStation Python to color-code decay or model conceptual rehab geometry (with recorded backup ready) (`PRD-003`, `PRD-008`, `PRD-015`).
3. **The Decision Simulator (60s):** Unreal Engine `5.6` (`itwin-unreal-plugin 0.1.28`) + UMG HUD (and the static Firebase-hosted Dragon Web Companion built from the incoming Figma diagram) toggles **Scenario A (Defer → Critical Failure)** vs. **Scenario B (H.R. 8870 Funded Rehab)** across **Financing, Constructability, Utility, and Need** (`PRD-004`, `PRD-009`, `PRD-011`, `PRD-012`, `PRD-013`, `PRD-016`).

---

## 6. Constraints and Dependencies

See the full technical evaluation and 3-hour demo verdict in [`intake/research/stack-firebase-evaluation.md`](intake/research/stack-firebase-evaluation.md).

| Area | Status / Verified Technical Constraints |
| --- | --- |
| **Hackathon Timebox** | **3-Hour Execution Window** (`0:00–0:45` Setup, `0:45–1:45` Core Build, `1:45–2:30` Integration & Backup Videos, `2:30–3:00` Dry Run across 3 parallel tracks). |
| **MicroStation MCP** | **MicroStation 2026.2** on Windows with Bentley Copilot (`copilot mcpstart` in Key-in; avoid closing/reopening Copilot panel during session). Python sandbox blocks external file/network access. Mandatory backup screen capture (`1:45–2:30`). |
| **Unreal Engine + iTwin Plugin** | **Unreal Engine 5.6** on Windows 11 with dedicated GPU + **iTwin plugin `0.1.28`** (`0.1.19–0.1.22` requires UE 5.5), level **without World Partition**, Native iTwin OAuth (`127.0.0.1:3000`), and fallback glTF/Reality Data asset so cloud sync never blocks Track 2. Cannot coexist with `CesiumForUnreal`. |
| **Firebase Hosting *(Recommended: Option A-Lite Spark Static)*** | For today's 3-hour demo, use **Firebase Hosting on the free Spark plan** (static client-side Web Companion importing `hero-bridge-snbi.json`, `$0`, no Blaze billing card, no Cloud Functions on critical path). Full Blaze Cloud Functions + Local Bridge deferred post-hackathon (`stack-firebase-evaluation.md` §6). |
| **Policy & Open Data Backbone** | **[H.R. 8870 (119th Congress — BUILD America 250 Act)](https://www.congress.gov/bill/119th-congress/house-bill/8870)** + **FHWA SNBI** (`B.C.12`, `B.C.13`, `CS1`–`CS4`). Awaiting US bridge condition dataset drop & hero bridge selection in `intake/datasets/hero-bridge-snbi.json`. |
| **Graphic Design & Dragon Connections** | **Figma file incoming** with the initial concept for how the dragons connect to one another — to be staged in `intake/design/`. |
| **Additional Team Inputs** | Ongoing until team declares **"pencils down"**; stage incoming notes, dragon profiles, datasets, and Figma links in `intake/`. |

---

## 7. Assumptions, Open Questions & Active Ideation Workstreams

### Active Pre-"Pencils Down" Workstreams (Blocking `PRD.md` → `Ready`)

1. **W1 — Additional Team Inputs & Master Dragon Roster:** Collect remaining dragon profiles, mentors, and magical powers in `intake/dragons/` and `intake/notes/`, and confirm team headcount / track owners across Tracks 1–3.
2. **W2 — US Bridge Dataset Canvassing & Hero Bridge Selection:** Drop the US bridge condition dataset into `intake/datasets/`, canvas for 1 Poor-rated politically overlooked H.R. 8870 candidate, and lock `intake/datasets/hero-bridge-snbi.json` (`PRD-010`, `PRD-014`).
3. **W3 — Environment & Asset Verification (MicroStation MCP & UE 5.6):** Confirm MicroStation `2026.2` (`copilot mcpstart`), UE `5.6` + iTwin `0.1.28`, and whether a base bridge DGN / iModel (or fallback glTF/Reality Data asset) is already ready (`PRD-008`, `PRD-009`, `PRD-015`).
4. **W4 — Incoming Figma Dragon Connection Concept & UX (includes Q4):** Ingest the upcoming Figma file into `intake/design/` to align dragon connections, gamification, UMG HUD KPIs, and Toolsmith interactions (`PRD-005`, `PRD-011`, `PRD-012`).
5. **W5 — Confirm Today's Stack (`Option A-Lite` Recommended):** Confirm adopting **Firebase Hosting (Spark Static Web Companion) + Local Windows Workstation** (`intake/research/stack-firebase-evaluation.md` §6) so Track 3 can initialize hosting with zero billing friction (`PRD-016`).

### Explicitly Deferred / Non-Blocking Items

- **D1 — Official Name & Mentor for the Real-Time Toolsmith Dragon:** Currently referred to as *Real-Time Toolsmith / Adaptive Software Dragon* (`Charlie_Voice_Notes_Dragon_Analysis.md` §4.2, §7.2).
- **D2 — Exact 2017 Oracle OpenWorld Marshall McLuhan Quote:** Referenced in `Note_20261203_0730.mp3` (§6, §7.1).

---

## 8. Sources and Decisions

### Source Material Imported
- [`Charlie_Voice_Notes_Dragon_Analysis.md`](Charlie_Voice_Notes_Dragon_Analysis.md) — Structured synthesis and verbatim transcripts of 6 voice notes by **Charlie Dunn** (captured/processed 2026-12-03).
- [`intake/notes/2026-12-03-hr8870-snbi-3hr-hackathon-plan.md`](intake/notes/2026-12-03-hr8870-snbi-3hr-hackathon-plan.md) — Initial 3-hour hackathon planning context: **H.R. 8870 (119th Congress)** + **FHWA SNBI** Ideation-to-Programming Decision Simulator, 4 live KPIs, 3 parallel tracks, and 3-minute demo script.
- [`intake/research/stack-firebase-evaluation.md`](intake/research/stack-firebase-evaluation.md) — Stack & architecture feasibility research including **§6: Today's 3-Hour Demo Decision (Option A-Lite: Spark Static Firebase Hosting + Local Workstation)**.
- [`intake/datasets/README.md`](intake/datasets/README.md) & [`intake/design/README.md`](intake/design/README.md) — US bridge canvassing schema (`hero-bridge-snbi.json`) and incoming Figma dragon-connection intake protocol.

### Confirmed Decisions Log
- **2026-12-03 — Adaptive Ideation Mode ("Pre-Pencils-Down"):** User confirmed many more updates are coming; repo prepared with `intake/` staging and `PRD.md` held in `Draft` until the team agrees to enter "pencils down."
- **2026-12-03 — Expanded Primary Demo Direction:** User confirmed the primary demo connects **MicroStation MCP**, **Unreal Engine + Bentley iTwin plugin**, **graphic design conceptualization**, **bridge dataset connectivity**, and **data visualization + dragon gamification** (added as `PRD-008`–`PRD-012`, `Proposed` status).
- **2026-12-03 — H.R. 8870 & SNBI 3-Hour Vertical Slice Context:** User provided the **Ideation-to-Programming Decision Simulator** framing anchored on **H.R. 8870 (119th Congress — BUILD America 250 Act)** and **FHWA SNBI** (`B.C.12`, `B.C.13`, `CS1`–`CS4`), canvassing the US bridge dataset for 1 Poor-rated politically neglected hero bridge, an incoming Figma dragon-connection file, and a 3-hour 3-track execution plan (staged in `intake/notes/2026-12-03-hr8870-snbi-3hr-hackathon-plan.md`, added as `PRD-013`–`PRD-016`, `Proposed` status).
- **2026-12-03 — Firebase Hosting Review for Today's Demo:** Re-evaluated `stack-firebase-evaluation.md` for the 3-hour timebox and recommended **Option A-Lite (Firebase Hosting Free Spark Static Web Companion + 100% Local MicroStation/UE5 Workstation)** to eliminate Blaze billing and cloud-sync risk (pending team confirmation in Workstream W5).
- **2026-12-03 — Q4 Real-Time Toolsmith Execution Model:** Deferred (`TBD`) pending incoming Figma graphic design and UX input (`PRD-005`, `PRD-012`).
