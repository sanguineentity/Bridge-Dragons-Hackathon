# Bridge Candidates Deep Review: Technical Decay, Selection Reasoning & Political/Funding Evidence

**Prepared:** `2026-12-03`  
**Purpose:** Team decision document for selecting the canonical **Hero Bridge** (`intake/datasets/hero-bridge-snbi.json`) across **Track 1 (MicroStation MCP)**, **Track 2 (Unreal Engine 5.6 + iTwin)**, and **Track 3 (Firebase Web Companion)**.  
**Verified Data Sources:**
- **2026 SNBI GeoJSON:** [`PA26.geojson`](PA26.geojson) (`BridgeCondClass_BC12`, `LowestCondRateCode_BC13`, `PostingStatuses`, coordinates)
- **2025 InfoBridge NBI & NBE Exports:** [`Selected_Bridges_December_03_2026_12_59_02.txt`](Selected_Bridges_December_03_2026_12_59_02.txt) & [`NBEExport_December_03_2026_01_00_47.txt`](NBEExport_December_03_2026_01_00_47.txt)
- **Policy Reference:** [`BILLS-119hr8870ih.pdf`](../research/BILLS-119hr8870ih.pdf) — **H.R. 8870 (119th Congress — BUILD America 250 Act)**

---

## 1. Executive Comparison Matrix

| Candidate Bridge | Structure ID (`BID01`) | Owner / System | Built / Age | AADT / Trucks | 2026 SNBI (`BC12` / `BC13` / Posting) | Worst NBE Element (`CS3`+`CS4` / `HI`) | Primary Political / Demo Narrative |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **1. Ohl Street over Shenango River** *(Greenville, Mercer Co.)* | `000000000026334` | `L01` County Highway *(Off-System, Non-NHS)* | `1909` (116 yr) | `3,024` / `120` | `Poor` / `1` / **`C` (Closed)** | `[120]` Steel Truss: **40% CS4, 20% CS3** (`HI 33.4`); `[152]` Floor Beam: **21% CS4, 78% CS3** (`HI 25.76`) | **17-year political abandonment:** Closed since 2009, river below closed in 2025, now slated for **demolition instead of replacement** |
| **2. Blvd of the Allies (Charles Anderson Memorial Bridge)** *(Pittsburgh, Allegheny Co.)* | `000000000002394` | `L03` City/Municipal *(NHS Arterial)* | `1938` (87 yr) | `21,211` / `1,060` | `Poor` / `1` / **`C` (Closed)** | `[141]` Steel Arch: **4% CS4, 31% CS3** (`HI 66.43`); Bearings: **100% CS3** (`HI 33`) | **Reactive crisis programming:** Abruptly emergency-closed Feb 2023; only bumped on SPC/PennDOT TIP *after* collapse risk; delayed to **2028** |
| **3. West Washington St over NCIR / ISS RR** *(New Castle, Lawrence Co.)* | `000000000022452` | `L03` City/Municipal *(Off-System, Non-NHS)* | `1924` (101 yr) | `7,349` / `146` | `Poor` / `4` / **`PP-T` (Load Posted)** | `[107]` Steel Girder/Beam: **37% CS4, 62% CS3** (`HI 20.57`) | **Active "hidden decay" ticking clock:** Still open & load-posted (`4 mi` detour); `94% CS1` deck hides `99% CS3/CS4` girders |
| **4. Route 30 By-Pass over W. Br. Brandywine Creek** *(Coatesville, Chester Co.)* | `000000000009967` | `S01` State Highway *(NHS)* | `1963` (62 yr) | `30,490` / `2,744` | `Poor` / `4` / **`PO` (Load Posted)** | `[205]` Concrete Column: **44% CS4, 55% CS3** (`HI 18.33`); `[234]` Pier Cap: **15% CS4, 42% CS3** | **High-ADT freight bottleneck:** `30,490` ADT (`7 mi` detour) load-posted due to failing columns/pier caps under a `99% CS1` deck |

---

## 2. Statewide Political & Funding Context (Why Pennsylvania Bridges Fall Through the Cracks)

Before looking at individual bridges, the dataset reflects **three documented systemic governance failures** in Pennsylvania bridge programming:

1. **The State vs. Off-System (Local) Divide:**
   - While PennDOT's Rapid Bridge Replacement P3 and state capital programs drove down *state-owned* poor bridges from over 6,000 to below 2,000, **off-system bridges** (owned by counties, cities, boroughs, and townships) lagged severely—with roughly **14% of Pennsylvania's local bridges** still rated in poor/structurally deficient condition (PennDOT / TRIP local bridge reporting).
   - Small boroughs and counties often lack in-house bridge engineering capacity and local matching funds, causing local structures to sit unprogrammed until weight restrictions or emergency closures force action.
2. **Statutory Silos in Local Bridge Funds (County vs. Municipal):**
   - Pennsylvania's Motor License Fund historically set aside $5M/year for county bridges, but statutory ambiguity blocked counties from spending those funds on *municipal-owned* bridges within their borders—requiring state legislative fixes (Act 89 / county bridge fund updates) just to unblock cross-jurisdiction repairs.
3. **NHS-First TIP Prioritization Crowding Out Proactive Rehab:**
   - Metropolitan/Rural Planning Organizations (MPOs/RPOs) manage regional **Transportation Improvement Programs (TIPs)** under federal rules that heavily prioritize keeping **National Highway System (NHS)** and Interstate corridors in a state of good repair. Non-NHS local bridges—and even major municipal NHS bridges before an emergency—routinely lose out in TIP ranking cycles until deterioration reaches `BC13 = 1` (Imminent Failure / Closure).
4. **How H.R. 8870 (BUILD America 250 Act) Changes the Equation:**
   - Introduced `05/19/2026` (Ordered to be Reported `62–2` on `05/22/2026`), **H.R. 8870** reauthorizes federal surface transportation programs through **FY2031**, including Highway Trust Fund bridge formula programs, TIFIA, and the new **Surface Transportation Accelerator Grant (STAG)** discretionary program for rural, urban, local, and regional projects—giving local/county agencies a direct path to program rehab *before* closure or demolition.

---

## 3. Detailed Candidate Reviews

### Candidate 1: Ohl Street Bridge over Shenango River (`000000000026334`)
- **Location:** Greenville Borough, Mercer County, PA (`41.400128, -80.390519`)
- **Owner & System:** `L01` County Highway Agency | Off-System (`NHS = N`) | Historic Significance: `2` (National Register-eligible 1908/1909 Canton Bridge Co. Pratt through-truss)
- **2026 SNBI Ratings:** Deck `BC01 = 5`, Superstructure `BC02 = 1`, Substructure `BC03 = 7`, Overall `BC12 = Poor`, Lowest `BC13 = 1`, Posting = **`C` (Closed)**, Detour = `2.00 mi`, Pre-closure AADT = `3,024` (`120` trucks/day).
- **Element-Level Decay (`NBE`):**
  - `[120]` Steel Truss: `500 LF` — **0% CS1, 40% CS2, 20% CS3, 40% CS4** (`HI = 33.4`)
  - `[152]` Steel Floor Beam: `410 LF` — **0% CS1, 0% CS2, 78% CS3, 21% CS4** (`HI = 25.76`)
  - `[113]` Steel Stringer: `2,750 LF` — **0% CS1, 18% CS2, 68% CS3, 13% CS4** (`HI = 34.68`)
  - `[313]` Fixed Bearing: `4 EA` — **0% CS1, 50% CS2, 0% CS3, 50% CS4** (`HI = 33.5`)
  - `[28]` Steel Deck Open Grid: `7,424 SF` — **100% CS3** (`HI = 33`)

#### Selection Reasoning
- **Best "Worst-Case Deferral" Story:** Visually unmistakable **2-span Steel Thru Truss** (`255.9 ft`) where almost every primary superstructure member (`120`, `152`, `113`, `313`) has active `CS4` section loss/failure.
- **MicroStation & UE5 Fit:** Truss members, floor beams, stringers, and bearings map cleanly to color-coded `CS3`/`CS4` elements and dramatic "Scenario A (Defer → River Closure & Demolition) vs. Scenario B (Early H.R. 8870 Rehab)" storytelling.

#### Political & Funding Failings (Documented Evidence)
- **17 Years of Non-Replacement:** Built in 1908/1909, the Ohl Street Bridge was **closed to all vehicular and pedestrian traffic in 2009** due to severe deterioration. Despite early expectations of a replacement, it sat unreplaced for over a decade and a half.
- **2025 Escalation to Waterway Closure:** Because the decaying county truss continued to shed/threaten safety while sitting idle, **the Shenango River beneath the bridge was closed to public boating and recreation in 2025**.
- **Final Outcome — Permanent Demolition:** PennDOT and Mercer County finalized plans confirming **the bridge will not be replaced**, converting the project into a **$500,000–$1,000,000 bridge removal** (80% federal / 20% state funds, slated for ~2027) that leaves stone/concrete abutments behind and permanently dead-ends Ohl Street.

---

### Candidate 2: Boulevard of the Allies / Charles Anderson Memorial Bridge (`000000000002394`)
- **Location:** City of Pittsburgh (Oakland ↔ Schenley Park/Squirrel Hill), Allegheny County, PA (`40.434506, -79.949767`)
- **Owner & System:** `L03` City/Municipal Highway Agency (DOMI) | On-System NHS Arterial (`NHS = Y`)
- **2026 SNBI Ratings:** Deck `BC01 = 5`, Superstructure `BC02 = 1`, Substructure `BC03 = 4`, Overall `BC12 = Poor`, Lowest `BC13 = 1`, Posting = **`C` (Closed)**, Detour = `2.00 mi`, AADT = `21,211` (`1,060` trucks/day).
- **Element-Level Decay (`NBE`):**
  - `[141]` Steel Arch: `1,530 LF` — **39% CS1, 24% CS2, 31% CS3, 4% CS4** (`HI = 66.43`)
  - `[152]` Steel Floor Beam: `1,512 LF` — **64% CS1, 14% CS2, 19% CS3, 1% CS4** (`HI = 80.63`)
  - `[311]` Movable Bearing (`6 EA`) & `[313]` Fixed Bearing (`2 EA`): **100% CS3** (`HI = 33`)
  - `[215]` Reinforced Concrete Abutment: `116 LF` — **37% CS1, 5% CS2, 56% CS3** (`HI = 60.17`)
  - `[234]` Reinforced Concrete Pier Cap: `116 LF` — **56% CS1, 24% CS2, 19% CS3** (`HI = 78.75`)

#### Selection Reasoning
- **Best Urban High-Impact Visual:** Iconic **779.9 ft, 3-span Steel Deck Truss / Wichert Arch** carrying **21,211 vehicles/day** over CSX Railroad and the Junction Hollow bike trail.
- **Cross-Silo Complexity:** Combines city ownership (`L03`), PennDOT District 11, FHWA, CSX Railroad coordination, and multimodal trail/bike access—ideal for illustrating *Flight of Dragons* circular information flow.

#### Political & Funding Failings (Documented Evidence)
- **Abrupt Emergency Closure:** Despite carrying 21,211 AADT into Pittsburgh's Oakland employment/university hub, deterioration progressed until inspectors forced an **abrupt emergency closure to vehicles on February 1, 2023**, followed by **pedestrian closure in fall 2024**.
- **Reactive TIP Prioritization:** Only *after* the emergency closure did the Pittsburgh Mayor's office, the **Southwestern Pennsylvania Commission (SPC)**, and PennDOT move to **bump the project up on the regional Transportation Improvement Program (TIP)** list.
- **Compounding Discovery Delays:** Once rehabilitation began, crews uncovered unexpected steel deterioration requiring complex sequencing—pushing crucial construction completion out to **2028**, turning a preventable rehab into a 5-year urban corridor disruption.

---

### Candidate 3: West Washington Street over NCIR / ISS Railroad (`000000000022452`)
- **Location:** City of New Castle, Lawrence County, PA (`40.999825, -80.351736`)
- **Owner & System:** `L03` City/Municipal Highway Agency | Off-System (`NHS = N`)
- **2026 SNBI Ratings:** Deck `BC01 = 4`, Superstructure `BC02 = 4`, Substructure `BC03 = 4`, Overall `BC12 = Poor`, Lowest `BC13 = 4`, Posting = **`PP-T` (Load Posted)**, Detour = `4.00 mi`, AADT = `7,349` (`146` trucks/day).
- **Element-Level Decay (`NBE`):**
  - `[107]` Steel Girder/Beam: `138 LF` — **0% CS1, 0% CS2, 62% CS3, 37% CS4** (`HI = 20.57`)
  - `[152]` Steel Floor Beam: `585 LF` — **0% CS1, 64% CS2, 35% CS3** (`HI = 54.85`)
  - `[12]` Reinforced Concrete Deck: `3,174 SF` — **94% CS1, 5% CS2, 0% CS3, 0% CS4** (`HI = 98.02`)

#### Selection Reasoning
- **Best "Active Intervention Before Failure" Story:** Unlike Ohl Street and Blvd of the Allies (already closed `Posting = C`), West Washington Street is **still open and carrying 7,349 vehicles/day** under a **weight restriction (`PP-T`)** with a **4-mile detour**.
- **"Deceptive Surface" Narrative:** Its concrete deck is **94% CS1** (`HI = 98.02`), so commuters see a fine driving surface while the steel girders underneath are **99% CS3/CS4** (`HI = 20.57`).

#### Political & Funding Failings (Documented Evidence)
- **Municipal Off-System Neglect:** Owned by the City of New Castle (`L03`, Non-NHS), this 101-year-old (`1924`) span sits outside the NHS priority tier while Lawrence County's nearby state-managed East Washington Street Bridge (Route 2006) received a $7.28M PennDOT full replacement—illustrating how **municipal off-system spans linger load-posted** while state-route corridors capture capital funding.

---

### Candidate 4: Route 30 By-Pass over West Br. Brandywine Creek (`000000000009967`)
- **Location:** Coatesville City, Chester County, PA (`40.000592, -75.824289`)
- **Owner & System:** `S01` State Highway Agency | On-System NHS (`NHS = Y`)
- **2026 SNBI Ratings:** Deck `BC01 = 5`, Superstructure `BC02 = 6`, Substructure `BC03 = 4`, Overall `BC12 = Poor`, Lowest `BC13 = 4`, Posting = **`PO` (Load Posted)**, Detour = `7.00 mi`, AADT = `30,490` (`2,744` trucks/day).
- **Element-Level Decay (`NBE`):**
  - `[205]` Reinforced Concrete Column: `9 EA` — **0% CS1, 0% CS2, 55% CS3, 44% CS4** (`HI = 18.33`)
  - `[234]` Reinforced Concrete Pier Cap: `192 LF` — **38% CS1, 3% CS2, 42% CS3, 15% CS4** (`HI = 54.56`)
  - `[109]` Prestressed Concrete Girder/Beam: `2,492 LF` — **99% CS1** (`HI = 99.99`)
  - `[12]` Reinforced Concrete Deck: `16,638 SF` — **99% CS1** (`HI = 99.92`)

#### Selection Reasoning
- **Highest Freight & Commuter Stakes:** **30,490 AADT** including **2,744 trucks/day** and a **7-mile bypass detour**—already **load-posted (`PO`)** because **44% of its concrete columns are in CS4** (`HI = 18.33`) even though its deck and prestressed girders are 99% CS1.
- **Simple Parametric Geometry:** 4-span concrete girder + pier cap + column layout is straightforward to model/reinforce in MicroStation Python (`pier cap & column jacketing`).

---

## 4. Recommendation for Hero Bridge Selection

- **Pick Candidate 1 (`000000000026334` — Ohl Street Bridge)** if you want the **strongest H.R. 8870 off-system political failure story**: a 116-year-old county truss left closed for 17 years until the river below had to be closed and the county gave up and scheduled demolition.
- **Pick Candidate 2 (`000000000002394` — Blvd of the Allies / Charles Anderson Bridge)** if you want the **highest-impact urban visualization**: an iconic Pittsburgh steel arch carrying 21,211 AADT that suffered an emergency closure in 2023 and forced a reactive TIP scramble delayed to 2028.
- **Pick Candidate 3 (`000000000022452` — West Washington St)** if you want a **live "before it fails" Scenario A vs. Scenario B**: still carrying 7,349 AADT today under weight posting (`PP-T`) with 99% CS3/CS4 steel girders hidden under a 94% CS1 deck.
