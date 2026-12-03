# Staging & Source Intake (`intake/`)

> **Post-"Pencils Down" Status (`2026-12-03`):** [`PRD.md`](../PRD.md) is now **`Ready` (Version 1.0)** and implementation is tracked in [`specs/001-dragon-atlas-simulator/`](../specs/001-dragon-atlas-simulator/). Files in `intake/` serve as the canonical staged source datasets, Figma tokens/assets, Master Dragon Roster, and architecture decisions feeding `web/`, `functions/`, and `local-mcp-bridge/`.

## Staging Folders

| Folder | Purpose | Key Files |
| --- | --- | --- |
| `intake/notes/` | Raw meeting notes, Miro exports, voice transcripts, brainstorm docs | `2026-12-03-hr8870-snbi-3hr-hackathon-plan.md` |
| `intake/dragons/` | Dragon profiles, magical powers, mentors, and gamification mechanics | `Dragon_List_v1.md`, `DSM_Dragon_Agent_Handoff.md` |
| `intake/design/` | Graphic design concepts, Figma exports, CSS tokens, topology JSON | `figma-dragon-connections.md`, `figma-tokens.css`, `dragon-topology-v1.json`, `assets/` |
| `intake/datasets/` | Bridge dataset schemas, PA SNBI/NBE extracts, canonical JSON/GeoJSON | `hero-bridge-snbi.json`, `pa-poor-bridges-sample.geojson`, `bridge-candidates-deep-review.md` |
| `intake/research/` | Technical spikes, architecture evaluations, policy & stack briefs | `stack-firebase-evaluation.md`, `BILLS-119hr8870ih.pdf` |

*(Root sources like `Charlie_Voice_Notes_Dragon_Analysis.md` and `Voice Notes/` remain valid provenance artifacts.)*

## How Post-"Pencils Down" Updates Work

If any new material arrives in `intake/`:
1. Run `speckit-prd-intake` pointing at the new file(s).
2. **Preserve existing requirement IDs (`PRD-001`–`PRD-018`)** and confirmed baseline decisions—never renumber or silently drop prior requirements.
3. Log every scope change in `PRD.md` → **Confirmed Decisions Log** and reconcile `specs/001-dragon-atlas-simulator/` before modifying production code.

## "Pencils Down" Checklist (Completed `2026-12-03`)

- [x] **Dragon Roster & Figma Connection Map:** Figma Two-Layer Dragon Atlas staged in `intake/design/` (`figma-dragon-connections.md`, `figma-tokens.css`, `dragon-topology-v1.json`, `assets/`) and unified with the 15-entry Master Dragon Roster (`Dragon_List_v1.md`).
- [x] **Hero & 4-Candidate PA Bridge Dataset Locked:** PA SNBI + NBE datasets canvassed under H.R. 8870 and published in `intake/datasets/hero-bridge-snbi.json` (anchored on `000000000026334` Ohl St + 3 full candidates) and `intake/datasets/pa-poor-bridges-sample.geojson`.
- [x] **Production Visualization & CAD Pipeline Confirmed:** **StrataKit Viewer Shell + CesiumJS (`cesium@^1.148.1`)** in `web/` paired with **MicroStation `2026.2+` MCP (`copilot mcpstart`)** via `local-mcp-bridge/`.
- [x] **Cloud Control Plane Committed:** **`bridge-dragons-hackathon` on Firebase Blaze** (`firebase.json`, Hosting, Firestore `The Ledger` + `mcpJobs`, Cloud Functions 2nd Gen, Firebase Storage) per `intake/research/stack-firebase-evaluation.md` v1.0 Update.
- [x] **Explicit Team Sign-Off:** Team confirmed **"pencils down"** (`2026-12-03`), marked `PRD.md` **`Ready`**, ratified `.specify/memory/constitution.md`, and created `specs/001-dragon-atlas-simulator/`.
