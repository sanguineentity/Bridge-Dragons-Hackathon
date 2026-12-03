# Tasks: Flight of Dragons — Version 1.2

**Input**: Design documents from [`specs/003-dragon-flight-v1-2/`](.)  
**Prerequisites**: [`plan.md`](plan.md), [`spec.md`](spec.md), [`PRD.md`](../../PRD.md) (`Ready`, Version 1.2), [`2026-12-03-v1-2-release-scope.md`](../../intake/notes/2026-12-03-v1-2-release-scope.md)

## Format: `[ID] [P?] [Owner] Description`

- **[P]**: Can execute in parallel once Phase 2 SDD contracts are complete (strictly disjoint file ownership per `plan.md`)
- **Owners**: `sdd-spec` (Phase 1), `contracts-roster-author` (Phase 2), `layout-mobile-author` / `avatar-manifestation-author` / `overview-subpage-author` (Phase 3), Verification & Close-out (Phase 4)

---

## Phase 1: SDD Intake, Constitution & Specification Foundation (`sdd-spec`)

- [X] T001 Stage `intake/notes/2026-12-03-v1-2-release-scope.md` capturing dynamic text/window bounding, `useDeviceLayout` automatic mobile UX, expressive `DragonAvatar` animations, all 15 Master Roster (`#1`–`#15`) per-bridge manifestations, and `/hackathon-overview` judge subpage requirements (`PRD-019`–`PRD-022`)
- [X] T002 Bump `PRD.md` to `Ready (Version 1.2)` adding `PRD-019`–`PRD-022` while preserving all v1.0/v1.1 guarantees (`PRD-001`–`PRD-006`, `PRD-008`–`PRD-018`; `PRD-007` remains `Later`)
- [X] T003 Amend `.specify/memory/constitution.md` to `v1.1.0` adding `/hackathon-overview` unlocked `overflow-y: auto` document scroll alongside `/` bounded `100dvh` simulator, Desktop (`1440x900`, `1280x800`) + Mobile (`390x844`) verification gates, and `PRD-001`–`PRD-022` traceability
- [X] T004 Create `specs/003-dragon-flight-v1-2/{spec.md,plan.md,tasks.md}`, update `.specify/feature.json` to `{"feature": "003-dragon-flight-v1-2", "status": "in_progress", "prd": "PRD.md"}`, and update `AGENTS.md` to Version `1.2`

**Checkpoint**: Version `1.2` SDD contracts and disjoint Wave 3 file ownership locked.

---

## Phase 2: Contracts & 15-Roster Per-Bridge Manifestation Data (`contracts-roster-author`)

> **Blocking Prerequisite for Wave 3 UI Authors:** Defines shared TypeScript interfaces and bridge manifestation resolvers in `web/src/types.ts` and `web/src/data/mockData.ts`.

- [X] T005 [contracts-roster-author] Update `intake/design/dragon-topology-v1.json` (`version: "1.2.0"`) with bridge-specific manifestation overrides spanning all 15 Master Roster entries (`#1`–`#15`) across `000000000026334`, `000000000002394`, `000000000022452`, and `000000000009967` (`PRD-021`)
- [X] T006 [contracts-roster-author] Extend `web/src/types.ts` with v1.2 contracts from `plan.md`: `AppRoute`, `MobileSnapView`, `DeviceLayoutState`, `DragonAvatarElement`, `DragonReactionType`, `BridgeSlotManifestation`, `BridgeManifestationProfile`, `OverviewSection`, `TeamMemberProfile`, and `DragonTrainerProfile` (`PRD-019`–`PRD-022`)
- [X] T007 [contracts-roster-author] Add `BRIDGE_MANIFESTATIONS_BY_ID`, `getBridgeManifestations(bridgeId)`, and `getDragonAvatarElement(targetId)` to `web/src/data/mockData.ts`, and bump `web/package.json` to `"1.2.0"` (`PRD-021`)

**Checkpoint**: `web/src/types.ts` and `web/src/data/mockData.ts` export all v1.2 contracts cleanly.

---

## Phase 3: Parallel Wave 3 Implementation (Disjoint File Ownership)

### Stream A — Dynamic Bounding, Automatic Mobile Detection & Shell Routing (`layout-mobile-author`)

- [X] T008 [P] [layout-mobile-author] Create `web/src/hooks/useDeviceLayout.ts` combining `matchMedia` (`900px` / `640px`), `(pointer: coarse)`, `visualViewport`, and `orientation`, and `web/src/hooks/useBoundedContainer.ts` providing `ResizeObserver` viewport/HUD clamping (`PRD-019`, `PRD-020`)
- [X] T009 [P] [layout-mobile-author] Update `web/src/App.tsx`, `web/src/components/InspectorAside.tsx`, and `web/src/components/CesiumBridgeStage.tsx` to support History API routing (`/` vs. `/hackathon-overview`), swipeable 4-bridge masthead, `>= 44x44px` mobile bottom nav + snap views (`stage` | `inspector` | `atlas` | `dsm`), `DragonAvatar` reaction propagation (`awakening`, `summoning`, `ring-of-fire`, `forge-beam`, `zen-celebration`), active manifestation metadata, and `ResizeObserver`-synced Cesium resize (`PRD-019`, `PRD-020`, `PRD-021`, `PRD-022`)
- [X] T010 [P] [layout-mobile-author] Update `web/src/styles/app.css` with `--stratakit-space-*` rhythm, `clamp()`, `text-wrap: balance/pretty`, `font-variant-numeric: tabular-nums`, CSS `@container` rules, `100dvh` + `env(safe-area-inset-*)` simulator shell, swipeable masthead strip, `>= 44x44px` thumb-zone bottom navigation & snap views, and `1280x800` to ultrawide bounding (`PRD-019`, `PRD-020`)

### Stream B — Expressive `DragonAvatar` & 15-Roster Per-Bridge Manifestations (`avatar-manifestation-author`)

- [X] T011 [P] [avatar-manifestation-author] Create `web/src/components/DragonAvatar.tsx` and `web/src/styles/dragon-avatar.css` rendering animated Fire, Aether, Forge, Verdant, and Shepherd `#10` portraits with 5 GPU-only (`transform`/`opacity`) reactions (`awakening`, `summoning`, `ring-of-fire`, `forge-beam`, `zen-celebration`) and full `@media (prefers-reduced-motion: reduce)` support (`PRD-021`)
- [X] T012 [P] [avatar-manifestation-author] Update `web/src/components/DragonAtlasTopology.tsx` and `web/src/components/DsmMatrixAndMcpView.tsx` to render `<DragonAvatar />` on Atlas cards and Shepherd `#10` hub, manifest each bridge's bespoke Roster `#1`–`#15` slots (`getBridgeManifestations`), and apply `@container` + `tabular-nums` + `--stratakit-space-*` bounding without `1280x800` DSM overlap (`PRD-018`, `PRD-019`, `PRD-021`)

### Stream C — Judge-Ready `/hackathon-overview` Subpage (`overview-subpage-author`)

- [X] T013 [P] [overview-subpage-author] Create `web/src/data/hackathonOverviewData.ts` containing the 6 canonical review sections, Team cards (Clark Ellis with 3-paragraph bio + `clark-ellis.jpg`, Aubrey "Brey" Tucker + `brey-tucker.jpg` + LinkedIn, Eloise Yalovitser + `eloise-yalovitser.jpg` + LinkedIn, plus Jingchao Feng `#10` credit), and 4 Dragon Trainer cards (Dr. Chris Luebkeman, Rómulo Bertoya, Elisa López Hernández, Charlie Dunn) with verified LinkedIn URLs (`PRD-022`)
- [X] T014 [P] [overview-subpage-author] Create `web/src/components/HackathonOverviewPage.tsx` and `web/src/styles/hackathon-overview.css` inside StrataKit landmarks with unlocked `overflow-y: auto` document scrolling, `clamp()`, `text-wrap: balance/pretty`, `tabular-nums`, mobile `390x844` responsiveness, and 1-click return CTA to `/` (`PRD-019`, `PRD-022`)

---

## Phase 4: Multi-Viewport Verification, Static Compliance & SDD Close-Out

- [X] T015 Run `npm run build` in `web/` and `functions/`, run `node local-mcp-bridge/bridge-daemon.mjs --dry-run --once`, and verify zero StrataKit forbidden imports/props (`tailwind`, `shadcn`, `bootstrap`, `itwinui`, `@stratakit/bricks`, `@mui/icons-material`, `sx=`, `component=`) and zero client-side secrets (`PRD-016`)
- [X] T016 Verify rendered `web/` across **Desktop (`1440x900` and `1280x800`)** and **Mobile (`390x844`)** on both `/` and `/hackathon-overview`: confirm `0` console/page/network errors, `0` horizontal overflow, active WebGL CesiumJS canvas on `/`, `>= 44x44px` mobile bottom nav & swipeable masthead, all 15 Roster (`#1`–`#15`) per-bridge manifestations, `DragonAvatar` GPU reactions + `prefers-reduced-motion`, and unlocked `overflow-y: auto` scroll + all Team/Trainer cards on `/hackathon-overview` (`PRD-019`–`PRD-022`)
- [X] T017 Close out `specs/003-dragon-flight-v1-2/tasks.md` (`[x]`) and `.specify/feature.json` (`"status": "implemented"`) after verification passes
