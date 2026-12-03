# Implementation Plan: Flight of Dragons — Version 1.2

**Branch**: `003-dragon-flight-v1-2` | **Date**: 2026-12-03 | **Spec**: [`spec.md`](spec.md)  
**Input**: [`specs/003-dragon-flight-v1-2/spec.md`](spec.md), [`PRD.md`](../../PRD.md) (`Ready`, Version 1.2), and [`intake/notes/2026-12-03-v1-2-release-scope.md`](../../intake/notes/2026-12-03-v1-2-release-scope.md)

## Summary

Deliver **Flight of Dragons (`1.2.0`)** on top of the implemented `002-dragon-flight-v1-1` baseline (`web/`, `intake/design/dragon-topology-v1.json`) to fulfill `PRD-019`–`PRD-022` while preserving all v1.0/v1.1 guarantees (`PRD-001`–`PRD-006`, `PRD-008`–`PRD-018`; `PRD-007` remains `Later`) and **Constitution `v1.1.0` Principles I–V**. Cloud Functions (`functions/`) and `local-mcp-bridge/` contracts remain backward-compatible and require no breaking schema changes.

## Technical Context & Constitution Check

- **Stack**: React `19` / TypeScript `5.8` / Vite `6.2` + `@stratakit/{foundations,mui,icons}` + `@mui/material@^9.5.0` + `cesium@^1.148.1` (`web/`).
- **Constitution `v1.1.0` Principles I–V**:
  - **I (Circular Flow & Five Rights):** Preserves closed `01 Signals → 02 Priorities → 03 Outcomes → 04 Lessons` loop, Metta Help Requests, calm 3-chunk Inspector, and adds calm mobile snap-view ergonomics + `tabular-nums` / `text-wrap` craft.
  - **II (Quality at the Source):** All 4-bridge manifestations (`#1`–`#15`), SNBI/NBE KPIs, Team bios/portraits (`intake/design/assets/team/`), and Dragon Trainer LinkedIn attributions derive strictly from verified repo artifacts (zero LinkedIn scraping).
  - **III (StrataKit + CesiumJS Shell):** Zero `tailwind`, `shadcn`, `bootstrap`, `@itwin/itwinui-react`, `@stratakit/bricks`, `@mui/icons-material`, `sx=`, or `component=`. Uses `--stratakit-space-*` + `figma-tokens.css`, bounded `100dvh` simulator at `/` (with `useDeviceLayout`, `env(safe-area-inset-*)`, swipeable 4-bridge masthead, `>= 44x44px` bottom nav), unlocked `overflow-y: auto` document scroll at `/hackathon-overview`, and GPU-only `transform`/`opacity` `DragonAvatar` animations honoring `prefers-reduced-motion: reduce`.
  - **IV (Secure Blaze Proxy & Safe MCP):** Secrets stay in Cloud Functions; offline deterministic fallback stays zero-error; `local-mcp-bridge/` `AUTO_SAVE = False` unchanged.
  - **V (Traceability & Human Sovereignty):** Traces `PRD-001`–`PRD-006` and `PRD-008`–`PRD-022` cleanly; preserves all Human-in-the-Loop Sovereignty gates.

---

## Disjoint Wave 3 File Ownership

Phase 2 (`contracts-roster-author`) establishes all shared contracts first. Once Phase 2 completes, Phase 3 authors execute in parallel on **strictly disjoint files**:

| Author | Exclusive Owned Files |
| --- | --- |
| **`contracts-roster-author`** *(Phase 2)* | `intake/design/dragon-topology-v1.json`, `web/src/types.ts`, `web/src/data/mockData.ts`, `web/package.json` (`1.2.0`) |
| **`layout-mobile-author`** *(Phase 3A)* | `web/src/hooks/useDeviceLayout.ts` *(new)*, `web/src/hooks/useBoundedContainer.ts` *(new)*, `web/src/App.tsx`, `web/src/components/InspectorAside.tsx`, `web/src/components/CesiumBridgeStage.tsx`, `web/src/styles/app.css` |
| **`avatar-manifestation-author`** *(Phase 3B)* | `web/src/components/DragonAvatar.tsx` *(new)*, `web/src/styles/dragon-avatar.css` *(new, imported by `DragonAvatar.tsx`)*, `web/src/components/DragonAtlasTopology.tsx`, `web/src/components/DsmMatrixAndMcpView.tsx` |
| **`overview-subpage-author`** *(Phase 3C)* | `web/src/data/hackathonOverviewData.ts` *(new)*, `web/src/components/HackathonOverviewPage.tsx` *(new)*, `web/src/styles/hackathon-overview.css` *(new, imported by `HackathonOverviewPage.tsx`)* |

> **Ownership Boundary Rule:** `avatar-manifestation-author` imports `./dragon-avatar.css` directly in `DragonAvatar.tsx` (never edits `app.css` or `App.tsx`); `overview-subpage-author` imports `./hackathon-overview.css` directly in `HackathonOverviewPage.tsx` and imports team portraits via static ES imports from `../../../intake/design/assets/team/*.jpg` (never edits `intake/design/assets/team/` or `App.tsx`); `layout-mobile-author` wires `<HackathonOverviewPage />` and `<DragonAvatar />` using the exact exported props/types below.

---

## Exact TypeScript & Data Contracts (`web/src/types.ts` + `mockData.ts`)

`contracts-roster-author` MUST preserve all v1.1 exports and add these exact v1.2 contracts:

```ts
// Routing & Device Layout (PRD-019, PRD-020, PRD-022)
export type AppRoute = "/" | "/hackathon-overview";
export type MobileSnapView = "stage" | "inspector" | "atlas" | "dsm";

export interface DeviceLayoutState {
  viewportWidth: number;
  viewportHeight: number;
  isTabletOrSmaller: boolean; // matchMedia (max-width: 900px)
  isPhone: boolean;           // matchMedia (max-width: 640px)
  isCoarsePointer: boolean;   // matchMedia (pointer: coarse)
  isMobileLayout: boolean;    // isTabletOrSmaller || (isCoarsePointer && viewportWidth <= 1024)
  orientation: "portrait" | "landscape";
}

// Expressive DragonAvatar & Reactions (PRD-021)
export type DragonAvatarElement = "fire" | "aether" | "forge" | "verdant" | "shepherd";
export type DragonReactionType =
  | "idle"
  | "awakening"
  | "summoning"
  | "ring-of-fire"
  | "forge-beam"
  | "zen-celebration";

// Per-Bridge Manifestations across Master Roster #1-#15 (PRD-021)
export interface BridgeSlotManifestation {
  slot: "01" | "02" | "03" | "04" | "hub";
  atlasTargetId: AtlasSelectionId;
  rosterNumber: number; // 1..15
  dragonName: string;
  mentorOrLineage: string;
  magicalPower: string;
  bridgeTrigger: string;
  avatarElement: DragonAvatarElement;
  defaultReaction: DragonReactionType;
}

export interface BridgeManifestationProfile {
  bridgeId: string;
  bridgeLabel: string;
  slots: BridgeSlotManifestation[]; // exact 5 entries: 01, 02, 03, 04, hub (#10 Shepherd)
}

// /hackathon-overview Data Contracts (PRD-022)
export interface OverviewSection {
  id: string;
  stepNumber: string;
  title: string;
  summary: string;
  highlights: string[];
}

export interface TeamMemberProfile {
  id: "clark-ellis" | "brey-tucker" | "eloise-yalovitser" | "jingchao-feng";
  name: string;
  role: string;
  dragonCredits: string;
  portraitAssetKey?: "clark-ellis" | "brey-tucker" | "eloise-yalovitser";
  bioParagraphs: string[]; // Clark Ellis: 3 paragraphs; others: concise bio/credit
  linkedinUrl?: string;
}

export interface DragonTrainerProfile {
  id: "chris-luebkeman" | "romulo-bertoya" | "elisa-lopez-hernandez" | "charlie-dunn";
  name: string;
  dragonCredits: string;
  focusSummary: string;
  linkedinUrl: string;
}
```

### `web/src/data/mockData.ts` Exports (`contracts-roster-author`)
Preserve all v1.1 exports and add:
- `BRIDGE_MANIFESTATIONS_BY_ID: Record<string, BridgeManifestationProfile>` covering all 4 PA bridges and all 15 Master Roster entries (`#1`–`#15`):
  - `000000000026334` (Ohl St): `01` `#3` Regenerative Future (Chris Luebkeman), `02` `#6` Storytelling / Narrative Paradigm (Charlie Dunn / Walter Fisher), `03` `#13` Real-Time Toolsmith (Charlie Dunn), `04` `#11` Zen Dragon (Eloise Yalovitser), `hub` `#10` Shepherd (Jingchao Feng).
  - `000000000002394` (Blvd of the Allies): `01` `#4` Metta Dragon (Elisa López Hernández), `02` `#8` Incentive Alignment (Clark Ellis), `03` `#9` Critical Chain CCPM (Clark Ellis), `04` `#12` DSM Dragon, `hub` `#10` Shepherd (Jingchao Feng).
  - `000000000022452` (W. Washington St): `01` `#15` Proactive Spec & Signal Scout (Charlie Dunn), `02` `#7` Enlightenment Dragon (Brey Tucker / Fred Brooks), `03` `#1` Ignis-Flow (4-Agent Flow Swarm), `04` `#14` Cognitive Bandwidth Dragon (Art Markman), `hub` `#10` Shepherd (Jingchao Feng).
  - `000000000009967` (Route 30 By-Pass): `01` `#2` Ignis-Terra, `02` `#7` Enlightenment Dragon (Brey Tucker), `03` `#5` WorldBuilder Dragon (Rómulo Bertoya / Alex McDowell), `04` `#8` Incentive Alignment (Clark Ellis), `hub` `#10` Shepherd (Jingchao Feng).
- `getBridgeManifestations(bridgeId: string): BridgeManifestationProfile`
- `getDragonAvatarElement(targetId: AtlasSelectionId): DragonAvatarElement`

---

## Component & Integration Blueprint

1. **`layout-mobile-author`**:
   - `useDeviceLayout.ts`: Subscribes to `matchMedia("(max-width: 900px)")`, `matchMedia("(max-width: 640px)")`, `matchMedia("(pointer: coarse)")`, `visualViewport` (`resize`/`scroll`), and `window` `resize`/`orientationchange` to return `DeviceLayoutState`.
   - `useBoundedContainer.ts`: Uses `ResizeObserver` on container/floating HUD refs to compute safe clamped dimensions/offsets (`clampedMaxWidth`, `clampedMaxHeight`, `offsetX`, `offsetY`) within viewport margins across `1280x800` to ultrawide.
   - `App.tsx`:
     - Manages `route: AppRoute` via `window.location.pathname`, `window.history.pushState`, and `popstate` (`/` vs. `/hackathon-overview`), syncing `document.body`/`<Root>` route class so `/` enforces bounded `100dvh` while `/hackathon-overview` enables `overflow-y: auto`.
     - Provides masthead navigation button to switch cleanly between Simulator (`/`) and Hackathon Overview (`/hackathon-overview`).
     - Renders swipeable 4-bridge masthead strip (`touch-pan-x` / horizontal scroll-snap) and, when `deviceLayout.isMobileLayout` is true, renders a `>= 44x44px` thumb-zone bottom navigation bar (`3D Stage`, `Inspector`, `Dragon Atlas`, `DSM & MCP`) inside `env(safe-area-inset-bottom)`.
     - Derives active `DragonReactionType` (`awakening` on bridge switch/orchestrate, `summoning` while orchestrating, `ring-of-fire` when coupled DSM tether/LRM alert is selected, `forge-beam` on Toolsmith/MCP dispatch, `zen-celebration` on Zen step/sign-off) and passes it to `DragonAtlasTopology` and `InspectorAside`.
   - `InspectorAside.tsx`: Integrates `<DragonAvatar />` compact badge in the dragon persona header, displays active bridge manifestation metadata for the selected slot, uses `ResizeObserver` bounding + `@container` layout + `tabular-nums`.
   - `CesiumBridgeStage.tsx`: Triggers `viewer.resize()` cleanly on `ResizeObserver` / `mobileSnapView` transitions so Cesium WebGL renders crisply on both desktop and `390x844` mobile.
   - `app.css`: Enforces `--stratakit-space-*` rhythm, `clamp()`, `text-wrap: balance/pretty`, `tabular-nums`, `@container` queries, `100dvh` + `env(safe-area-inset-*)`, swipeable masthead pills, and `min-width: 44px; min-height: 44px` bottom nav & snap views.

2. **`avatar-manifestation-author`**:
   - `DragonAvatar.tsx` & `dragon-avatar.css`: Renders animated portrait frames around the existing dragon artwork (`emberwatch.png`, `aetherwing.png`, `ironmaw.png`, `verdantcoil.png`, `ledger-star.svg` for Shepherd `#10`) with CSS classes per `element` (`fire`, `aether`, `forge`, `verdant`, `shepherd`) and `reaction` (`idle`, `awakening`, `summoning`, `ring-of-fire`, `forge-beam`, `zen-celebration`), strictly animating `transform` and `opacity` only and wrapping animations cleanly with `@media (prefers-reduced-motion: reduce)`.
   - `DragonAtlasTopology.tsx`: Replaces static `<img>` portrait badges with `<DragonAvatar />`, displays the active bridge's bespoke Roster `#1`–`#15` manifestation badge (`#N Name — Mentor`) on Slots `01`–`04` and `Hub` via `getBridgeManifestations(activeBridge.bridgeId)`, and maintains `1280x800` non-overlapping DSM orbital placement.
   - `DsmMatrixAndMcpView.tsx`: Surfaces the active bridge's manifestation summary badges and applies `@container` + `tabular-nums` + `--stratakit-space-*` bounding.

3. **`overview-subpage-author`**:
   - `hackathonOverviewData.ts`: Exports the **6 canonical review sections**, the **Team cards** (`Clark Ellis` with full 3-paragraph bio + `clark-ellis.jpg`, `Aubrey "Brey" Tucker` + `brey-tucker.jpg` + `https://www.linkedin.com/in/breytucker/`, `Eloise Yalovitser` + `eloise-yalovitser.jpg` + `https://www.linkedin.com/in/eloise-yalovitser-641992183`, and `Jingchao Feng` `#10 Shepherd` credit), and the **4 Dragon Trainer cards** (`Dr. Chris Luebkeman` `https://www.linkedin.com/in/chrisluebkeman`, `Rómulo Bertoya` `https://www.linkedin.com/in/romulo-bertoya`, `Elisa López Hernández` `https://www.linkedin.com/in/elisalopezhernandez`, `Charlie Dunn` `https://www.linkedin.com/in/projectstory`).
   - `HackathonOverviewPage.tsx` & `hackathon-overview.css`: Renders inside StrataKit semantic landmarks with `overflow-y: auto` document scroll, fluid `clamp()` typography, `text-wrap: balance/pretty`, `tabular-nums` KPI summary, accessible external links, and a prominent **"Launch Live Simulator"** button returning to `/` via `onNavigate("/")`.
