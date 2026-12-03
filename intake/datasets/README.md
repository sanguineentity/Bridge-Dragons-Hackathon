# Bridge Dataset Intake & Hero Bridge Selection (`intake/datasets/`)

## Objective (Workstream W2)
Canvas the **US National Bridge Condition Dataset** (aligned with **FHWA SNBI** and **[H.R. 8870 — 119th Congress](https://www.congress.gov/bill/119th-congress/house-bill/8870)**) to identify **1 compelling hero candidate bridge** that:
1. Is currently in **Poor** structural condition (`B.C.12` = Poor; `B.C.13` Lowest Component Rating `<= 4`, ideally `<= 3` indicating load restriction / critical risk).
2. Exhibits clear element-level deterioration (`CS3` / `CS4` concrete spalling, steel section loss, or pier/girder corrosion).
3. Carries meaningful **Utility** (daily traffic / ADT, freight corridor, school/emergency route, or high detour penalty).
4. Illustrates **political / programming prioritization failure** — an overdue, high-need bridge (such as an off-system local/county bridge eligible for H.R. 8870's expanded 20% off-system bridge set-aside or formula bridge funds) that repeatedly gets deferred while decay compounds.

## Where to Place Files
- Raw or filtered national CSV/JSON extracts: `intake/datasets/<source-name>.csv` (keep large raw national CSVs out of Git if >25 MB, or filter down to a regional/shortlist subset first).
- Shortlist comparison notes (top 3–5 candidates): `intake/datasets/candidate-shortlist.md`
- **Canonical Hero Bridge File (Shared Across All 3 Tracks):** `intake/datasets/hero-bridge-snbi.json`

## Target Schema for `hero-bridge-snbi.json`

All three hackathon tracks (Track 1 MicroStation MCP, Track 2 Unreal Engine 5.6 UMG HUD, Track 3 Firebase Static Web Companion) read from this same canonical structure so numbers never drift across demos:

```json
{
  "bridgeId": "SNBI-ID-OR-NBI-STRUCTURE-NUMBER",
  "name": "Hero Candidate Bridge Name",
  "location": {
    "state": "XX",
    "county": "County Name",
    "city": "City / Corridor",
    "lat": 0.0,
    "lon": 0.0
  },
  "policyContext": {
    "bill": "H.R. 8870 (119th Congress — BUILD America 250 Act)",
    "offSystemBridge": true,
    "politicalDeferralSummary": "Why this Poor-rated bridge has remained unprioritized in local/state programming.",
    "hr8870Eligibility": "Eligible under expanded FY2027–2031 bridge formula / 20% off-system set-aside."
  },
  "snbi": {
    "yearBuilt": 1962,
    "BC12_conditionClassification": "Poor",
    "BC13_lowestConditionRating": 3,
    "deckRating": 5,
    "superstructureRating": 3,
    "substructureRating": 4,
    "elements": [
      {
        "elementId": "107",
        "name": "Steel Open Girder/Beam",
        "cs1_pct": 25,
        "cs2_pct": 30,
        "cs3_pct": 28,
        "cs4_pct": 17,
        "primaryDefect": "Weathering steel section loss & corrosion"
      }
    ]
  },
  "kpis": {
    "financing": {
      "estimatedRehabCostUsd": 8500000,
      "estimatedFullReplacementCostUsd": 24000000,
      "deferredFailureCostYear5Usd": 31000000,
      "hr8870FederalSharePct": 80
    },
    "constructability": {
      "rehabDurationMonths": 9,
      "replacementDurationMonths": 26,
      "recommendedIntervention": "Targeted steel girder rehabilitation & pier cap reinforcement"
    },
    "utility": {
      "averageDailyTraffic": 14500,
      "truckPct": 12,
      "detourLengthMiles": 14.5
    },
    "need": {
      "loadPosted": true,
      "projectedYear5RatingIfDeferred": 2,
      "projectedYear5RatingIfRehabbed": 7
    }
  },
  "itwin": {
    "iTwinId": "TBD",
    "iModelId": "TBD",
    "fallbackAsset": "TBD"
  }
}
```
