# Flight of Dragons Constitution

## Core Principles

### I. Circular Flow & Five Rights

Every feature, view, and agent interaction MUST replace rigid one-way (`Owner -> Designer -> GC -> Trade -> Field` or top-down) information channels with a closed circular feedback loop (`01 Signals -> 02 Priorities -> 03 Outcomes -> 04 Lessons`) logged in `The Ledger`. Every output MUST honor the **Five Rights**: the Right Information, to Make the Right Decisions, in the Right Sequence, at the Right Level of Detail, at the Right Time—preventing cognitive overload and keeping human practitioners in flow state.

### II. Quality at the Source & Verifiable Provenance

Engineering claims, structural condition states (`B.C.12`, `B.C.13`, `CS1`–`CS4`), policy eligibility (**H.R. 8870** / STAG / 20% off-system set-aside), and cost/duration KPIs MUST be traced to verified source datasets (`intake/datasets/hero-bridge-snbi.json`, `pa-poor-bridges-sample.geojson`, `PA26.geojson`, NBE exports) or live MicroStation DGN/iTwin queries—never fabricated. Every dragon brief, Toolsmith action, and Ledger entry MUST carry explicit source provenance and timestamp metadata.

### III. StrataKit + CesiumJS Unified Viewer Shell

All browser UI in `web/` MUST use **StrataKit** (`@stratakit/foundations`, `@stratakit/mui`, `@stratakit/icons`, `@mui/material@^9.5.0`) wrapped in `<Root>` inside a compliant **StrataKit Viewer Shell** with semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`), a confined loading `<Backdrop>`, and **CesiumJS (`cesium@^1.148.1`)** as the sole 3D visualization engine. Forbidden libraries and patterns (`tailwindcss`, `shadcn`, `bootstrap`, `@itwin/itwinui-react`, `@stratakit/bricks`, `@mui/icons-material`, `sx=` props, and `component=` props on MUI elements) MUST NOT be introduced. Design tokens MUST derive from `intake/design/figma-tokens.css` (Atlas Dark + Relay semantic colors paired with line styles for accessibility) and `--stratakit-space-*` fluid layout scales (`clamp()`, `text-wrap: balance/pretty`, `tabular-nums`, CSS `@container` + `ResizeObserver` clamping). The simulator route (`/`) MUST remain a bounded `100dvh` workspace (automatically adapting to mobile/touch viewports via `useDeviceLayout`, `env(safe-area-inset-*)`, swipeable 4-bridge masthead, and `>= 44x44px` bottom thumb-zone navigation), while the judge-facing `/hackathon-overview` subpage (via client-side History API routing) MUST unlock clean vertical document scrolling (`overflow-y: auto`). Expressive `DragonAvatar` animations MUST use GPU-composited `transform`/`opacity` keyframes only and honor `prefers-reduced-motion: reduce`.

### IV. Secure Firebase Blaze Proxy & Safe MicroStation MCP Operations

Bentley iTwin `client_credentials`, `client_secret` values, Mesh Export SAS renewal, and AI Dragon orchestration MUST run exclusively inside **Cloud Functions (2nd Gen)** on **`bridge-dragons-hackathon` (Firebase Blaze)**—never inside `VITE_*` browser bundles or unauthenticated client calls. Local CAD edits via **MicroStation `2026.2+` MCP (`copilot mcpstart`)** MUST flow through the Local Windows Workstation Bridge (`mcpJobs` queue), discover tools at runtime, back up DGNs before writes, avoid filesystem-capable key-ins, and degrade gracefully to `microstation-headless`, `.glb` fast-loop meshes, or `no-microstation-fallback` / local seeded Ledger mode when offline or unconfigured.

### V. Spec-Driven Traceability & Human Sovereignty

All implementation MUST trace directly to a **`Ready`** `PRD.md` (`PRD-001`–`PRD-006` and `PRD-008`–`PRD-022`; `PRD-007` remains `Later`) and an approved feature slice under `specs/<feature>/` tracked in `.specify/feature.json`. Scope changes MUST update `PRD.md` first and reconcile spec/plan/tasks artifacts before code changes. AI dragons illuminate dependencies, *Rings of Fire*, and Fever Chart buffer burn, but **final programming, engineering, and CAD write decisions remain under explicit human-in-the-loop sovereignty**.

## Technical Constraints & Architecture Standards

- **Cloud Control Plane (`bridge-dragons-hackathon`, Firebase Blaze):** Firebase Hosting (`web/dist`), Cloud Firestore (`bridges/{bridgeId}`, `ledger`, `mcpJobs`), Cloud Functions 2nd Gen (`itwinProxy`, `dragonOrchestrate` on `nodejs22`), and Firebase Storage (`assets/**`, `models/**`).
- **3D & Geospatial Runtime:** CesiumJS `cesium@^1.148.1` with token-free OpenStreetMap (`maximumLevel: 19`) / terrain fallback, Bentley iTwin Mesh Export 3D Tiles (with Cloud Function 1-hour SAS renewal), procedural/fast-loop `.glb` bridge archetypes, and dynamic `Cesium3DTileStyle` condition-state filtering.
- **Data & Dragon Contracts:** Canonical bridge profiles in `intake/datasets/hero-bridge-snbi.json` + `pa-poor-bridges-sample.geojson`; unified Two-Layer Dragon Model topology in `intake/design/dragon-topology-v1.json` (`01 Emberwatch`, `02 Aetherwing`, `03 Ironmaw`, `04 Verdantcoil`, `The Ledger`, 6 DSM constraints, 12 typed tethers, and Master Dragon Roster mappings).
- **Secret Hygiene:** `.env`, service account keys, OAuth tokens, `node_modules/`, `dist/`, `.firebase/`, and `*.tsbuildinfo` MUST remain excluded via `.gitignore` and never be committed.

## Development Workflow & Quality Gates

- **Spec Kit Lifecycle:** Confirm `PRD.md` (`Ready`) -> Amend `.specify/memory/constitution.md` -> Author `spec.md`, `plan.md`, and `tasks.md` under the active `specs/<feature>/` directory -> Implement across `web/`, `functions/`, and `local-mcp-bridge/` -> Verify builds and multi-viewport live browser rendering.
- **Verification Gates Before Push/Deploy:** `npm run build` in `web/` and `functions/` MUST exit `0`; `web/src/` MUST pass static checks for zero forbidden UI imports/props and zero client-side secrets; live browser preview MUST pass across **Desktop (`1440x900` and `1280x800`)** and **Mobile (`390x844`)** on both `/` (bounded `100dvh` simulator, active WebGL CesiumJS canvas, zero horizontal overflow, clean dynamic bounding) and `/hackathon-overview` (unlocked `overflow-y: auto` vertical document scroll, 6 canonical sections, Team & Trainer cards) with zero console errors, zero page errors, and zero failed network requests.

## Governance

This Constitution supersedes ad-hoc implementation conventions across the repository. Amendments require documenting the change rationale, updating `PRD.md` if scope is affected, incrementing the semantic version (`MAJOR` for principle removals/incompatible changes, `MINOR` for new principles/material expansions, `PATCH` for clarifications), and updating `Last Amended`. All feature specs, plans, pull requests, and verification sign-offs MUST confirm compliance with Principles I–V and [`AGENTS.md`](../../AGENTS.md).

**Version**: 1.1.0 | **Ratified**: 2026-12-03 | **Last Amended**: 2026-12-03
