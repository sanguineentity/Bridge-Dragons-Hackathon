# Graphic Design & Dragon Concept Artifacts (`intake/design/`)

> **Status (`2026-12-03`):** Figma Dragon Atlas intake is complete and promoted into the production **StrataKit Viewer Shell + CesiumJS (`cesium@^1.148.1`)** application at [`web/`](../../web/) (deployed via **`bridge-dragons-hackathon`** Firebase Hosting).

## Staged Design Artifacts

1. **Figma Link & Frame Summary:** [`figma-dragon-connections.md`](figma-dragon-connections.md) — Figma file structure, Two-Layer Dragon Model (4 Atlas stakeholders + `The Ledger` + 6 DSM constraints), exact Atlas Dark hex tokens, and Relay status colors.
2. **Design Tokens & Topology Contract:**
   - [`figma-tokens.css`](figma-tokens.css) — CSS custom properties for Atlas Dark surfaces, dragon accents, and Relay status colors.
   - [`dragon-topology-v1.json`](dragon-topology-v1.json) — Machine-readable Two-Layer Dragon Model linking `01 Emberwatch`, `02 Aetherwing`, `03 Ironmaw`, `04 Verdantcoil`, `The Ledger` (`Shepherd` watchdog), clockwise handoffs (`01 Signals`..`04 Lessons`), 6 DSM nodes, 12 typed tethers, and Master Dragon Roster personas.
3. **Cropped Visual Assets (`intake/design/assets/`):**
   - `emberwatch.png`, `aetherwing.png`, `ironmaw.png`, `verdantcoil.png`, and `ledger-star.svg` — consumed directly by [`web/`](../../web/).

## Design Alignment Rules

- Follow [`AGENTS.md`](../../AGENTS.md) and [`.specify/memory/constitution.md`](../../.specify/memory/constitution.md) Principle III (**StrataKit + CesiumJS Unified Viewer Shell**).
- Keep `CS1`–`CS4` / Poor-rating color semantics consistent across **MicroStation Python DGN highlighting**, **CesiumJS `Cesium3DTileStyle` material/member states**, and the **`web/` StrataKit Inspector & Dragon Atlas**.
- Pair Relay relationship colors (`#3549DA`, `#146147`, `#AC2646`, `#774700`) with distinct line styles (`dotted`, `solid`, `double`, `dashed`) so color is never the sole cue.
