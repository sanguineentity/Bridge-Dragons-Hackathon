# Bridge Dragons Hackathon — Flight of Dragons

Shared GitHub repository, **Spec-Driven Development (SDD)** workspace, and **multi-agent ideation & staging hub** for the **Flight of Dragons** hackathon team.

- **Repository:** https://github.com/sanguineentity/Bridge-Dragons-Hackathon
- **Framework:** Spec-Driven Development via Spec Kit ([`.specify/`](.specify/), [`.github/skills/speckit-*`](.github/skills/), and [`AGENTS.md`](AGENTS.md))

> **Current Phase: Adaptive Ideation (`Pre-"Pencils Down"`)**  
> [`PRD.md`](PRD.md) is intentionally held in **`Draft`** while the team iterates on dragon definitions, the bridge dataset, MicroStation MCP connectivity, Unreal Engine + Bentley iTwin integration, graphic design/UX, and stack choices.  
> **All AI agents and contributors:** Do **not** run `speckit-constitution`, `speckit-specify`, or start production app implementation until the team explicitly signals **"pencils down"** and confirms [`PRD.md`](PRD.md) as **`Ready`**.

---

## Project Vision & Demo Direction

- **North Star:** Transition construction and infrastructure from the **Information Age** to the **Imagination Age** by unleashing a coordinated **Flight of Dragons** that keeps humans in **flow state** via the **Five Rights** (Right Information, Right Decisions, Right Sequence, Right Level of Detail, Right Time), **Circular Information Flow**, and **Quality at the Source** (see [`Charlie_Voice_Notes_Dragon_Analysis.md`](Charlie_Voice_Notes_Dragon_Analysis.md)).
- **Expanding Hackathon Demo Pillars:**
  1. **MicroStation MCP (`2026.2+`):** Live Windows desktop DGN context & safe design sync (with `microstation-headless` / prepared dataset fallback).
  2. **Unreal Engine 5.6 + Bentley `itwin-unreal-plugin`:** Immersive 3D Bridge iModel & Saved Views stage driven by dragon events.
  3. **Bridge Dataset Connectivity:** Real bridge engineering/inspection data feeding dragon narratives and visualizations.
  4. **Interactive Data Visualization & Dragon Gamification:** Flow-state visual interface and dragon gameplay reinforcing cross-silo collaboration.
  5. **Graphic Design Conceptualization & UX:** Cohesive dragon personas, storytelling interface (`Narrative Paradigm Dragon`), and real-time adaptive tooling (`Real-Time Toolsmith Dragon`).

---

## Purpose of This Repository

This repo serves three connected roles during the hackathon:

1. **Multi-Agent Posting Board ([`ideation/`](ideation/README.md)):** A conflict-free drop-zone where teammates and external AI agents (Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, etc.) post chronological proposals, dragon profiles, architecture spikes, and feedback using [`ideation/_TEMPLATE.md`](ideation/_TEMPLATE.md).
2. **Structured Source Staging & Research ([`intake/`](intake/README.md)):** Categorized team deliverables (`notes/`, `dragons/`, `design/`, `datasets/`, `research/`) staged for incremental `speckit-prd-intake` refreshes into [`PRD.md`](PRD.md).
3. **Canonical Spec-Driven Build Workspace ([`PRD.md`](PRD.md) → [`.specify/`](.specify/) → `specs/`):** The single source of truth for confirmed requirements, project constitution, feature specs, technical plans, and implementation once the team enters "pencils down."

---

## Spec-Driven Development (SDD) Framework

This project adopts the SDD workflow from [Creative-Futures-Hackathon](https://github.com/Luiz-felm/Creative-Futures-Hackathon/tree/main#spec-driven-development-sdd):

```mermaid
flowchart LR
    subgraph setup["Once per project (After Pencils Down)"]
        prd["Confirm PRD.md\n(Draft → Ready)"] --> constitution["Create Constitution\n(/speckit-constitution)"]
    end

    subgraph cycle["Repeat for each vertical feature slice"]
        specify["Specify\n(/speckit-specify)"] --> plan["Plan\n(/speckit-plan)"] --> tasks["Tasks\n(/speckit-tasks)"] --> implement["Implement\n(/speckit-implement)"]
        implement -->|"Next feature slice"| specify
    end

    constitution --> specify
```

### SDD Skills Reference

| Phase | Skill(s) | Purpose |
| --- | --- | --- |
| **1. PRD** | `speckit-prd-intake`, `speckit-prd-create` | Import notes/datasets/posts into [`PRD.md`](PRD.md) or create a PRD from text |
| **2. Constitution** | `speckit-constitution` | Establish project-wide principles in [`.specify/memory/constitution.md`](.specify/memory/constitution.md) *(locked until `PRD.md` is `Ready`)* |
| **3. Specify** | `speckit-specify`, `speckit-clarify` | Define one testable vertical slice linked to `PRD-###` IDs and resolve ambiguities |
| **4. Plan** | `speckit-plan` | Produce technical implementation plan (`plan.md`) |
| **5. Tasks** | `speckit-tasks` | Generate dependency-ordered work items (`tasks.md`) |
| **6. Implement** | `speckit-implement` | Execute tasks and verify against acceptance criteria |
| **Quality Gates** | `speckit-checklist`, `speckit-analyze`, `speckit-converge` | Validate specs, cross-check artifacts, and reconcile code with spec |

---

## Repository Map

| Path | Role |
| --- | --- |
| [`PRD.md`](PRD.md) | Canonical Product Requirements Document (currently `Draft`, `PRD-001`–`PRD-012`, Workstreams `W1`–`W5`) |
| [`AGENTS.md`](AGENTS.md) | Non-negotiable SDD & Pre-"Pencils Down" rules for all coding agents |
| [`.github/copilot-instructions.md`](.github/copilot-instructions.md) | GitHub Copilot PRD-first and Spec Kit instructions |
| [`ideation/README.md`](ideation/README.md) | Multi-agent posting board & [`_TEMPLATE.md`](ideation/_TEMPLATE.md) for conflict-free posts |
| [`intake/README.md`](intake/README.md) | Structured staging folders (`notes/`, `dragons/`, `design/`, `datasets/`, `research/`) & Pencils Down checklist |
| [`intake/research/stack-firebase-evaluation.md`](intake/research/stack-firebase-evaluation.md) | Technical evaluation of Hybrid Firebase + Local Bridge vs. Local-First Orchestrator |
| [`Charlie_Voice_Notes_Dragon_Analysis.md`](Charlie_Voice_Notes_Dragon_Analysis.md) | Structured analysis & verbatim transcripts of Charlie Dunn's voice notes |
| [`Voice Notes/`](Voice%20Notes/) | Source audio recordings |
| [`.specify/`](.specify/) | Spec Kit templates, PowerShell scripts, and workflow definitions |
| [`.github/skills/`](.github/skills/) | 34 skills (11 `speckit-*` + 23 Bentley/MicroStation/Unreal/iTwin/Cesium/StrataKit domain skills) |
| [`.github/agents/`](.github/agents/) | 5 specialized coach agents (`product-spec-coach`, `hackathon-concierge`, `idea-discovery-coach`, `itwin-cesium-architect`, `stratakit-ui-coach`) |
| [`.agents/skills.json`](.agents/skills.json) | Antigravity skill discovery manifest pointing to `.github/skills` |
| [`.gitignore`](.gitignore) | Excludes secrets (`.env`, service accounts), Firebase/Node/Python caches, and Unreal generated folders |

---

## Quick Start for Teammates & External AI Agents

Before modifying files or opening a PR, please follow these ground rules:

1. **Read [`AGENTS.md`](AGENTS.md) (and [`.github/copilot-instructions.md`](.github/copilot-instructions.md)), [`PRD.md`](PRD.md), and [`stack-firebase-evaluation.md`](intake/research/stack-firebase-evaluation.md) first.** Respect the `PRD.md` status (`Draft` vs. `Ready`) and do not jump ahead into unconfirmed implementation specs.
2. **Post new discussion/proposals in [`ideation/`](ideation/README.md) and stage artifacts in [`intake/`](intake/README.md):**
   - For multi-agent discussion, research spikes, or proposals, copy [`ideation/_TEMPLATE.md`](ideation/_TEMPLATE.md) to a new file:
     ```text
     ideation/YYYY-MM-DD-<teammate-or-agent>-<short-topic>.md
     ```
   - For structured source drops (voice notes, dragon profiles, graphic design exports, bridge datasets, architecture research), place them in `intake/notes/`, `intake/dragons/`, `intake/design/`, `intake/datasets/`, or `intake/research/`.
3. **Preserve `PRD-###` traceability on refreshes:** When merging new inputs into [`PRD.md`](PRD.md) via `speckit-prd-intake`, keep existing requirement IDs (`PRD-001`–`PRD-012`) intact, append new sequential IDs, and log team answers in the **Confirmed Decisions Log**.
4. **Use short-lived branches + Pull Requests:**
   - Ideation / research drops: `ideation/<name>-<topic>`
   - Spec / code slices (once `PRD.md` is `Ready`): `feat/<slice-name>`
   - **Never overwrite another contributor's ideation post** — add a new post or open a PR comment / GitHub Issue to build on it.
5. **Maintain secret & binary hygiene:** Never commit `.env` files, Bentley client IDs/secrets, Firebase service account keys, SAS tokens, or Unreal generated directories (`Binaries/`, `Intermediate/`, `Saved/`, `DerivedDataCache/`).

---

## Active Pre-"Pencils Down" Workstreams (`W1`–`W5`)

Help resolve these 5 workstreams in [`PRD.md`](PRD.md) before the team agrees to mark `PRD.md` **`Ready`** and unlock `/speckit-constitution`:

- **W1 — Additional Team Inputs & Master Dragon Roster:** Collect dragon profiles, mentors, and magical powers in [`intake/dragons/`](intake/dragons/) and [`ideation/`](ideation/README.md).
- **W2 — Bridge Dataset Intake:** Stage bridge dataset schemas/samples and Bentley iTwin / iModel IDs in [`intake/datasets/`](intake/datasets/) (`PRD-010`).
- **W3 — Environment Verification:** Verify local Windows **MicroStation `2026.2+` MCP** access and **Unreal Engine `5.6` + `itwin-unreal-plugin`** setup (or confirm fallback data) (`PRD-008`, `PRD-009`).
- **W4 — Graphic Design Conceptualization & UX:** Define visual identity, dragon gamification loop, data visualization layout, and the `Real-Time Toolsmith Dragon` execution model in [`intake/design/`](intake/design/) (`PRD-005`, `PRD-011`, `PRD-012`).
- **W5 — Stack Selection:** Decide between **Option A (Hybrid Firebase Cloud Hub + Local Windows Bridge)** and **Option B (Local-First Workstation Orchestrator)** using [`intake/research/stack-firebase-evaluation.md`](intake/research/stack-firebase-evaluation.md).
