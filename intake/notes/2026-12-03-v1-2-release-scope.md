# Flight of Dragons — Version 1.2 Release Scope (Responsive Craft, Living Avatars, 15-Roster Manifestations & Judge Overview)

**Staged:** `2026-12-03`  
**Baseline:** `PRD.md` v1.1 (`002-dragon-flight-v1-1` implemented)  
**Target Release:** `Version 1.2` (`003-dragon-flight-v1-2`)  
**Governance Check:** Reconciled against [`.specify/memory/constitution.md`](../../.specify/memory/constitution.md) (`v1.1.0`, Principles I–V) before updating `PRD.md` and `specs/003-dragon-flight-v1-2/`.  
**Strict Exclusions Preserved:** Zero non-StrataKit UI libraries (`tailwind`, `shadcn`, `bootstrap`, `@itwin/itwinui-react`, `@stratakit/bricks`, `@mui/icons-material`, `sx=`, `component=`), zero client-side secrets, `PRD-007` remains `Later` (standalone conversational/backlog expansions), and zero LinkedIn scraping.

---

## 1. Release Intent & Five Pillars

Version `1.2` elevates **Flight of Dragons** from a `1280x800` desktop-first v1.1 command center into a **multi-viewport, physically expressive, judge-ready demonstration platform** without adding UI bloat or breaking v1.0/v1.1 guarantees (`PRD-001`–`PRD-006`, `PRD-008`–`PRD-018`):

1. **High-Craft Dynamic Text & Window Bounding (`PRD-019`):** Fluid typography, tabular figures, CSS container queries, and `ResizeObserver` viewport/container clamping so text, floating HUD overlays, drawers, and cards stay crisp and unclipped from `1280x800` laptops to ultrawide monitors.
2. **Automatic Mobile Detection & Touch UX (`PRD-020`):** Automatic device/viewport detection via a dedicated `useDeviceLayout` hook delivering a swipeable 4-bridge masthead, `>= 44x44px` thumb-zone bottom navigation, safe-area inset handling, and snap views for phones and tablets (`390x844` verified).
3. **Expressive `DragonAvatar` Portrait Animations (`PRD-021`):** Living GPU-composited portrait rigs for Fire (`01 Emberwatch`), Aether (`02 Aetherwing`), Forge (`03 Ironmaw`), Verdant (`04 Verdantcoil`), and Shepherd (`#10` Watchdog hub) with 5 state-driven reactions (`awakening`, `summoning`, `ring-of-fire`, `forge-beam`, `zen-celebration`) that honor `prefers-reduced-motion: reduce`.
4. **Per-Bridge Magical Manifestations Across All 15 Master Roster Entries (`#1`–`#15`) (`PRD-021`):** Each of the 4 Pennsylvania bridges activates distinct, bridge-faithful dragon manifestations across Slots `01`–`04` and the `Hub` (`#10 Shepherd`), spanning every entry `#1`–`#15` in [`intake/dragons/Dragon_List_v1.md`](../dragons/Dragon_List_v1.md).
5. **Judge-Ready `/hackathon-overview` Subpage (`PRD-022`):** Client-side History API routing (`/` vs. `/hackathon-overview`) unlocking clean vertical document scrolling (`overflow-y: auto`), presenting 6 canonical judge review sections, Team cards (with existing portraits in [`intake/design/assets/team/`](../design/assets/team/) and Jingchao Feng `#10` credit), and 4 Dragon Trainer cards.

---

## 2. Pillar 1 — High-Craft Dynamic Text & Window Bounding (`PRD-019`)

- **Fluid Scale & Spacing Tokens:** Anchor container padding, gap rhythms, and card gutters on StrataKit spacing tokens (`--stratakit-space-*`) paired with `clamp(min, preferred, max)` fluid sizing across `1280x800` through `2560x1440+` ultrawide displays.
- **Typographic Precision:**
  - Apply `text-wrap: balance` on headings, bridge titles, and card captions; `text-wrap: pretty` on narrative/story paragraphs.
  - Apply `font-variant-numeric: tabular-nums` on all KPI numbers, SNBI/NBE condition percentages, Health Index (`HI`) values, CCPM buffer percentages, countdowns, and Ledger timestamps to eliminate horizontal jitter during Scenario A/B toggles and live updates.
- **Responsive Container & Floating HUD Clamping:**
  - Combine CSS `@container` queries inside `InspectorAside`, `DragonAtlasTopology`, and `DsmMatrixAndMcpView` cards with a `ResizeObserver`-backed clamping utility (`clampFloatingRect` / bounded overlay placement) for floating popovers, tooltip/persona drawers, and Atlas HUD overlays so no panel clips off-screen or overlaps adjacent landmarks across `1280x800`, `1440x900`, and ultrawide viewports.

---

## 3. Pillar 2 — Automatic Mobile Detection & Ergonomic Touch UX (`PRD-020`)

- **`useDeviceLayout` Hook:** Combines live browser signals without manual mode switches:
  - `window.matchMedia` breakpoints (`<= 900px` compact/tablet, `<= 640px` phone)
  - `(pointer: coarse)` primary touch-input detection
  - `window.visualViewport` width/height tracking (adapting cleanly when mobile toolbars or software keyboards resize the viewport)
  - `orientation` (`portrait` vs. `landscape`)
- **Mobile Viewport & Safe-Area Architecture:**
  - Root simulator shell at `/` uses `100dvh` height with `env(safe-area-inset-top)`, `env(safe-area-inset-right)`, `env(safe-area-inset-bottom)`, and `env(safe-area-inset-left)` padding.
  - **Swipeable 4-Bridge Masthead:** Horizontal touch-scrollable / swipeable bridge switcher strip with clear active pill contrast so users can glide across Ohl St, Blvd of the Allies, W. Washington St, and Route 30 By-Pass one-handed.
  - **Thumb-Zone Bottom Navigation & Snap Views:** Persistent mobile bottom navigation bar (`>= 44x44px` hit targets for every interactive button/tab) switching smoothly between primary simulator views (`3D Stage`, `Inspector`, `Dragon Atlas`, `DSM & MCP`) and scroll-snapped horizontal/vertical cards (`scroll-snap-type`) sized for `390x844` portrait ergonomics.

---

## 4. Pillar 3 — Expressive `DragonAvatar` & Per-Bridge Roster `#1`–`#15` Manifestations (`PRD-021`)

### 4.1 `DragonAvatar` Portrait Architecture & Reactions
- **Supported Personas:**
  - `fire` (`01 Emberwatch`)
  - `aether` (`02 Aetherwing`)
  - `forge` (`03 Ironmaw`)
  - `verdant` (`04 Verdantcoil`)
  - `shepherd` (`#10 Shepherd` center Watchdog hub)
- **Context-Driven Reactions:**
  1. `awakening`: Initial bridge/dragon focus or `/api/dragon/orchestrate` wake pulse.
  2. `summoning`: Active dragon invocation or Story/3-Gate/Toolsmith synthesis in progress.
  3. `ring-of-fire`: Coupled DSM *Ring of Fire* tether or masked-decay LRM alert active.
  4. `forge-beam`: Toolsmith `Cesium3DTileStyle` filter dispatch or human-approved MicroStation `mcpJobs` queue/completion.
  5. `zen-celebration`: Zen 4-step Circular Flow milestone completion (`Flow X/4`) or Scenario B Human-in-the-Loop Sign-Off.
- **Performance & Accessibility Constraints:**
  - Strictly GPU-composited `transform` and `opacity` keyframes (zero layout-reflowing `width`/`height`/`top`/`left`/`box-shadow` animation loops).
  - Full `@media (prefers-reduced-motion: reduce)` compliance (freezes oscillatory keyframes and preserves static visual state clarity).

### 4.2 Bridge-Specific Magical Manifestations (`#1`–`#15` Complete Master Roster Coverage)

Every PA bridge activates its own contextual manifestation across the 4 Atlas Slots (`01`–`04`) plus the central `Hub` (`#10 Shepherd`), ensuring all 15 entries from [`Dragon_List_v1.md`](../dragons/Dragon_List_v1.md) appear natively across the 4-bridge workflow (while standalone conversational/seed-prompt backlog expansions remain `Later` under `PRD-007`):

| Bridge ID & Name | Slot `01` | Slot `02` | Slot `03` | Slot `04` | Center `Hub` |
| --- | --- | --- | --- | --- | --- |
| **`000000000026334` Ohl St** *(Mercer County, Off-System)* | **Regenerative Future (#3)** — *Chris Luebkeman* | **Storytelling / Narrative Paradigm (#6)** — *Charlie Dunn / Walter Fisher* | **Real-Time Toolsmith (#13)** — *Charlie Dunn* | **Zen Dragon (#11)** — *Eloise Yalovitser* | **Shepherd (#10)** — *Jingchao Feng* |
| **`000000000002394` Blvd of the Allies** *(Pittsburgh, NHS)* | **Metta Dragon (#4)** — *Elisa López Hernández* | **Incentive Alignment (#8)** — *Clark Ellis* | **Critical Chain CCPM (#9)** — *Clark Ellis* | **DSM Dragon (#12)** — *DSM / DMM* | **Shepherd (#10)** — *Jingchao Feng* |
| **`000000000022452` W. Washington St** *(New Castle, Off-System)* | **Proactive Spec & Signal Scout (#15)** — *Charlie Dunn* | **Enlightenment Dragon (#7)** — *Brey Tucker / Fred Brooks* | **Ignis-Flow (#1)** — *4-Agent Flow Swarm* | **Cognitive Bandwidth Dragon (#14)** — *Art Markman* | **Shepherd (#10)** — *Jingchao Feng* |
| **`000000000009967` Route 30 By-Pass** *(Coatesville, NHS)* | **Ignis-Terra (#2)** — *3 Gates / 4 Voices* | **Enlightenment Dragon (#7)** — *Brey Tucker* | **WorldBuilder Dragon (#5)** — *Rómulo Bertoya / Alex McDowell* | **Incentive Alignment (#8)** — *Clark Ellis* | **Shepherd (#10)** — *Jingchao Feng* |

- **Roster Coverage Verification:** `#1` (W. Wash 03), `#2` (Rt 30 01), `#3` (Ohl St 01), `#4` (Blvd 01), `#5` (Rt 30 03), `#6` (Ohl St 02), `#7` (W. Wash 02 & Rt 30 02), `#8` (Blvd 02 & Rt 30 04), `#9` (Blvd 03), `#10` (Hub on all 4 bridges), `#11` (Ohl St 04), `#12` (Blvd 04), `#13` (Ohl St 03), `#14` (W. Wash 04), `#15` (W. Wash 01) — **15 / 15 Master Roster entries manifested**.

---

## 5. Pillar 4 — Committee Review Subpage `/hackathon-overview` (`PRD-022`)

- **History API Routing & Scroll Isolation:**
  - Client-side History API routing (`pushState` / `popstate`) supporting `/` (bounded `100dvh` simulator shell) and `/hackathon-overview` (unlocked vertical document scrolling with `overflow-y: auto`), matching `firebase.json` Hosting rewrite (`"**" -> "/index.html"`).
  - Masthead navigation provides a clear 1-click toggle between **Command Simulator (`/`)** and **Hackathon Overview (`/hackathon-overview`)**.
- **6 Canonical Review Sections:**
  1. **Thesis & Broken Ideation-to-Programming Loop:** Information Age silos vs. Imagination Age + H.R. 8870 (`$9.2B/yr`, 20% off-system set-aside, STAG) & FHWA SNBI/NBE reality.
  2. **The Flight of Dragons & Five Rights:** Circular Information Flow (`01 Signals → 02 Priorities → 03 Outcomes → 04 Lessons`), Quality at the Source, and the 15-entry Master Roster mapped across the 4 PA bridges.
  3. **Four Pennsylvania Bridge Candidates & 2026-vs-2045 Stakes:** Ohl St (`000000000026334`), Blvd of the Allies (`000000000002394`), West Washington St (`000000000022452`), and Route 30 By-Pass (`000000000009967`) with verified SNBI/NBE KPIs.
  4. **Unified Architecture & Live Stack:** StrataKit Viewer Shell + CesiumJS (`cesium@^1.148.1`), Firebase Blaze (`bridge-dragons-hackathon` Hosting, Firestore `The Ledger` + `mcpJobs`, Cloud Functions 2nd Gen), and Local MicroStation `2026.2+` MCP (`copilot mcpstart`, `AUTO_SAVE = False`).
  5. **Deterministic DSM/DMM, CCPM & Human Sovereignty Proof:** Tarjan/Kosaraju coupled clusters (*Rings of Fire*), DMM coordination pods, per-bridge Fever Charts, and explicit human-in-the-loop sign-off gates.
  6. **Team & Dragon Trainers Showcase + Simulator CTA:** Crediting the builders and mentors behind the Flight of Dragons with direct return CTA to `/`.
- **Team Cards (Using Existing Team Portraits in `intake/design/assets/team/`):**
  - **Clark Ellis** — Portrait (`clark-ellis.jpg`), role/credits (`#8 Incentive Alignment` & `#9 Critical Chain CCPM`), and **3-paragraph bio**.
  - **Aubrey "Brey" Tucker** — Portrait (`brey-tucker.jpg`), role/credits (`#7 Enlightenment Dragon`), and LinkedIn link [`https://www.linkedin.com/in/breytucker/`](https://www.linkedin.com/in/breytucker/).
  - **Eloise Yalovitser** — Portrait (`eloise-yalovitser.jpg`), role/credits (`#11 Zen Dragon`), and LinkedIn link [`https://www.linkedin.com/in/eloise-yalovitser-641992183`](https://www.linkedin.com/in/eloise-yalovitser-641992183).
  - **Jingchao Feng** — Team credit card/callout for **`#10 Shepherd` (Integration Architect & Watchdog)**.
- **4 Dragon Trainer Cards:**
  - **Dr. Chris Luebkeman** — `#3 Regenerative Future` — [`https://www.linkedin.com/in/chrisluebkeman`](https://www.linkedin.com/in/chrisluebkeman)
  - **Rómulo Bertoya** — `#5 WorldBuilder Dragon` — [`https://www.linkedin.com/in/romulo-bertoya`](https://www.linkedin.com/in/romulo-bertoya)
  - **Elisa López Hernández** — `#4 Metta Dragon` — [`https://www.linkedin.com/in/elisalopezhernandez`](https://www.linkedin.com/in/elisalopezhernandez)
  - **Charlie Dunn** — `#6 Storytelling / Narrative Paradigm`, `#13 Real-Time Toolsmith`, `#15 Proactive Spec & Signal Scout` — [`https://www.linkedin.com/in/projectstory`](https://www.linkedin.com/in/projectstory)
  - *(Note: External LinkedIn URLs are static attribution links only; never scrape or fetch LinkedIn during build or runtime.)*
