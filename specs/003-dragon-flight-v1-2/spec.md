# Feature Specification: Flight of Dragons — Version 1.2 (Responsive Craft, Living Avatars, 15-Roster Manifestations & Judge Overview)

**Feature Branch**: `003-dragon-flight-v1-2`  
**Created**: 2026-12-03  
**Status**: Ready for Implementation  
**Canonical PRD**: [`PRD.md`](../../PRD.md) (`Ready`, Version 1.2)  
**Scope Intake**: [`intake/notes/2026-12-03-v1-2-release-scope.md`](../../intake/notes/2026-12-03-v1-2-release-scope.md)  
**PRD Coverage**: `PRD-001`–`PRD-006`, `PRD-008`–`PRD-022` (`PRD-007` remains `Later` for standalone conversational/backlog expansions)  
**Constitution**: [`.specify/memory/constitution.md`](../../.specify/memory/constitution.md) (`v1.1.0`)

## User Scenarios & Testing

### User Story 1 - High-Craft Dynamic Bounding Across Desktop & Ultrawide Viewports (Priority: P1)

A municipal engineer or hackathon judge opens Flight of Dragons on viewports spanning `1280x800` laptops, `1440x900` workstations, and ultrawide monitors (`>= 1920px`). Every heading, bridge title, floating HUD overlay, Atlas card, DSM table, and Inspector metric adapts smoothly using `--stratakit-space-*` rhythm, fluid `clamp()` sizing, `text-wrap: balance` / `text-wrap: pretty`, `font-variant-numeric: tabular-nums`, CSS `@container` queries, and `ResizeObserver`-backed floating/window clamping—eliminating clipping, horizontal overflow, floating HUD collisions, and numerical jitter when toggling Scenario A vs. Scenario B (`PRD-002`, `PRD-012`, `PRD-019`).

**Independent Test**: Load `/` at `1280x800`, `1440x900`, and `1920x1080`, switch across all 3 tabs and all 4 PA bridges, toggle Scenario A/B, and verify zero horizontal overflow (`scrollWidth <= clientWidth`), `tabular-nums` metric stability, unclipped floating HUD panels via `ResizeObserver`, and preserved v1.1 `1280x800` Atlas/DSM/Inspector fit.

**Acceptance Scenarios**:

1. **Given** `/` loaded at `1280x800`, `1440x900`, or `1920x1080`, **When** switching tabs (`Split Command Stage`, `Two-Layer Dragon Atlas`, `DSM Matrix & MCP`) and Inspector sub-tabs (`Decision` | `Dragon` | `Tools & Ledger`), **Then** headings wrap cleanly (`text-wrap: balance`), body copy wraps via `text-wrap: pretty`, all KPI/SNBI/CCPM/Ledger numbers align with `tabular-nums`, and `document.documentElement.scrollWidth <= window.innerWidth`.
2. **Given** a floating HUD element, tooltip/persona drawer, or container card resized dynamically, **When** `ResizeObserver` and `@container` queries evaluate available viewport bounds, **Then** floating overlays clamp cleanly inside visible viewport margins without overlapping masthead controls or clipping off-edge.

---

### User Story 2 - Automatic Mobile Detection & One-Handed Touch Ergonomics (Priority: P1)

A field engineer or judge opens the live Firebase Hosting URL on a phone (`390x844` portrait or landscape). Without manual toggles, `useDeviceLayout` detects the compact/coarse-pointer environment (`matchMedia` `<= 900px` / `<= 640px`, `(pointer: coarse)`, `visualViewport`, `orientation`) and automatically presents a `100dvh` shell padded with `env(safe-area-inset-*)`, a **swipeable 4-bridge masthead**, and a **`>= 44x44px` thumb-zone bottom navigation bar** driving snap views across the 3D Stage, Inspector, Dragon Atlas, and DSM & MCP (`PRD-001`, `PRD-009`, `PRD-012`, `PRD-020`).

**Independent Test**: Emulate a `390x844` touch device (`hasTouch: true`) on `/`, verify `useDeviceLayout` switches automatically to mobile touch mode, swipe/select across all 4 PA bridges in the masthead, verify all bottom nav hit targets measure `>= 44x44px`, cycle snap views (`3D Stage`, `Inspector`, `Dragon Atlas`, `DSM & MCP`), and confirm zero horizontal overflow and active CesiumJS rendering.

**Acceptance Scenarios**:

1. **Given** a `390x844` coarse-pointer viewport, **When** `/` loads, **Then** `useDeviceLayout` activates mobile mode automatically, constrains the simulator shell to `100dvh` with `env(safe-area-inset-*)`, renders a horizontally swipeable 4-bridge masthead, and keeps `scrollWidth <= clientWidth`.
2. **Given** the mobile thumb-zone bottom navigation bar, **When** measuring interactive buttons/tabs and tapping between views, **Then** every interactive nav control meets `>= 44x44px` bounding box dimensions and snaps smoothly between `3D Stage`, `Inspector`, `Dragon Atlas`, and `DSM & MCP`.

---

### User Story 3 - Expressive `DragonAvatar` Portraits & Per-Bridge Roster `#1`–`#15` Manifestations (Priority: P1)

A practitioner switches across the 4 Pennsylvania bridges and interacts with dragons, DSM *Rings of Fire*, Toolsmith/MCP dispatches, and Zen milestones. Each Atlas persona (**Fire / `01 Emberwatch`**, **Aether / `02 Aetherwing`**, **Forge / `03 Ironmaw`**, **Verdant / `04 Verdantcoil`**, and **Shepherd `#10` Hub**) renders an expressive `DragonAvatar` with GPU-composited (`transform`/`opacity`) animations and 5 state reactions (`awakening`, `summoning`, `ring-of-fire`, `forge-beam`, `zen-celebration`) that respect `prefers-reduced-motion: reduce`. Simultaneously, switching bridges activates that bridge's bespoke magical manifestations spanning all **15 Master Roster entries (`#1`–`#15`)** (`PRD-003`, `PRD-004`, `PRD-005`, `PRD-006`, `PRD-011`, `PRD-018`, `PRD-021`).

**Independent Test**: Switch across all 4 PA bridges in Tab 2 (`Two-Layer Dragon Atlas`) and `InspectorAside`, verify all 15 Roster entries (`#1`–`#15`) manifest in their exact assigned bridge slots (`01`–`04` and `Hub`), trigger each of the 5 reaction states, verify GPU-only `transform`/`opacity` animations, and verify `@media (prefers-reduced-motion: reduce)` halts oscillatory motion cleanly.

**Acceptance Scenarios**:

1. **Given** any of the 4 PA bridges selected, **When** inspecting Atlas Slots `01`–`04` and the Center `Hub`, **Then** each slot manifests the exact bridge-assigned Master Roster dragon:
   - `000000000026334` (Ohl St): `01` Regenerative Future (`#3`, Chris Luebkeman), `02` Storytelling / Narrative Paradigm (`#6`, Charlie Dunn / Walter Fisher), `03` Real-Time Toolsmith (`#13`, Charlie Dunn), `04` Zen Dragon (`#11`, Eloise Yalovitser), `Hub` Shepherd (`#10`, Jingchao Feng).
   - `000000000002394` (Blvd of the Allies): `01` Metta Dragon (`#4`, Elisa López Hernández), `02` Incentive Alignment (`#8`, Clark Ellis), `03` Critical Chain CCPM (`#9`, Clark Ellis), `04` DSM Dragon (`#12`), `Hub` Shepherd (`#10`, Jingchao Feng).
   - `000000000022452` (W. Washington St): `01` Proactive Spec & Signal Scout (`#15`, Charlie Dunn), `02` Enlightenment Dragon (`#7`, Brey Tucker / Fred Brooks), `03` Ignis-Flow (`#1`, 4-Agent Flow Swarm), `04` Cognitive Bandwidth Dragon (`#14`, Art Markman), `Hub` Shepherd (`#10`, Jingchao Feng).
   - `000000000009967` (Route 30 By-Pass): `01` Ignis-Terra (`#2`), `02` Enlightenment Dragon (`#7`, Brey Tucker), `03` WorldBuilder Dragon (`#5`, Rómulo Bertoya / Alex McDowell), `04` Incentive Alignment (`#8`, Clark Ellis), `Hub` Shepherd (`#10`, Jingchao Feng).
2. **Given** `DragonAvatar` portraits rendered in `DragonAtlasTopology` and `InspectorAside`, **When** triggering selection/orchestrate (`awakening` / `summoning`), DSM *Ring of Fire* tether (`ring-of-fire`), Toolsmith/MCP dispatch (`forge-beam`), or Zen milestone/sign-off (`zen-celebration`), **Then** the corresponding `DragonAvatar` animates using GPU `transform`/`opacity` only, and disables continuous motion when `prefers-reduced-motion: reduce` is enabled.

---

### User Story 4 - Judge-Ready `/hackathon-overview` Subpage with Team & Dragon Trainers Showcase (Priority: P1)

A hackathon judge clicks **"Hackathon Overview"** in the masthead (or visits `/hackathon-overview` directly via Firebase Hosting rewrite). Using History API routing (`pushState` / `popstate`), the viewport transitions cleanly from the bounded `100dvh` simulator shell (`/`) into an unlocked `overflow-y: auto` editorial briefing featuring **6 canonical review sections**, **Team cards** (Clark Ellis with his 3-paragraph bio, Aubrey "Brey" Tucker with LinkedIn link, Eloise Yalovitser with LinkedIn link, and Jingchao Feng `#10` Shepherd credit), and **4 Dragon Trainer cards** (Dr. Chris Luebkeman, Rómulo Bertoya, Elisa López Hernández, Charlie Dunn) with verified LinkedIn attribution links and a one-click CTA back to `/` (`PRD-016`, `PRD-022`).

**Independent Test**: Navigate to `/hackathon-overview` via masthead button and direct URL load across `1440x900`, `1280x800`, and `390x844`; verify unlocked vertical document scrolling (`overflow-y: auto`), all 6 canonical sections, Team portraits (`clark-ellis.jpg`, `brey-tucker.jpg`, `eloise-yalovitser.jpg`) + Clark's 3-paragraph bio + Jingchao Feng credit + all verified LinkedIn URLs, 4 Dragon Trainer cards, and clean History API return to `/`.

**Acceptance Scenarios**:

1. **Given** `/` or direct navigation to `/hackathon-overview`, **When** `/hackathon-overview` renders on Desktop (`1440x900`, `1280x800`) or Mobile (`390x844`), **Then** vertical document scrolling (`overflow-y: auto`) works smoothly without trapping scroll inside `100dvh`, and all 6 canonical review sections render cleanly with zero horizontal overflow.
2. **Given** Section 6 (Team & Dragon Trainers Showcase), **When** inspected, **Then** it displays Clark Ellis (portrait + 3-paragraph bio), Aubrey "Brey" Tucker (portrait + `https://www.linkedin.com/in/breytucker/`), Eloise Yalovitser (portrait + `https://www.linkedin.com/in/eloise-yalovitser-641992183`), Jingchao Feng (`#10 Shepherd` credit), and the 4 Dragon Trainers: Dr. Chris Luebkeman (`https://www.linkedin.com/in/chrisluebkeman`), Rómulo Bertoya (`https://www.linkedin.com/in/romulo-bertoya`), Elisa López Hernández (`https://www.linkedin.com/in/elisalopezhernandez`), and Charlie Dunn (`https://www.linkedin.com/in/projectstory`).

---

### Edge Cases

- **History API Routing & Cesium WebGL Lifecycle:** Switching from `/` to `/hackathon-overview` and back via masthead click or browser Back/Forward (`popstate`) MUST cleanly unmount/remount or preserve the CesiumJS WebGL context with `0` WebGL errors and `0` console errors, and restore `100dvh` simulator lock on `/` vs. `overflow-y: auto` on `/hackathon-overview`.
- **Keyboard & VisualViewport Resize on Mobile:** Opening a mobile input (such as Metta `"HelpRequest"` or `"Ask Toolsmith"`) shrinks `window.visualViewport.height`; `useDeviceLayout` MUST adapt safely without hiding inputs behind the bottom thumb-zone nav.
- **`prefers-reduced-motion: reduce`:** All `DragonAvatar` idle breaths and reaction keyframes (`awakening`, `summoning`, `ring-of-fire`, `forge-beam`, `zen-celebration`) MUST halt oscillatory CSS animations under `@media (prefers-reduced-motion: reduce)` while still communicating state via static Atlas/Relay visual indicators.
- **No LinkedIn Scraping / Static Attribution Only:** Team and Trainer LinkedIn URLs render strictly as safe external anchor links (`target="_blank" rel="noopener noreferrer"`); build scripts and runtime code MUST NEVER fetch or scrape LinkedIn.
- **Preservation of v1.0 / v1.1 Guarantees:** All `PRD-001`–`PRD-006` and `PRD-008`–`PRD-018` behaviors (4-bridge data parity, `/api/dragon/orchestrate` offline fallback, Firestore `createdAt`/`timestamp` sync, Human-in-the-Loop Sovereignty gates, `local-mcp-bridge/` multi-bridge support) MUST remain intact (`PRD-007` remains `Later`).

## Requirements

### Functional Requirements

- **FR-001 (`PRD-019`, `PRD-002`, `PRD-012`)**: Implement dynamic text & window bounding across `web/src/styles/app.css`, `InspectorAside.tsx`, `DragonAtlasTopology.tsx`, `DsmMatrixAndMcpView.tsx`, and `useBoundedContainer.ts` using `--stratakit-space-*` tokens, `clamp()`, `text-wrap: balance`/`pretty`, `font-variant-numeric: tabular-nums`, CSS `@container` queries, and `ResizeObserver` floating HUD/popover clamping across `1280x800` to ultrawide viewports.
- **FR-002 (`PRD-020`, `PRD-012`)**: Implement automatic mobile detection via `web/src/hooks/useDeviceLayout.ts` (`matchMedia` `<= 900px` & `<= 640px`, `pointer: coarse`, `visualViewport`, `orientation`), `100dvh` + `env(safe-area-inset-*)` simulator shell, swipeable 4-bridge masthead, and `>= 44x44px` thumb-zone bottom navigation + snap views (`3D Stage`, `Inspector`, `Dragon Atlas`, `DSM & MCP`) verified at `390x844`.
- **FR-003 (`PRD-021`, `PRD-006`, `PRD-018`)**: Implement `web/src/components/DragonAvatar.tsx` + `dragon-avatar.css` supporting Fire, Aether, Forge, Verdant, and Shepherd `#10` animated portraits with 5 GPU-composited (`transform`/`opacity`) `prefers-reduced-motion`-safe reactions (`awakening`, `summoning`, `ring-of-fire`, `forge-beam`, `zen-celebration`), and implement bridge-specific manifestations spanning all 15 Master Roster entries (`#1`–`#15`) across Ohl St, Blvd of the Allies, West Washington St, and Route 30 By-Pass in `dragon-topology-v1.json` and `mockData.ts`.
- **FR-004 (`PRD-022`, `PRD-016`)**: Implement History API routing (`/` and `/hackathon-overview`) in `App.tsx` + `HackathonOverviewPage.tsx` + `hackathonOverviewData.ts` + `hackathon-overview.css` with unlocked `overflow-y: auto` vertical document scrolling, 6 canonical judge review sections, Team cards (Clark Ellis 3-paragraph bio, Aubrey "Brey" Tucker, Eloise Yalovitser, Jingchao Feng `#10` credit, using team portraits from `intake/design/assets/team/`), and 4 Dragon Trainer cards (Dr. Chris Luebkeman, Rómulo Bertoya, Elisa López Hernández, Charlie Dunn).
- **FR-005 (`PRD-001`–`PRD-006`, `PRD-008`–`PRD-018`)**: Preserve all v1.0 and v1.1 functional contracts, Cloud Functions 2nd Gen routes, `local-mcp-bridge/` safe MCP operations, and StrataKit-only UI compliance.

## Success Criteria

- **SC-001**: `npm run build` in `web/` (`1.2.0`) and `functions/` exits `0`, and `node local-mcp-bridge/bridge-daemon.mjs --dry-run --once` passes cleanly.
- **SC-002**: Live browser verification on **Desktop (`1440x900` and `1280x800`)** and **Mobile (`390x844`)** across `/` (all 3 tabs / snap views & all 4 bridges) and `/hackathon-overview` confirms `0` console errors, `0` page errors, `0` failed network requests, `0` horizontal overflow (`scrollWidth <= clientWidth`), active WebGL CesiumJS canvas on `/`, `>= 44x44px` mobile bottom nav hit targets, unlocked `overflow-y: auto` scroll on `/hackathon-overview`, and clean `prefers-reduced-motion` handling on `DragonAvatar`.
- **SC-003**: Static audit confirms `0` StrataKit forbidden patterns (`tailwind`, `shadcn`, `bootstrap`, `itwinui`, `@stratakit/bricks`, `@mui/icons-material`, `sx=`, `component=`) and `0` client-side secrets.
- **SC-004**: All `PRD-001`–`PRD-006` and `PRD-008`–`PRD-022` requirements trace cleanly through `spec.md`, `plan.md`, and `tasks.md` (`PRD-007` remains `Later`).
