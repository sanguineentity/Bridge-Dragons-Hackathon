import heroBridgeJson from "../../../intake/datasets/hero-bridge-snbi.json";
import paPoorBridgesJson from "../../../intake/datasets/pa-poor-bridges-sample.geojson";
import topologyJson from "../../../intake/design/dragon-topology-v1.json";

import emberwatchImg from "../../../intake/design/assets/emberwatch.png";
import aetherwingImg from "../../../intake/design/assets/aetherwing.png";
import ironmawImg from "../../../intake/design/assets/ironmaw.png";
import verdantcoilImg from "../../../intake/design/assets/verdantcoil.png";
import ledgerStarUrl from "../../../intake/design/assets/ledger-star.svg";

import type {
  BridgeCandidate,
  DragonId,
  DragonTopology,
  HeroBridgeDataset,
  LedgerEntry,
  McpJob,
  PoorBridgesGeoJson,
  ScenarioMode,
} from "../types";

export const heroBridgeDataset = heroBridgeJson as unknown as HeroBridgeDataset;
export const BRIDGE_CANDIDATES: BridgeCandidate[] =
  heroBridgeDataset.candidates && heroBridgeDataset.candidates.length > 0
    ? heroBridgeDataset.candidates
    : [heroBridgeDataset];

export const paPoorBridges = paPoorBridgesJson as unknown as PoorBridgesGeoJson;
export const dragonTopology = topologyJson as unknown as DragonTopology;

export const DRAGON_PORTRAITS: Record<DragonId, string> = {
  emberwatch: emberwatchImg,
  aetherwing: aetherwingImg,
  ironmaw: ironmawImg,
  verdantcoil: verdantcoilImg,
};

export const LEDGER_STAR_URL = ledgerStarUrl;

export const BRIDGE_SHORT_LABELS: Record<string, string> = {
  "000000000026334": "Ohl St (Truss)",
  "000000000002394": "Blvd of Allies (Arch)",
  "000000000022452": "W. Wash St (Girder)",
  "000000000009967": "Rt 30 By-Pass (Pier)",
};

export function getBridgeBrief(
  bridge: BridgeCandidate,
  dragonId: DragonId,
  scenario: ScenarioMode
): string {
  const { financing, constructability, utility, need } = bridge.kpis;
  const rehabM = (financing.estimatedRehabCostUsd / 1e6).toFixed(2);
  const deferM = (financing.deferredFailureCostYear5Usd / 1e6).toFixed(1);
  const localM =
    financing.localMatchRehabUsd >= 1e6
      ? `$${(financing.localMatchRehabUsd / 1e6).toFixed(2)}M`
      : `$${Math.round(financing.localMatchRehabUsd / 1000)}K`;

  if (dragonId === "emberwatch") {
    return scenario === "A"
      ? `${bridge.name} (${utility.averageDailyTraffic.toLocaleString()} ADT, ${bridge.location.county}) carries posting '${bridge.snbi.loadPostingStatus}' and ${utility.detourLengthMiles}-mi detours. ${bridge.policyContext.politicalDeferralSummary}`
      : `H.R. 8870 restores community mobility across ${bridge.location.county} (${utility.averageDailyTraffic.toLocaleString()} ADT) while honoring Regenerative Future (+2.9°C), Metta trust, and Zen flow pacing.`;
  }
  if (dragonId === "aetherwing") {
    return scenario === "A"
      ? `Enlightenment & Incentive Alignment warn: deferring $${rehabM}M rehab compounds into $${deferM}M Year-5 failure while Lowest Rating drops from ${bridge.snbi.BC13_lowestConditionRating} to ${need.projectedYear5RatingIfDeferred}.`
      : `H.R. 8870 (${financing.hr8870FederalSharePct}% Fed Share, ${localM} local match) converts ${bridge.name.split(" over ")[0]} into a Rating ${need.projectedYear5RatingIfRehabbed} asset in ${constructability.rehabDurationMonths} months.`;
  }
  if (dragonId === "ironmaw") {
    return scenario === "A"
      ? `CCPM buffer burn hits 86% (Red Zone): ${constructability.replacementDurationMonths}-month full replacement locks up specialized steel/concrete crews under legacy silos.`
      : `MicroStation 2026.2 (copilot mcpstart) & WorldBuilder deliver ${constructability.recommendedIntervention} in ${constructability.rehabDurationMonths} months with CCPM buffer protected at 34%.`;
  }
  return scenario === "A"
    ? `DSM Dragon exposes Ring of Fire coupling across Funding ⇄ Permits ⇄ Design; Cognitive Bandwidth flags overloaded siloed reviews causing ${bridge.specs.ageYears ?? 100}-yr asset neglect.`
    : `Verdantcoil feeds ${bridge.name.split(" over ")[0]}'s ${constructability.rehabDurationMonths}-month rehab outcomes and shared scorecard alignment back into the 44-bridge PA Poor portfolio.`;
}

export const INITIAL_LEDGER_ENTRIES: LedgerEntry[] = [
  {
    id: "led-1",
    timestamp: "10:58:12 UTC",
    actor: "Shepherd #10",
    category: "Selection",
    message: "Watchdog live across 4 PA shortlisted bridges (Ohl St, Blvd of Allies, W. Wash St, Rt 30) + 44 SNBI markers.",
  },
  {
    id: "led-2",
    timestamp: "10:59:04 UTC",
    actor: "Aetherwing",
    category: "Scenario",
    message: "Verified H.R. 8870 (05/19/2026, 62–2) 20% off-system set-aside + STAG eligibility for Ohl St (000000000026334).",
  },
  {
    id: "led-3",
    timestamp: "11:00:22 UTC",
    actor: "Ironmaw",
    category: "MCP",
    message: "Synced `mcpJobs/job-02` color-coding NBE CS3/CS4 elements in MicroStation 2026.2.",
  },
];

export const INITIAL_MCP_JOBS: McpJob[] = [
  {
    id: "job-01",
    collection: "mcpJobs",
    bridgeId: "000000000026334",
    command: "copilot mcpstart :: inspect_snbi_nbe_elements",
    dragon: "emberwatch",
    status: "completed",
    updatedAt: "10:58:15 UTC",
    summary: "Queried 4 candidate NBE profiles; isolated CS4 critical members across Ohl St, Blvd of Allies, W. Wash St & Rt 30.",
  },
  {
    id: "job-02",
    collection: "mcpJobs",
    bridgeId: "000000000026334",
    command: "mstn_python :: color_code_cs3_cs4_levels.py",
    dragon: "ironmaw",
    status: "completed",
    updatedAt: "11:00:22 UTC",
    summary: "Applied Relay Red (#AC2646) to CS4 >=20% members on Level NBE_CS4 with backup transaction.",
  },
  {
    id: "job-03",
    collection: "mcpJobs",
    bridgeId: "000000000026334",
    command: "mstn_python :: model_hr8870_rehab_collars.py",
    dragon: "ironmaw",
    status: "queued",
    updatedAt: "Pending trigger",
    summary: "Models conceptual pier jacketing collars, sistered truss gussets / girder webs & elastomeric bearings.",
  },
];

export const MICROSTATION_PYTHON_SNIPPET = `# MicroStation 2026.2+ MCP (copilot mcpstart) — Multi-Bridge SNBI Safe Ops
# Sandboxed DGN Python script (backup & undo transaction enabled; no external I/O)
from MSPyBentley import *
from MSPyDgnPlatform import *
from MSPyMstnPlatform import *

NBE_CS4_CRITICAL = {
    "120": {"name": "Steel Truss (Ohl St)", "cs4": 40, "rgb": (172, 38, 70)},
    "152": {"name": "Floor Beam (Ohl St)", "cs4": 21, "rgb": (172, 38, 70)},
    "313": {"name": "Fixed Bearing (Ohl St)", "cs4": 50, "rgb": (172, 38, 70)},
    "107": {"name": "Steel Girder (W. Wash)", "cs4": 37, "rgb": (172, 38, 70)},
    "205": {"name": "RC Column (Rt 30)", "cs4": 44, "rgb": (172, 38, 70)},
}

def apply_hr8870_rehab_preview(bridge_id="000000000026334"):
    dgn_model = ISessionMgr.ActiveDgnModelRef
    return f"Shepherd MCP verified {len(NBE_CS4_CRITICAL)} CS4 targets on {bridge_id}"`;
