# Pennsylvania Poor Bridge Candidate Shortlist (`intake/datasets/`)

Generated on `2026-12-03` by joining:
- [`Selected_Bridges_December_03_2026_12_59_02.txt`](Selected_Bridges_December_03_2026_12_59_02.txt) (1,309 Poor-rated PA bridges with NBE records)
- [`NBEExport_December_03_2026_01_00_47.txt`](NBEExport_December_03_2026_01_00_47.txt) (10,220 NBE element rows)

> **Parsing Note:** Both InfoBridge `.txt` exports use single quotes (`'...'`) as text qualifiers (e.g., `'Movable (roller, sliding, etc.) Bearing'`), so parsers must use `quotechar="'"` rather than standard double quotes. Join key across InfoBridge and [`PA26.geojson`](PA26.geojson) is the 15-character ID (`BridgeNo_BID01` = `8 - Structure Number` = `STRUCTURE_NUMBER`).

---

## Recommended Off-System Candidates (H.R. 8870 20% Off-System Set-Aside)

### 1. `000000000026334` — Ohl Street over Shenango River *(Top Structural Decay Pick)*
- **Location:** Greenville Borough, Mercer County, PA
- **Owner:** County Highway Agency *(Off-System)*
- **Specs:** Built `1909` (`116 yr`), `3,024` ADT, `255.9 ft`, `2` spans, Steel Thru Truss
- **Why it demos well:** Classic 116-year-old county steel truss with severe, multi-element `CS3`/`CS4` deterioration—ideal for color-coding truss, floor-beam, stringer, and bearing decay in MicroStation & UE5:
  - `[120]` Steel Truss: `40% CS4`, `20% CS3` (`HI = 33.4`)
  - `[152]` Steel Floor Beam: `21% CS4`, `78% CS3` (`HI = 25.76`)
  - `[113]` Steel Stringer: `13% CS4`, `68% CS3` (`HI = 34.68`)
  - `[313]` Fixed Bearing: `50% CS4`, `50% CS2` (`HI = 33.5`)
  - `[28]` Steel Deck Open Grid: `100% CS3` (`HI = 33`)

### 2. `000000000022452` — West Washington St over NCIR / ISS Railroad *(Top "Hidden Decay" Municipal Pick)*
- **Location:** New Castle City, Lawrence County, PA
- **Owner:** City or Municipal Highway Agency *(Off-System)*
- **Specs:** Built `1924` (`101 yr`), `7,349` ADT, `73.2 ft`, `1` span, Steel Girder & Floorbeam
- **Why it demos well:** High-utility municipal corridor (`7,349` ADT) over a railroad where the driving surface looks healthy (`[12]` Reinforced Concrete Deck = `94% CS1`, `HI = 98.02`) while the load-bearing steel girders underneath are critically decayed:
  - `[107]` Steel Girder/Beam: `37% CS4`, `62% CS3` (`HI = 20.57`)
  - `[152]` Steel Floor Beam: `35% CS3`, `64% CS2` (`HI = 54.85`)

### 3. `000000000002394` — Blvd of the Allies over CSX RR & Bike Trail *(Top Urban Off-System Pick)*
- **Location:** Pittsburgh City, Allegheny County, PA
- **Owner:** City or Municipal Highway Agency *(Off-System)*
- **Specs:** Built `1938` (`87 yr`), `21,211` ADT, `779.9 ft`, `3` spans, Steel Deck Truss / Arch
- **Why it demos well:** Major urban Pittsburgh arterial (`21,211` ADT) with iconic steel arch geometry and bearing/abutment/arch decay:
  - `[141]` Steel Arch: `4% CS4`, `31% CS3` (`HI = 66.43`)
  - `[311]` Movable Bearing & `[313]` Fixed Bearing: `100% CS3` (`HI = 33`)
  - `[215]` Reinforced Concrete Abutment: `56% CS3` (`HI = 60.17`)

---

## High-ADT State Highway Contrast Candidate

### 4. `000000000009967` — Route 30 By-Pass over West Br Brandywine Creek
- **Location:** Coatesville City, Chester County, PA
- **Owner:** State Highway Agency
- **Specs:** Built `1963` (`62 yr`), `30,490` ADT, `253.9 ft`, `4` spans, Prestressed Concrete Stringer/Multi-beam
- **Why it demos well:** `30,490` ADT highway corridor with a near-perfect deck/girder (`99% CS1`) sitting on failing concrete columns and pier caps:
  - `[205]` Reinforced Concrete Column: `44% CS4`, `55% CS3` (`HI = 18.33`)
  - `[234]` Reinforced Concrete Pier Cap: `15% CS4`, `42% CS3` (`HI = 54.56`)
