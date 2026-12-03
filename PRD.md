# Flight of Dragons — Product Requirements Document

**Status:** `Draft (Adaptive Ideation — Pre-Pencils-Down)`  
**Last Updated:** 2026-12-03  
**Framework:** Spec-Driven Development (SDD) via Spec Kit (`.specify/` + `.github/skills/speckit-*`)

> **Adaptive Ideation Notice:** Per team direction (`2026-12-03`), this repository is in **Adaptive Ideation ("Pre-Pencils-Down")** mode. New team inputs (dragon profiles, bridge dataset schemas, graphic design/UX mockups, and stack findings) should be staged in [`intake/`](intake/README.md) and merged incrementally into this PRD while preserving existing `PRD-###` IDs. Do **not** proceed to `/speckit-constitution`, `/speckit-specify`, planning, or implementation until the team agrees on **"pencils down"** and confirms this PRD as **`Ready`**.

---

## 1. Problem and Audience

### Target Audience
- **Primary users (from source):** Infrastructure and construction project participants across traditional silos — **Owner, Designer / Design Firm, General Contractor (GC), Trade Contractors, Inspection/Operations Teams, and Field Workers** — with specific emphasis on practitioners making early technical decisions and workers needing real-time visibility. *(Source: `Charlie_Voice_Notes_Dragon_Analysis.md` §3, §4.2, §5; `Transitioning to the Imagination Age_2.mp3`, `Improving Project Information Flow_2.mp3`, `Real-time Software Feature Needs_2.mp3`)*
- **Primary hackathon demo persona & bridge stakeholder roles:** `Not yet known` — pending bridge dataset intake and graphic design/UX persona alignment.

### Problem Statement
AEC and infrastructure project information currently moves in rigid, one-way channels — **left-to-right** (`Owner → Designer → GC → Trade → Field`) and **top-down** — trapped inside organizational silos and slow, vendor-gated software ecosystems. As a result:
1. **Mis-timed and mis-routed information:** Critical project specifications and field/inspection signals fail to reach the right decision-maker early enough (illustrated by Charlie Dunn's cleanroom piping high/low-point valve case study), causing avoidable change orders, rework, schedule risk, and wasted cost. *(Source: `Improving Project Information Flow_2.mp3`)*
2. **Data overload without narrative clarity:** Raw engineering, BIM, and dataset records do not match how humans naturally make decisions, pulling practitioners out of flow state. *(Source: `Transitioning to the Imagination Age_2.mp3`, `Note_20261203_0722.mp3`)*
3. **Rigid, slow-evolving tools:** Workers performing active work request beneficial new views or capabilities that could immediately improve visibility and decisions, yet legacy AEC platforms cannot deliver them in real time. *(Source: `Real-time Software Feature Needs_2.mp3`)*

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

> *Note: Steps marked `(Proposed — Unconfirmed)` reflect active Pre-"Pencils Down" ideation and remain subject to graphic design/UX, bridge dataset, and stack decisions.*

```mermaid
flowchart TD
    source["Bridge Dataset & MicroStation 2026.2+ MCP\nCaptures bridge model/DGN & inspection/spec context at the source\n(Proposed — Unconfirmed)"] --> hub["Circular Flow Event Hub\n(Firebase Cloud Hub + Local Bridge OR Local Orchestrator)\nSeparates signal from noise across silos\n(Proposed — Unconfirmed)"]
    hub --> narrative["Narrative Paradigm Dragon\nTransforms bridge data & early-design signals into a coherent story\nwith narrative fidelity"]
    hub --> unreal["Unreal Engine 5.6 + Bentley iTwin Plugin\nStreams Bridge iModel & Saved Views in immersive 3D\n(Proposed — Unconfirmed)"]
    narrative --> viz["Interactive Data Viz & Dragon Gamification UI\nPresents story, Five Rights insights, and dragon gameplay\n(Proposed — TBD Graphic Design/UX)"]
    viz --> request{"Practitioner Requests\nBetter View or Action?"}
    request -- "New insight / tool needed" --> toolsmith["Real-Time Toolsmith Dragon\nGenerates or adapts view/insight in real time\n(TBD Graphic Design/UX)"]
    toolsmith --> viz
    request -- "Design / model update" --> loop["Circular Feedback Loops Back\nto MicroStation MCP, Unreal Stage & All Roles"]
```

---

## 3. Scope

### Proposed MVP / Demo Outcome *(Expanding — Pre-"Pencils Down")*
- **Architectural & Philosophical Anchor:** Charlie Dunn's **Cleanroom Piping High/Low-Point Valves** case study remains the canonical example of failure mode, circular information flow, Narrative Paradigm storytelling, and Real-Time Toolsmith adaptation.
- **Expanded Primary Hackathon Demo *(User Input 2026-12-03)*:** Connect the **Flight of Dragons** end-to-end across:
  1. **MicroStation MCP** (reading/driving live DGN context on Windows, with headless/sample fallback).
  2. **Unreal Engine 5 + Bentley `itwin-unreal-plugin`** (immersive 3D Bridge iModel stage).
  3. **Bridge Dataset Connectivity** (real bridge data driving dragon analysis and alerts).
  4. **Interactive Data Visualization & Dragon Gamification** guided by **Graphic Design Conceptualization & UX**.

### Later Ideas (Out of First Slice Unless Promoted)
- Integration of additional dragons from the team's full **Master Dragon Roster** as new team inputs arrive in `intake/dragons/`.
- Live bi-directional synchronization across multiple enterprise AEC platforms beyond the primary demo loop.
- Production multi-project, multi-organization permissions, audit trails, and persistent enterprise storage.
- Inclusion of the exact **Marshall McLuhan** quote from Charlie Dunn's 2017 Oracle OpenWorld presentation in narrative/framing surfaces (`Charlie_Voice_Notes_Dragon_Analysis.md` §6, §7.1).

### Explicit Exclusions
- Replacing existing legacy software frameworks with another rigid, siloed "Agentic AI" or "Wolf Pack Theory" workflow label that reinforces traditional company/role barriers *(Source: `Note_20261203_0723.mp3`)*.
- `Not yet known`: Additional explicit hackathon out-of-scope boundaries (e.g., Pixel Streaming UE5 in cloud, production auth/RBAC, multi-bridge fleet analytics) — to be locked at "pencils down."

---

## 4. Requirements

> **Traceability Rule:** Existing IDs `PRD-001` through `PRD-007` are preserved intact from the initial voice-note intake. New ideation items (`PRD-008` through `PRD-012`) are marked `Proposed (Ideation — Pre-Pencils-Down)` until confirmed at "pencils down."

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
| **PRD-012** | `Proposed (Ideation — Pre-Pencils-Down)` | **Graphic Design Conceptualization & UX System:** Align dragon visual identity, narrative presentation, adaptive Toolsmith interactions (`PRD-005`), and dashboard/3D HUD layout with graphic design team concepts (`TBD`). | The demo UI implements the confirmed graphic design concept tokens, dragon iconography/personas, and UX flows staged in `intake/design/`. | User Input `2026-12-03` (Q2, Q4) |

---

## 5. Demo Success

> *Working draft — to be finalized at "pencils down" once Bridge Dataset, Graphic Design/UX, and Stack choices are locked.*

A participant or hackathon judge can observe that the MVP succeeds when:
1. **Live Bridge & CAD/BIM Connectivity:** Bridge dataset context and MicroStation MCP (or verified fallback) feed live project truth into the circular flow (`PRD-001`, `PRD-002`, `PRD-008`, `PRD-010`).
2. **Immersive 3D + Story + Gamified Viz:** Unreal Engine 5 (`itwin-unreal-plugin`) renders the Bridge iModel alongside an engaging data visualization & dragon gamification UI shaped by the graphic design concept (`PRD-004`, `PRD-009`, `PRD-011`, `PRD-012`).
3. **Early Catch & Real-Time Toolsmith:** The Flight catches an early specification/bridge decision before downstream rework and adapts a view/tool in real time upon user request (`PRD-003`, `PRD-005`, `PRD-006`).

---

## 6. Constraints and Dependencies

See the full technical evaluation in [`intake/research/stack-firebase-evaluation.md`](intake/research/stack-firebase-evaluation.md).

| Area | Status / Verified Technical Constraints |
| --- | --- |
| **MicroStation MCP** | Requires **MicroStation 2026.2 or later** running interactively on a **local Windows desktop** (remote cloud servers cannot reach it directly). Python sandbox blocks external file/network access; tool names must be discovered at runtime. Fallback: `microstation-headless` or `no-microstation-fallback`. |
| **Unreal Engine + iTwin Plugin** | Requires **Unreal Engine 5.6** on **Windows 11 with a dedicated GPU**, a level **without World Partition**, Native iTwin OAuth (`http://127.0.0.1:3000/signin-callback`), and a 90-day Bentley developer trial. Cannot coexist with the official `CesiumForUnreal` plugin (`CesiumRuntime` clash). |
| **Firebase Hosting / Cloud Hub *(Under Evaluation)*** | Firebase **cannot** host MicroStation MCP or Unreal Engine natively; using Firebase requires a **Hybrid Architecture** (Firebase Cloud Hub + **Local Windows Workstation Bridge** communicating with UE5 over local WebSocket/HTTP). Cloud Functions calling Bentley/LLM APIs require the **Blaze** plan (no base fee, retains free tier, requires billing card + budget alert). |
| **Bentley iTwin Auth & Proxy** | Browser requests directly to `ims.bentley.com/connect/token` fail CORS (`403`). Service tokens (`client_credentials`, `scope=itwin-platform`) must stay on a server/function proxy, and the service app email must be granted a participant role on the target iTwin. |
| **Bridge Dataset** | `Not yet known` — awaiting schema, sample files, and `iTwinId` / `iModelId` in `intake/datasets/`. |
| **Graphic Design & UX** | `TBD` — awaiting visual concept, dragon branding, gamification rules, and Toolsmith UX in `intake/design/`. |
| **Additional Team Inputs** | Ongoing until team declares **"pencils down"**; stage incoming notes and dragon profiles in `intake/`. |

---

## 7. Assumptions, Open Questions & Active Ideation Workstreams

### Active Pre-"Pencils Down" Workstreams (Blocking `PRD.md` → `Ready`)

1. **W1 — Additional Team Inputs & Dragon Roster:** Collect remaining dragon profiles, mentors, and magical powers in `intake/dragons/` and `intake/notes/`.
2. **W2 — Bridge Dataset Intake:** Drop bridge dataset schema/samples and Bentley iTwin / iModel IDs into `intake/datasets/` (`PRD-010`).
3. **W3 — Environment Verification (MicroStation MCP & UE 5.6):** Confirm MicroStation `2026.2+` MCP availability, UE 5.6 + `itwin-unreal-plugin` setup, and whether a fallback dataset is needed (`PRD-008`, `PRD-009`).
4. **W4 — Graphic Design Conceptualization & UX (includes Q4):** Define the visual system, dragon gamification loop, data visualization layout, and Real-Time Toolsmith execution model (`PRD-005`, `PRD-011`, `PRD-012`).
5. **W5 — Stack Selection (Firebase Hybrid vs. Local-First):** Review [`intake/research/stack-firebase-evaluation.md`](intake/research/stack-firebase-evaluation.md) and confirm whether to mount the Cloud Control Plane on Firebase (Blaze + Local Bridge) or run a Local-First Workstation Orchestrator.

### Explicitly Deferred / Non-Blocking Items

- **D1 — Official Name & Mentor for the Real-Time Toolsmith Dragon:** Currently referred to as *Real-Time Toolsmith / Adaptive Software Dragon* (`Charlie_Voice_Notes_Dragon_Analysis.md` §4.2, §7.2).
- **D2 — Exact 2017 Oracle OpenWorld Marshall McLuhan Quote:** Referenced in `Note_20261203_0730.mp3` (§6, §7.1).

---

## 8. Sources and Decisions

### Source Material Imported
- [`Charlie_Voice_Notes_Dragon_Analysis.md`](Charlie_Voice_Notes_Dragon_Analysis.md) — Structured synthesis and verbatim transcripts of 6 voice notes by **Charlie Dunn** (captured/processed 2026-12-03):
  - `Voice Notes/Transitioning to the Imagination Age_2.mp3`
  - `Voice Notes/Note_20261203_0723.mp3`
  - `Voice Notes/Note_20261203_0722.mp3`
  - `Voice Notes/Real-time Software Feature Needs_2.mp3`
  - `Voice Notes/Improving Project Information Flow_2.mp3`
  - `Voice Notes/Note_20261203_0730.mp3`
- [`intake/research/stack-firebase-evaluation.md`](intake/research/stack-firebase-evaluation.md) — Stack & architecture feasibility research evaluating Firebase against MicroStation MCP, Unreal Engine 5 + `itwin-unreal-plugin`, and Bentley iTwin API constraints.

### Confirmed Decisions Log
- **2026-12-03 — Adaptive Ideation Mode ("Pre-Pencils-Down"):** User confirmed many more updates are coming; repo prepared with `intake/` staging and `PRD.md` held in `Draft` until the team agrees to enter "pencils down."
- **2026-12-03 — Expanded Primary Demo Direction:** User confirmed the primary demo expands beyond a standalone cleanroom prototype to connect **MicroStation MCP**, **Unreal Engine + Bentley iTwin plugin**, **graphic design conceptualization**, **bridge dataset connectivity**, and **data visualization + dragon gamification** (added as `PRD-008`–`PRD-012`, `Proposed` status).
- **2026-12-03 — Stack Exploration (Firebase):** User requested evaluating Firebase as the project mount/runtime; technical evaluation completed in [`intake/research/stack-firebase-evaluation.md`](intake/research/stack-firebase-evaluation.md), final stack choice pending team decision.
- **2026-12-03 — Q4 Real-Time Toolsmith Execution Model:** Deferred (`TBD`) pending graphic design and UX team input (`PRD-005`, `PRD-012`).
