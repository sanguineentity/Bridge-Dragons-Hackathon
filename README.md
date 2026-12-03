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
- **Core Prototype Concept — Ideation-to-Programming Decision Simulator:** Unify **[H.R. 8870 (119th Congress — BUILD America 250 Act)](https://www.congress.gov/bill/119th-congress/house-bill/8870)** (~$9B+/yr federal bridge funding + 20% off-system bridge set-aside) with **FHWA SNBI** open data (`B.C.12` Condition Classification, `B.C.13` Lowest Rating, `CS1`–`CS4` element decay) around **1 real Poor-rated US hero bridge** overlooked by political prioritization, weighing 4 live variables: **Financing, Constructability, Utility, and Need**. See [`intake/notes/2026-12-03-hr8870-snbi-3hr-hackathon-plan.md`](intake/notes/2026-12-03-hr8870-snbi-3hr-hackathon-plan.md).
- **3-Hour Hackathon Parallel Tracks:**
  1. **Track 1 — Data & MicroStation MCP (`2026.2`, `copilot mcpstart`):** Canvas the US bridge dataset into `intake/datasets/hero-bridge-snbi.json`, evaluate H.R. 8870 eligibility, and execute MicroStation Python via MCP to highlight `CS3`/`CS4` decay or model conceptual rehab geometry.
  2. **Track 2 — Executive Visualizer (`UE 5.6` + `itwin-unreal-plugin 0.1.28`):** Load the bridge iModel (or fallback glTF/Reality Data asset) with a lightweight UMG HUD toggling **Scenario A (Defer Maintenance → Critical Failure)** vs. **Scenario B (H.R. 8870 Funded Rehab)** across the 4 KPIs.
  3. **Track 3 — Pitch, Incoming Figma Dragon Network & Static Firebase Hosting:** Deploy a **Spark Free-Tier Static Web Companion** on Firebase Hosting (`intake/research/stack-firebase-evaluation.md` §6) combining the incoming Figma dragon-connection concept, hero bridge story, and interactive 4-KPI simulator.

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
| [`PRD.md`](PRD.md) | Canonical Product Requirements Document (currently `Draft`, `PRD-001`–`PRD-016`, Workstreams `W1`–`W5`) |
| [`AGENTS.md`](AGENTS.md) | Non-negotiable SDD & Pre-"Pencils Down" rules for all coding agents |
| [`.github/copilot-instructions.md`](.github/copilot-instructions.md) | GitHub Copilot PRD-first and Spec Kit instructions |
| [`ideation/README.md`](ideation/README.md) | Multi-agent posting board & [`_TEMPLATE.md`](ideation/_TEMPLATE.md) for conflict-free posts |
| [`intake/README.md`](intake/README.md) | Structured staging folders (`notes/`, `dragons/`, `design/`, `datasets/`, `research/`) & Pencils Down checklist |
| [`intake/notes/2026-12-03-hr8870-snbi-3hr-hackathon-plan.md`](intake/notes/2026-12-03-hr8870-snbi-3hr-hackathon-plan.md) | H.R. 8870 + SNBI Ideation-to-Programming concept, 3-hour 3-track plan & 3-minute demo flow |
| [`intake/datasets/README.md`](intake/datasets/README.md) | US bridge canvassing criteria & shared `hero-bridge-snbi.json` schema across all 3 tracks |
| [`intake/design/README.md`](intake/design/README.md) | Staging guide for incoming Figma Dragon Connection concept |
| [`intake/research/stack-firebase-evaluation.md`](intake/research/stack-firebase-evaluation.md) | Stack evaluation & **§6 3-Hour Demo Verdict (Firebase Spark Static Hosting + Local Workstation)** |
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
3. **Preserve `PRD-###` traceability on refreshes:** When merging new inputs into [`PRD.md`](PRD.md) via `speckit-prd-intake`, keep existing requirement IDs (`PRD-001`–`PRD-016`) intact, append new sequential IDs, and log team answers in the **Confirmed Decisions Log**.
4. **Use short-lived branches + Pull Requests:**
   - Ideation / research drops: `ideation/<name>-<topic>`
   - Spec / code slices (once `PRD.md` is `Ready`): `feat/<slice-name>`
   - **Never overwrite another contributor's ideation post** — add a new post or open a PR comment / GitHub Issue to build on it.
5. **Maintain secret & binary hygiene:** Never commit `.env` files, Bentley client IDs/secrets, Firebase service account keys, SAS tokens, or Unreal generated directories (`Binaries/`, `Intermediate/`, `Saved/`, `DerivedDataCache/`).

---

## Active Pre-"Pencils Down" Workstreams (`W1`–`W5`)

Help resolve these 5 workstreams in [`PRD.md`](PRD.md) before the team agrees to mark `PRD.md` **`Ready`** and unlock `/speckit-constitution`:

- **W1 — Additional Team Inputs & Master Dragon Roster:** Collect dragon profiles, mentors, magical powers, and track assignments in [`intake/dragons/`](intake/dragons/) and [`ideation/`](ideation/README.md).
- **W2 — US Bridge Dataset Canvassing & Hero Bridge Selection:** Canvas the US bridge dataset for 1 Poor-rated politically overlooked H.R. 8870 candidate and lock `intake/datasets/hero-bridge-snbi.json` ([`intake/datasets/README.md`](intake/datasets/README.md)) (`PRD-010`, `PRD-014`).
- **W3 — Environment & Asset Verification:** Confirm local Windows **MicroStation `2026.2` (`copilot mcpstart`)** and **Unreal Engine `5.6` + `itwin-unreal-plugin 0.1.28`** (plus base bridge DGN/iModel or fallback glTF) (`PRD-008`, `PRD-009`, `PRD-015`).
- **W4 — Incoming Figma Dragon Connection Concept & UX:** Stage the incoming Figma file in [`intake/design/`](intake/design/README.md) to align dragon connections, gamification, UMG HUD KPIs, and Toolsmith interactions (`PRD-005`, `PRD-011`, `PRD-012`).
- **W5 — Confirm Today's Stack (`Option A-Lite` Recommended):** Confirm **Firebase Hosting (Spark Free Static Web Companion) + Local Windows Workstation** ([`intake/research/stack-firebase-evaluation.md`](intake/research/stack-firebase-evaluation.md) §6) (`PRD-016`).
