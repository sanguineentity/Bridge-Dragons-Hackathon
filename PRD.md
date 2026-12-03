# Flight of Dragons — Product Requirements Document

**Status:** `Draft`  
**Last Updated:** 2026-12-03  
**Framework:** Spec-Driven Development (SDD) via Spec Kit (`.specify/` + `.github/skills/speckit-*`)

> **Intake Notice:** This initial draft was created via `speckit-prd-intake` from the existing project knowledge base ([`Charlie_Voice_Notes_Dragon_Analysis.md`](Charlie_Voice_Notes_Dragon_Analysis.md) and `Voice Notes/`). Unconfirmed details are marked `Not yet known` or `Proposed — Needs Confirmation`. Do **not** proceed to `/speckit-constitution`, `/speckit-specify`, planning, or implementation until open blockers are resolved and this PRD is confirmed as `Ready`.

---

## 1. Problem and Audience

### Target Audience
- **Primary users (from source):** Construction project participants across traditional silos — **Owner, Designer / Design Firm, General Contractor (GC), Trade Contractors, and Field Workers** — with specific emphasis on designers making early technical decisions and practitioners doing active project work who need better real-time visibility. *(Source: `Charlie_Voice_Notes_Dragon_Analysis.md` §3, §4.2, §5; `Transitioning to the Imagination Age_2.mp3`, `Improving Project Information Flow_2.mp3`, `Real-time Software Feature Needs_2.mp3`)*
- **Primary hackathon demo persona:** `Not yet known` (see Open Question Q4).

### Problem Statement
Construction project information currently moves in rigid, one-way channels — **left-to-right** (`Owner → Designer → GC → Trade → Field`) and **top-down** — trapped inside organizational silos and slow, vendor-gated AEC software ecosystems. As a result:
1. **Mis-timed and mis-routed information:** Critical project specifications fail to reach the right decision-maker early enough (e.g., cleanroom piping high/low-point valve specifications missing the design firm until after pipe installation), causing avoidable change orders, rework, schedule risk, and wasted cost. *(Source: `Improving Project Information Flow_2.mp3`)*
2. **Data overload without narrative clarity:** Raw project data and specifications do not match how humans naturally make decisions, pulling practitioners out of flow state. *(Source: `Transitioning to the Imagination Age_2.mp3`, `Note_20261203_0722.mp3`)*
3. **Rigid, slow-evolving tools:** Workers performing active project work request beneficial tool features or views that could immediately improve visibility and decisions, but legacy AEC software platforms (e.g., Bentley, Autodesk) cannot deliver them in time. *(Source: `Real-time Software Feature Needs_2.mp3`)*

### North Star Outcome
Transition construction from the **Information Age** to the **Imagination Age** by unleashing a coordinated **Flight of Dragons** that keeps humans in **flow state** via the **Five Rights**:
1. **The Right Information** (high signal-to-noise, captured with quality at the source)
2. **To Make the Right Decisions**
3. **In the Right Sequence**
4. **At the Right Level of Detail**
5. **At the Right Time**

*(Source: `Charlie_Voice_Notes_Dragon_Analysis.md` §1, §3; `Transitioning to the Imagination Age_2.mp3`)*

---

## 2. MVP User Journey

> *Note: Steps marked `(Proposed — Unconfirmed)` are inferred from Charlie Dunn's cleanroom case study and dragon profiles; confirm or replace them before marking this PRD `Ready`.*

```mermaid
flowchart TD
    start["Project spec or field condition captured at the source\n(e.g., high/low-point piping valve spec)"] --> route["Circular Flow & Early-Design Routing\nDetects dependency before downstream installation\n(Proposed — Unconfirmed)"]
    route --> story["Narrative Paradigm Dragon\nTranslates raw spec/project data into a coherent story\nwith narrative fidelity for the decision-maker"]
    story --> decision{"Human Decision-Maker\nNeeds a better view or tool?"}
    decision -- "No — clarity achieved" --> resolve["Human stays in flow state and resolves early design dot\n(avoids rework/change order)"]
    decision -- "Yes — requests insight" --> toolsmith["Real-Time Toolsmith Dragon\nCreates or updates a custom view/tool on the fly\n(Proposed — Unconfirmed)"]
    toolsmith --> resolve
    resolve --> feedback["Decision & field context loop circularly\nback across Owner, Designer, GC, Trade, and Field"]
```

---

## 3. Scope

### Proposed MVP / Demo Outcome *(Needs Confirmation)*
Demonstrate an end-to-end **Flight of Dragons** scenario (anchored on the **Cleanroom Piping High/Low-Point Valves** case study, or an alternative confirmed by the team) showing:
- Circular information flow with quality at the source (rather than one-way handoffs).
- Proactive surfacing of an early specification dependency to the right decision-maker before downstream installation locks in rework.
- Presentation of project data as a coherent, high-fidelity decision **story** via the **Narrative Paradigm Dragon**.
- On-demand creation or adaptation of a worker-requested view/tool in real time via the **Real-Time Toolsmith Dragon**.

### Later Ideas (Out of First Slice Unless Promoted)
- Integration of additional dragons from the team's full **Master Dragon Roster** (pending import of other team datasets).
- Live bi-directional synchronization across multiple enterprise AEC platforms (Bentley, Autodesk, ERP/PM tools).
- Production multi-project, multi-organization permissions, audit trails, and persistent enterprise storage.
- Inclusion of the exact **Marshall McLuhan** quote from Charlie Dunn's 2017 Oracle OpenWorld presentation in narrative/framing surfaces (`Charlie_Voice_Notes_Dragon_Analysis.md` §6, §7.1).

### Explicit Exclusions
- Replacing existing legacy software frameworks with another rigid, siloed "Agentic AI" or "Wolf Pack Theory" workflow label that reinforces traditional company/role barriers *(Source: `Note_20261203_0723.mp3`)*.
- `Not yet known`: Additional explicit hackathon out-of-scope boundaries (e.g., authentication, live cloud hosting, native XR) — to be confirmed in Open Question Q3.

---

## 4. Requirements

> Priority values: `MVP (Proposed)` means supported by the source material and proposed for the MVP pending participant confirmation; `Later` means deferred beyond the initial demo slice.

| ID | Priority | Requirement (Observable Behavior) | Testable Acceptance Criterion | Source Reference |
| --- | --- | --- | --- | --- |
| **PRD-001** | `MVP (Proposed)` | **Circular Information Flow:** Project updates, specifications, and field realities flow circularly across roles (Owner, Designer, GC, Trade, Field) rather than strictly one-way (left-to-right or top-down), preserving feedback loops across organizational boundaries. | Given an input captured from any role (e.g., an Owner spec or Field observation), the system propagates relevant context to impacted roles and reflects downstream responses back to the originating role in the same loop without manual linear handoff. | `Charlie_Voice_Notes_Dragon_Analysis.md` §3 Principle 1; `Transitioning to the Imagination Age_2.mp3` |
| **PRD-002** | `MVP (Proposed)` | **Quality at the Source (Signal over Noise):** The system captures and validates information close to the actual work and filters out non-essential noise so users receive only the right level of detail for the current decision. | Given noisy/raw project records alongside a critical requirement, the surfaced decision view highlights the actionable signal with provenance to its source and omits irrelevant background data unless requested. | `Charlie_Voice_Notes_Dragon_Analysis.md` §1, §3 Principle 2; `Transitioning to the Imagination Age_2.mp3` |
| **PRD-003** | `MVP (Proposed)` | **Proactive Early-Design Specification Routing:** The Flight detects critical specification dependencies early (e.g., high- and low-point piping valves required by spec) and routes them to the right decision-maker before downstream fabrication, MEP layering, or installation occurs. | Given a benchmark project dataset containing a piping system and an unapplied high/low-point valve specification, the system flags the conflict prior to the installation milestone and routes it directly to the responsible designer view with sequence impact shown. | `Charlie_Voice_Notes_Dragon_Analysis.md` §4.3, §5 Failure Mode A; `Improving Project Information Flow_2.mp3` |
| **PRD-004** | `MVP (Proposed)` | **Narrative Paradigm Dragon (Story-Based Decision Interface):** Rather than dumping raw tabular specs or alerts, the Narrative Paradigm Dragon transforms project data into a coherent, structured story with narrative fidelity tailored to human decision-making (what happened, why it matters, what happens next if unaddressed, and what decision is needed now). | Given a flagged specification conflict or project decision, the user sees a coherent narrative brief grounded in verifiable source facts (no fabricated spec claims) that states the decision needed, sequence stakes, and linked evidence. | `Charlie_Voice_Notes_Dragon_Analysis.md` §4.1, §6; `Note_20261203_0722.mp3` |
| **PRD-005** | `MVP (Proposed)` | **Real-Time Toolsmith / Adaptive Software Dragon:** When a practitioner doing active work requests a new view, filter, visualization, or helper capability to see information better, the dragon generates or updates that tool/view in real time without waiting for a vendor release cycle. | Given a natural-language worker request for a new insight or view (e.g., "show me every pipe run missing high/low-point valves before ceiling close-in"), the system produces a working, interactive view/tool within the live session using the current project data. | `Charlie_Voice_Notes_Dragon_Analysis.md` §4.2, §5 Failure Mode B; `Real-time Software Feature Needs_2.mp3` |
| **PRD-006** | `MVP (Proposed)` | **Flight of Dragons Identity & Cross-Boundary Framing:** The interface and conceptual model embody the *Flight of Dragons* (distinct dragons with named "magical powers" collaborating across silos) rather than generic corporate ticket queues or rigid single-role silos. | Each active capability in the demo is clearly attributed to its dragon persona/power (including the Narrative Paradigm Dragon and the named Real-Time Toolsmith Dragon) and operates visibly across role boundaries. | `Charlie_Voice_Notes_Dragon_Analysis.md` §2; `Note_20261203_0723.mp3` |
| **PRD-007** | `Later` | **Master Dragon Roster Expansion:** Support ingesting and orchestrating additional dragons defined in other team datasets beyond Charlie Dunn's voice notes. | Additional dragon profiles from team datasets can be registered into the Flight with defined magical powers, triggers, and mentors without redesigning the core flow. | `Charlie_Voice_Notes_Dragon_Analysis.md` §2, §4, §7.3 |

---

## 5. Demo Success

> *To be finalized once MVP scope and platform are confirmed.*

A participant or hackathon judge can observe that the MVP succeeds when:
1. **Early Catch Observed:** A hidden specification requirement (e.g., cleanroom high/low-point piping valves) is surfaced *before* simulated MEP/ceiling installation, demonstrating avoided rework and change-order cost (`PRD-001`, `PRD-002`, `PRD-003`).
2. **Story Over Raw Data:** The decision-maker receives a clear, source-backed narrative from the **Narrative Paradigm Dragon** rather than a raw spec table or noisy alert list (`PRD-004`).
3. **Real-Time Tool Adaptation Live:** A user requests a beneficial new view/capability during the demo and the **Real-Time Toolsmith Dragon** creates or updates a working interactive tool on the spot (`PRD-005`).
4. **Cross-Silo Circular Loop:** A decision made in one role visibly loops context back to the rest of the project team (`PRD-001`, `PRD-006`).

---

## 6. Constraints and Dependencies

| Area | Status / Details |
| --- | --- |
| **Target Devices / Form Factor** | `Not yet known` (e.g., desktop web browser demo, tablet field view, or 3D viewer shell). |
| **Platform & Hackathon Stack** | `Not yet known` — *Proposal/Option:* Standalone web app vs. **Bentley iTwin Platform / CesiumJS / StrataKit / MicroStation** (available in `Creative-Futures-Hackathon`). Not yet confirmed in source notes. |
| **Project & BIM/Spec Data Sources** | `Not yet known` — *Proposal/Option:* Curated mock cleanroom piping + spec dataset vs. live Bentley iModel / Cesium ion asset. |
| **AI / LLM Runtime for Dragons** | `Not yet known` — Needed if the Narrative Paradigm Dragon and Real-Time Toolsmith Dragon generate stories/views dynamically at runtime vs. deterministic/hybrid demo logic. |
| **Additional Team Datasets** | Referenced in `Charlie_Voice_Notes_Dragon_Analysis.md` §7 ("other datasets on the nature, philosophy, and architecture of the Flight of Dragons"), not yet present in this workspace. |
| **Hackathon Timebox** | `Not yet known` — Please confirm target demo deadline so MVP slicing stays realistic. |

---

## 7. Assumptions and Open Questions

### Blocking Decisions (Must Resolve Before Marking PRD `Ready`)

1. **Q1 — Other Team Inputs / Dragon Roster:** Are there other team notes, Miro boards, or dragon profiles to import into `PRD.md` now, or should we lock the MVP around Charlie Dunn's voice notes first?
   - *Affects:* Scope, Master Dragon Roster, `PRD-006`, `PRD-007`.
2. **Q2 — Primary Demo Scenario & MVP Slice:** Should the MVP demo center on Charlie's **Cleanroom Piping High/Low-Point Valves** case study (combining early spec routing + Narrative Paradigm story + Real-Time Toolsmith view generation), or a different primary workflow?
   - *Affects:* `PRD-003`, `PRD-004`, `PRD-005`, MVP user journey, and Demo Success.
3. **Q3 — Technology Stack & Bentley / Cesium Integration:** Does this hackathon submission need to integrate with **Bentley iTwin / CesiumJS / StrataKit / MicroStation** (from the `Creative-Futures-Hackathon` starter kit), or should it be a standalone web app with curated/mock construction data?
   - *Affects:* Constraints, feasibility, architecture, and whether we should import the Bentley/Cesium/StrataKit skills and starter templates.
4. **Q4 — Real-Time Toolsmith Dragon Execution Model:** For the hackathon demo, how should the Real-Time Toolsmith Dragon deliver on-demand tools — (a) live AI-generated UI/widget code or schema-driven dynamic views inside the app, (b) parameterized view/filter builder driven by natural language, or (c) pre-wired interactive capability upgrades triggered by worker requests?
   - *Affects:* `PRD-005` acceptance criteria, AI API dependencies, and demo reliability.

### Explicitly Deferred / Non-Blocking Items

- **D1 — Official Name & Mentor for the Real-Time Toolsmith Dragon:** Currently referred to as *Real-Time Toolsmith / Adaptive Software Dragon* (`Charlie_Voice_Notes_Dragon_Analysis.md` §4.2, §7.2). Can be named at any time without blocking architecture.
- **D2 — Exact 2017 Oracle OpenWorld Marshall McLuhan Quote:** Referenced in `Note_20261203_0730.mp3` (§6, §7.1). Useful for pitch/story framing, does not block MVP functionality.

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

### Confirmed Decisions Log
- *None recorded yet — awaiting participant review and answers to Blocking Decisions Q1–Q4.*
