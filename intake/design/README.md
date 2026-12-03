# Graphic Design & Dragon Concept Staging (`intake/design/`)

## Incoming Artifact (Workstream W4)
A **Figma file** is coming soon containing the initial visual concept for **how the Dragons connect to one another** (the Flight of Dragons network topology, dragon personas, and circular information flow across stakeholders).

## What to Stage Here When Figma Arrives
1. **Figma Link & Frame Summary:** Create `intake/design/figma-dragon-connections.md` with the Figma share URL (no private credentials), frame names, node/edge legend (how each dragon connects to the others), and color/typography tokens.
2. **Exported Visual Assets:** Drop exported PNG/SVG diagrams and dragon icons into `intake/design/assets/` so they can be embedded directly into:
   - The **Firebase Hosting Static Web Companion** (interactive Dragon Network + H.R. 8870 / SNBI Decision Simulator).
   - The **Unreal Engine 5.6 UMG HUD** (consistent KPI badges, Scenario A/B colors, and dragon attribution icons).
   - The **3-minute Pitch Deck** (slides illustrating the Ideation-to-Programming gap and Flight of Dragons architecture).

## Design Alignment Rules
- Follow [`AGENTS.md`](../../AGENTS.md): treat diagrams as source evidence, label any inferred connections clearly, and refresh `PRD.md` via `speckit-prd-intake` before locking implementation specs.
- Keep `CS1`–`CS4` / Poor-rating color semantics consistent across **MicroStation Python DGN highlighting**, **Unreal Engine 5.6 material overrides**, and the **Web Companion**.
