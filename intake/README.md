# Adaptive Ideation Staging (`intake/`)

This workspace is currently in **Adaptive Ideation (Pre-"Pencils Down")** mode. While the team continues expanding dragon profiles, bridge dataset details, MicroStation MCP / Unreal Engine integration plans, graphic design concepts, and stack decisions, `PRD.md` remains intentionally in **`Draft`** status.

## Where to Drop New Team Inputs

Place incoming ideation artifacts into the corresponding subfolder so they can be cleanly traced and ingested into `PRD.md` without losing prior decisions:

| Folder | Purpose | Examples |
| --- | --- | --- |
| `intake/notes/` | Raw meeting notes, Miro exports, voice transcripts, brainstorm docs | Workshop transcripts, team alignment summaries |
| `intake/dragons/` | Dragon profiles, magical powers, mentors, and gamification mechanics | Master Dragon Roster entries, persona definitions |
| `intake/design/` | Graphic design concepts, UX wireframes, visual identity, interactive mockups | Figma exports, dragon artwork, dashboard wireframes |
| `intake/datasets/` | Bridge dataset schemas, sample exports, iModel / changeset IDs (no secrets!) | CSV/JSON schemas, sample bridge inspection records |
| `intake/research/` | Technical spikes, architecture evaluations, stack feasibility notes | `stack-firebase-evaluation.md`, MCP/UE5 setup checks |

*(Existing root sources like `Charlie_Voice_Notes_Dragon_Analysis.md` and `Voice Notes/` remain valid source material and do not need to be moved.)*

## How Incremental `speckit-prd-intake` Refreshes Work

Whenever new material arrives in `intake/` (or elsewhere in the workspace):
1. Run `speckit-prd-intake` pointing at the new file(s) or notes.
2. **Preserve existing requirement IDs (`PRD-001` through `PRD-016`+)** and confirmed baseline decisions—never renumber or silently drop prior requirements.
3. Append new requirements with the next sequential `PRD-###` ID and mark unconfirmed items as `Proposed (Ideation — Pre-Pencils-Down)` or `Not yet known`.
4. Log every team decision and conflict resolution in `PRD.md` → **Confirmed Decisions Log**.

## "Pencils Down" Checklist (Unlocking `PRD.md` → `Ready`)

Before flipping `PRD.md` from `Draft` to `Ready` and running `speckit-constitution` / `speckit-specify`:
- [ ] **Dragon Roster & Figma Connection Map:** Incoming Figma dragon-connection concept staged in `intake/design/` and core demo dragons agreed upon.
- [ ] **Hero Neglected US Bridge Locked:** US bridge condition dataset canvassed under H.R. 8870 + SNBI and 1 hero Poor-rated candidate saved in `intake/datasets/hero-bridge-snbi.json`.
- [ ] **3-Hour Demo Pipeline Confirmed:** MicroStation `2026.2` (`copilot mcpstart`) + Unreal Engine `5.6` (`itwin-unreal-plugin 0.1.28`) + base bridge DGN/iModel (or fallback glTF) verified.
- [ ] **Stack Committed:** Confirm **Option A-Lite (Firebase Hosting Free Spark Static Web Companion + Local Workstation)** per `intake/research/stack-firebase-evaluation.md` §6.
- [ ] **Explicit Team Sign-Off:** Team agrees to enter **"pencils down"** for ideation and confirms `PRD.md` as **`Ready`**.
