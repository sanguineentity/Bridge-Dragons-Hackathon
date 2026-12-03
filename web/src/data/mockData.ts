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
  BridgeDragonManifestation,
  DragonId,
  DragonTopology,
  EssentialSequenceStep,
  FlowStagnationProfile,
  FourBeatStory,
  HeroBridgeDataset,
  IncentiveScorecardRow,
  LedgerEntry,
  McpJob,
  PerBridgeCcpmTelemetry,
  PoorBridgesGeoJson,
  ScenarioMode,
  SnbiElement,
  ToolsmithQuerySpec,
  WorldBuilderLens,
} from "../types";
import { getBridgeManifestation } from "./v12DragonFlightData";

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

function findBridgeById(bridgeId: string): BridgeCandidate {
  return BRIDGE_CANDIDATES.find((b) => b.bridgeId === bridgeId) ?? BRIDGE_CANDIDATES[0];
}

function formatUsdCompact(usd: number): string {
  if (usd >= 1e6) return `$${(usd / 1e6).toFixed(2)}M`;
  return `$${Math.round(usd / 1000)}K`;
}

function getPrimaryElements(bridge: BridgeCandidate): SnbiElement[] {
  return (bridge.elements ?? bridge.snbi.elements ?? []).filter(
    (el) => el.parentElementId === null
  );
}

function getPriorityElements(bridge: BridgeCandidate): SnbiElement[] {
  return [...getPrimaryElements(bridge)].sort(
    (a, b) => b.cs4_pct - a.cs4_pct || b.cs3_pct - a.cs3_pct || a.healthIndex - b.healthIndex
  );
}

function getFundingPathLabel(bridge: BridgeCandidate): string {
  return bridge.policyContext.offSystemBridge
    ? "H.R. 8870 20% Off-System Set-Aside + STAG (80/20 Split)"
    : "H.R. 8870 FY2027–2031 NHS Bridge Formula + STAG (80/20 Split)";
}

/**
 * Returns per-bridge CCPM Fever Chart progress, buffer burn, and feeding chains
 * from dragon-topology-v1.json with a deterministic fallback for any bridge.
 */
export function getBridgeCcpm(bridge: BridgeCandidate): PerBridgeCcpmTelemetry {
  const keyed = dragonTopology.telemetryModules?.ccpmByBridge?.[bridge.bridgeId];
  if (keyed) return keyed;

  const fallback = dragonTopology.telemetryModules?.ccpmFeverChart;
  const { rehabDurationMonths, replacementDurationMonths } = bridge.kpis.constructability;
  const ratio = Math.round((rehabDurationMonths / Math.max(replacementDurationMonths, 1)) * 100);
  return {
    bridgeId: bridge.bridgeId,
    scenarioA: {
      criticalChainCompletedPct: fallback?.scenarioA.criticalChainCompletedPct ?? 30,
      bufferConsumedPct: fallback?.scenarioA.bufferConsumedPct ?? 80,
      zone: "Red",
      statusLabel: `Siloed Deferral — ${replacementDurationMonths}-mo Replacement Track`,
      activeConstraint: `${bridge.specs.ownerAgency} match & multi-party permit bottleneck`,
    },
    scenarioB: {
      criticalChainCompletedPct: Math.min(80, Math.max(55, 100 - ratio)),
      bufferConsumedPct: Math.min(45, Math.max(24, ratio)),
      zone: "Green",
      statusLabel: `Protected Critical Chain — ${getFundingPathLabel(bridge)}`,
      activeConstraint: `${rehabDurationMonths}-mo targeted rehab vs ${replacementDurationMonths}-mo replacement`,
    },
    feedingChains: (fallback?.feedingChains ?? []).map((fc) => ({
      name: fc.name,
      bufferHealth:
        fc.bufferHealth === "Red" || fc.bufferHealth === "Yellow" ? fc.bufferHealth : "Green",
      bufferPctUsed: fc.bufferPctUsed,
    })),
  };
}

/**
 * Returns the 3-party Incentive Alignment Shared Scorecard rows for a candidate bridge.
 */
export function getBridgeIncentiveScorecard(bridge: BridgeCandidate): IncentiveScorecardRow[] {
  const keyed = dragonTopology.telemetryModules?.incentiveByBridge?.[bridge.bridgeId];
  if (keyed && keyed.length > 0) return keyed;

  const rehabStr = formatUsdCompact(bridge.kpis.financing.estimatedRehabCostUsd);
  const localStr = formatUsdCompact(bridge.kpis.financing.localMatchRehabUsd);
  const deferStr = formatUsdCompact(bridge.kpis.financing.deferredFailureCostYear5Usd);
  const pathway = bridge.policyContext.offSystemBridge
    ? "20% off-system set-aside + STAG"
    : "FY2027–2031 NHS bridge formula + STAG";

  return [
    {
      party: `${bridge.specs.ownerAgency} (${bridge.location.county})`,
      siloedRisk: `${bridge.kpis.financing.localMatchPct}% local match pressure (${localStr}) stalls ${rehabStr} rehab toward ${deferStr} failure`,
      alignedMechanism: `H.R. 8870 ${pathway} locks 80% federal share and caps local match at ${localStr}`,
    },
    {
      party: "PennDOT & Regional MPO/RPO",
      siloedRisk: `Siloed project scoring leaves ${bridge.kpis.utility.averageDailyTraffic.toLocaleString()} ADT corridor in load-posted status (${bridge.snbi.loadPostingStatus})`,
      alignedMechanism: `Shared corridor uptime & ${bridge.kpis.utility.featureIntersected ?? "crossing"} safety KPI unlocks ${bridge.kpis.constructability.rehabDurationMonths}-month delivery`,
    },
    {
      party: "Design & Field Construction Trades",
      siloedRisk: `Late field discovery on ${bridge.specs.mainSpanMaterial} members inflates ${bridge.kpis.constructability.replacementDurationMonths}-month replacement risk`,
      alignedMechanism: `Shared pain/gain-share pool tied to ${bridge.kpis.constructability.rehabDurationMonths}-month targeted rehab`,
    },
  ];
}

/**
 * Returns the Zen Dragon milestone card copy tailored to the active bridge.
 */
export function getBridgeZenMilestoneSummary(bridge: BridgeCandidate): {
  id: string;
  title: string;
  badge: string;
  summary: string;
} {
  const keyed = dragonTopology.telemetryModules?.zenMilestonesByBridge?.[bridge.bridgeId];
  if (keyed) return keyed;

  const ccpm = getBridgeCcpm(bridge);
  const localStr = formatUsdCompact(bridge.kpis.financing.localMatchRehabUsd);
  const crossing = bridge.kpis.utility.featureIntersected ?? bridge.location.corridor ?? bridge.name;
  return {
    id: `zen-milestone-${bridge.bridgeId}`,
    title: "Zen Flow Milestone Unlocked",
    badge: "Craft & Flow Restored",
    summary: `${getFundingPathLabel(bridge)} aligned (${localStr} local match), CCPM buffer protected at ${ccpm.scenarioB.bufferConsumedPct}% burn, and ${crossing} corridor preserved.`,
  };
}

const FLOW_PROFILES: Record<string, FlowStagnationProfile> = {
  "000000000026334": {
    bridgeId: "000000000026334",
    lrmStatus:
      "Past LRM — 17-yr traffic closure (2009) escalated to 2025 Shenango River boating closure; ~2027 demolition slated",
    zombieDecisionYears: 17,
    maskedDecayElementId: "120",
    maskedDecayAlert:
      "Protective coating #515 reads 100% CS1 while parent Steel Truss #120 (40% CS4, HI=33.4), Floor Beam #152 (21% CS4, HI=25.76), and Fixed Bearing #313 (50% CS4) drove Rating 1.",
    backwardSpecRoute:
      "Route backward from 8-mo truss & floor-beam erection -> DGN #120/#152/#313 shop drawings -> DEP Shenango permit & H.R. 8870 20% off-system match.",
    coupledDsmCell: { row: "permits", col: "funding" },
    replacementPod: "Mercer County + PennDOT D1 + Shenango DEP Joint Off-System Pod",
  },
  "000000000002394": {
    bridgeId: "000000000002394",
    lrmStatus:
      "Past LRM — Emergency vehicle closure (2023-02-01) & fall 2024 pedestrian closure pushed completion toward 2028",
    zombieDecisionYears: 3,
    maskedDecayElementId: "302",
    maskedDecayAlert:
      "97% CS1 RC Deck #12 (HI=99.18) masks 58% CS4 / 42% CS3 Compression Joint Seal #302 (HI=13.86), 100% CS3 Bearings #311/#313, and 35% CS3/CS4 Steel Arch #141.",
    backwardSpecRoute:
      "Route backward from CSX rail flagging windows -> DGN Wichert Arch #141 & Joint #302 detailing -> H.R. 8870 NHS + STAG 80/20 match.",
    coupledDsmCell: { row: "permits", col: "design" },
    replacementPod: "Pittsburgh DPW + PennDOT D11 + CSX Railroad Integrated Corridor Pod",
  },
  "000000000022452": {
    bridgeId: "000000000022452",
    lrmStatus:
      "At LRM — Weight-posted (PP-T) for 13 yrs since 2013-09-06 over active NCIR / ISS Railroad",
    zombieDecisionYears: 13,
    maskedDecayElementId: "107",
    maskedDecayAlert:
      "94% CS1 RC Deck #12 (HI=98.02) masks 37% CS4 / 62% CS3 Steel Girder #107 (HI=20.57) and 35% CS3 Floor Beam #152 underneath.",
    backwardSpecRoute:
      "Route backward from NCIR / ISS rail under-deck windows -> DGN Girder #107 flange strengthening -> H.R. 8870 20% off-system $420K match.",
    coupledDsmCell: { row: "materials", col: "design" },
    replacementPod: "New Castle City + PennDOT D11 + NCIR / ISS Rail Under-Deck Pod",
  },
  "000000000009967": {
    bridgeId: "000000000009967",
    lrmStatus:
      "Near LRM — Active PO load posting on 6-month special inspections across 30,490 ADT / 2,744 trucks/day",
    zombieDecisionYears: 0,
    maskedDecayElementId: "205",
    maskedDecayAlert:
      "99% CS1 RC Deck #12 & Prestressed Girder #109 mask 44% CS4 / 55% CS3 RC Column #205 (HI=18.33) and 15% CS4 / 42% CS3 Pier Cap #234.",
    backwardSpecRoute:
      "Route backward from Brandywine Creek cofferdam & MI-T scour window -> DGN Column #205 & Pier Cap #234 collars -> H.R. 8870 NHS + STAG freight match.",
    coupledDsmCell: { row: "schedule_weather", col: "labor" },
    replacementPod: "PennDOT D6 + DVRPC Freight + Brandywine DEP Scour Pod",
  },
};

/**
 * Returns Ignis-Flow stagnation, masked-decay element, and proactive backward spec routing.
 */
export function getBridgeFlowStagnation(bridge: BridgeCandidate): FlowStagnationProfile {
  const keyed = FLOW_PROFILES[bridge.bridgeId];
  if (keyed) return keyed;

  const worst = getPriorityElements(bridge)[0];
  return {
    bridgeId: bridge.bridgeId,
    lrmStatus: `Posted '${bridge.snbi.loadPostingStatus}' — Lowest SNBI Rating ${bridge.snbi.BC13_lowestConditionRating}`,
    zombieDecisionYears: bridge.policyContext.closureDurationYears ?? 0,
    maskedDecayElementId: worst?.elementId ?? "120",
    maskedDecayAlert: worst
      ? `${worst.name} (#${worst.elementId}) sits at ${worst.cs4_pct}% CS4 / ${worst.cs3_pct}% CS3 (HI=${worst.healthIndex}).`
      : "Element-level CS3/CS4 deterioration requires targeted inspection.",
    backwardSpecRoute: `Route backward from ${bridge.kpis.constructability.rehabDurationMonths}-mo field rehab -> DGN #${worst?.elementId ?? "primary"} model -> ${getFundingPathLabel(bridge)}.`,
    coupledDsmCell: { row: "permits", col: "funding" },
    replacementPod: `${bridge.specs.ownerAgency} + PennDOT Joint Delivery Pod`,
  };
}

/**
 * Returns the 4-beat Storytelling / Narrative Paradigm brief (Logos -> Mythos) for Aetherwing.
 */
export function getBridgeFourBeatStory(
  bridge: BridgeCandidate,
  scenario: ScenarioMode
): FourBeatStory {
  const { financing, constructability, utility, need } = bridge.kpis;
  const rehabM = formatUsdCompact(financing.estimatedRehabCostUsd);
  const localM = formatUsdCompact(financing.localMatchRehabUsd);
  const deferM = `$${(financing.deferredFailureCostYear5Usd / 1e6).toFixed(1)}M`;
  const fundingPathLabel = getFundingPathLabel(bridge);
  const isScenarioB = scenario === "B";

  if (bridge.bridgeId === "000000000026334") {
    return {
      whatHappened:
        "1909 Mercer County off-system steel thru-truss (Rating 1, Superstructure 1) closed to vehicles since 2009-06-01; decaying steel closed the Shenango River to public boating in 2025.",
      whosHurt:
        "Greenville Borough commuters (3,024 pre-closure ADT, 2-mi detour), downtown merchants, emergency access, and Shenango River paddlers.",
      year5And2045Stakes:
        isScenarioB
          ? `Year-5 Rating rises to ${need.projectedYear5RatingIfRehabbed} via ${rehabM} rehab, avoiding $500k–$1M permanent 2027 demolition and preserving the 2045 Shenango River civic crossing.`
          : `Permanent demolition ($500k–$1M, 80/20 split) dead-ends Ohl St by ~2027, locking in ${deferM} Year-5 loss and severing the 2045 riverfront corridor.`,
      decisionNeededNow:
        isScenarioB
          ? `Sign off H.R. 8870 20% off-system + STAG (${localM} local match) and approve MicroStation DGN truss/floor-beam rehab (${constructability.rehabDurationMonths} mos).`
          : `Switch to Scenario B and sign off ${fundingPathLabel} before ~2027 demolition contracts lock in.`,
      fundingPathLabel,
    };
  }

  if (bridge.bridgeId === "000000000002394") {
    return {
      whatHappened:
        "1938 City of Pittsburgh Wichert steel deck arch deteriorated to Superstructure Rating 1, forcing an emergency vehicle closure on 2023-02-01 and pedestrian closure in fall 2024.",
      whosHurt:
        "21,211 ADT (1,060 trucks/day) Oakland university/hospital commuters, Junction Hollow bike trail riders, and CSX Railroad corridor neighbors.",
      year5And2045Stakes:
        isScenarioB
          ? `Year-5 Rating rebounds to ${need.projectedYear5RatingIfRehabbed} in ${constructability.rehabDurationMonths} mos (${rehabM} rehab vs. $68.00M replacement), restoring Pittsburgh's 2045 East End multimodal spine.`
          : `Reactive TIP delays push completion past 2028 while ${deferM} Year-5 failure exposure threatens prolonged 2045 Oakland–Schenley fragmentation.`,
      decisionNeededNow:
        isScenarioB
          ? `Sign off H.R. 8870 NHS Formula + STAG (${localM} match) and coordinate CSX rail flagging windows for Joint #302 & Arch #141 rehab.`
          : `Switch to Scenario B to align City of Pittsburgh, PennDOT D11, SPC, and CSX around the ${constructability.rehabDurationMonths}-mo rehab critical chain.`,
      fundingPathLabel,
    };
  }

  if (bridge.bridgeId === "000000000022452") {
    return {
      whatHappened:
        "1924 municipal off-system steel girder carrying 7,349 ADT over active NCIR / ISS Railroad has been weight-posted (PP-T) since 2013-09-06; a 94% CS1 deck masks 37% CS4 / 62% CS3 girders underneath.",
      whosHurt:
        "New Castle commuters and local freight (146 trucks/day on 4-mi detour) while adjacent state-owned East Washington St (Route 2006) received a $7.28M replacement.",
      year5And2045Stakes:
        isScenarioB
          ? `Year-5 Rating reaches ${need.projectedYear5RatingIfRehabbed} in just ${constructability.rehabDurationMonths} mos for ${rehabM}, eliminating PP-T posting and safeguarding the 2045 rail-corridor crossing.`
          : `Masked girder corrosion compounds toward Rating ${need.projectedYear5RatingIfDeferred} and ${deferM} Year-5 failure risk over active rail, risking sudden 2045 corridor severance.`,
      decisionNeededNow:
        isScenarioB
          ? `Sign off H.R. 8870 20% off-system set-aside + STAG (${localM} local match) and approve under-deck Girder #107 flange strengthening.`
          : `Switch to Scenario B and sign off ${fundingPathLabel} to deliver off-system parity beside Route 2006.`,
      fundingPathLabel,
    };
  }

  return {
    whatHappened:
      "1963 state NHS prestressed concrete girder bridge over West Br. Brandywine Creek carries PO load posting and 6-month special inspections because 44% of RC columns (#205) are CS4 underneath a 99% CS1 deck.",
    whosHurt:
      `30,490 ADT including ${utility.averageDailyTruckTraffic.toLocaleString()} freight trucks/day (${utility.truckPct}%) facing a ${utility.detourLengthMiles}-mile Coatesville detour and Brandywine Creek scour (MI-T) exposure.`,
    year5And2045Stakes:
      isScenarioB
        ? `Year-5 Rating stabilizes at ${need.projectedYear5RatingIfRehabbed} in ${constructability.rehabDurationMonths} mos for ${rehabM} (saving $13.10M vs. $19.50M replacement) while preserving the 99% CS1 superstructure to 2045.`
        : `Column & pier-cap decay compounds to Rating ${need.projectedYear5RatingIfDeferred} and ${deferM} Year-5 failure, forcing 2,744 trucks/day onto local Coatesville streets.`,
    decisionNeededNow:
      isScenarioB
        ? `Sign off H.R. 8870 NHS Formula + STAG freight acceleration (${localM} match) and dispatch Column #205 / Pier Cap #234 collar modeling.`
        : `Switch to Scenario B to protect the 99% CS1 prestressed girders before PO posting escalates to full freight closure.`,
    fundingPathLabel,
  };
}

/**
 * Returns the WorldBuilder 2026-vs-2045 corridor world clash and protagonist lens.
 */
export function getBridgeWorldBuilderLens(
  bridge: BridgeCandidate,
  scenario: ScenarioMode
): WorldBuilderLens {
  const isScenarioB = scenario === "B";

  if (bridge.bridgeId === "000000000026334") {
    return {
      bridgeId: bridge.bridgeId,
      corridorName: "Shenango River",
      corridorType: "waterway",
      missingProtagonist:
        "Shenango River paddlers, Greenville emergency responders & 3,024 daily downtown trips",
      worldClash:
        "~2027 $500k–$1M permanent demolition dead-ending Ohl St vs. 2045 living Shenango River civic spine",
      dayIn2026:
        "Ohl St sits closed since 2009 (2-mi detour); Shenango River closed to boating in 2025 under decaying truss #120.",
      dayIn2045: isScenarioB
        ? "Rehabbed 1909 thru-truss carries 3,024+ ADT & bikes while paddlers navigate an open, +2.9°C-resilient Shenango River."
        : "Permanent demolition dead-ended Ohl St and severed Greenville's historic riverfront connection.",
    };
  }

  if (bridge.bridgeId === "000000000002394") {
    return {
      bridgeId: bridge.bridgeId,
      corridorName: "CSX RR & Junction Hollow Bike Trail",
      corridorType: "rail-trail",
      missingProtagonist:
        "Oakland transit/pedestrian commuters, Schenley Park trail riders & CSX freight crews",
      worldClash:
        "2023 vehicle & 2024 pedestrian closures vs. 2045 seamless Oakland–Schenley multimodal arch",
      dayIn2026:
        "21,211 ADT and Junction Hollow trail riders detour around the emergency-closed 1938 Wichert arch while steel rehab slips toward 2028.",
      dayIn2045: isScenarioB
        ? "Strengthened Charles Anderson Arch unites Oakland, Schenley Park trail, and CSX freight beneath a Rating 7 corridor."
        : "Repeated reactive emergency closures and $82.0M replacement debt fragment Pittsburgh's East End mobility.",
    };
  }

  if (bridge.bridgeId === "000000000022452") {
    return {
      bridgeId: bridge.bridgeId,
      corridorName: "NCIR / ISS Railroad",
      corridorType: "rail",
      missingProtagonist:
        "New Castle freight trucks on 4-mi detour & municipal residents beside state-funded E. Wash St",
      worldClash:
        "State Route 2006 received $7.28M while off-system W. Washington stays PP-T posted since 2013",
      dayIn2026:
        "7,349 ADT cross a 94% CS1 concrete deck unaware that 37% CS4 girders (#107) over active NCIR/ISS rail force 4-mi truck detours.",
      dayIn2045: isScenarioB
        ? "Under-deck flange strengthening cleared the PP-T posting in 6 months, restoring neighborhood & freight equity over active rail."
        : "Deferred girder corrosion forced full closure over active rail, tripling municipal debt.",
    };
  }

  return {
    bridgeId: bridge.bridgeId,
    corridorName: "West Br. Brandywine Creek",
    corridorType: "creek",
    missingProtagonist:
      "2,744 daily regional freight haulers, Coatesville commuters & Brandywine Creek watershed",
    worldClash:
      "99% CS1 superstructure optimism vs. 44% CS4 RC columns (#205) & MI-T creek scour risk",
    dayIn2026:
      "30,490 ADT and 2,744 trucks roll across a 99% CS1 deck under PO posting and 6-month column inspections above Brandywine Creek.",
    dayIn2045: isScenarioB
      ? "Jacketed columns (#205) and pier caps (#234) carry freight smoothly while +2.9°C Brandywine Creek floodplains stay protected."
      : "Column failure forced 2,744 trucks/day onto a 7-mile Coatesville local detour and triggered $26.2M emergency replacement.",
  };
}

/**
 * Returns the Enlightenment Dragon's 3-line Essential Complexity sequence.
 */
export function getBridgeEssentialSequence(
  bridge: BridgeCandidate,
  scenario: ScenarioMode
): EssentialSequenceStep[] {
  const flow = getBridgeFlowStagnation(bridge);
  const ccpm = getBridgeCcpm(bridge);
  const localStr = formatUsdCompact(bridge.kpis.financing.localMatchRehabUsd);
  const legacyConstraint = bridge.policyContext.offSystemBridge
    ? `Drop local-only ${bridge.kpis.financing.localMatchPct}% match silo (${localStr}) that treats off-system trusses/girders as un-fundable until Rating 1.`
    : `Drop reactive emergency-only TIP sequencing and deck-only scoring that hides ${flow.maskedDecayElementId ? `#${flow.maskedDecayElementId}` : "substructure/joint"} decay.`;

  return [
    {
      order: 1,
      stage: "Drop Legacy Constraint",
      text: legacyConstraint,
    },
    {
      order: 2,
      stage: "Resolve Coupled Ring of Fire",
      text: `${flow.replacementPod} resolves ${flow.coupledDsmCell.col} ⇄ ${flow.coupledDsmCell.row} (${ccpm.scenarioB.activeConstraint}).`,
    },
    {
      order: 3,
      stage: "Next Human Decision",
      text:
        scenario === "B"
          ? `Sign off ${getFundingPathLabel(bridge)} and approve MicroStation DGN element #${flow.maskedDecayElementId} modeling (human review gate).`
          : `Preview Scenario B, compare ${ccpm.scenarioA.bufferConsumedPct}% vs ${ccpm.scenarioB.bufferConsumedPct}% CCPM buffer burn, and verify Signal #${flow.maskedDecayElementId}.`,
    },
  ];
}

/**
 * Generates a bridge- and query-parameterized MicroStation 2026.2+ Python snippet
 * with DgnFile.DoSaveTo backup and AUTO_SAVE = False safety policy intact.
 */
export function buildMicrostationPythonSnippet(
  bridge: BridgeCandidate,
  query?: ToolsmithQuerySpec | null
): string {
  const priorityEls = getPriorityElements(bridge);
  const minCs4 = query?.minCs4Pct ?? 1;
  const minCs3 = query?.minCs3Pct ?? 40;
  const targetEls =
    query?.elementIds && query.elementIds.length > 0
      ? priorityEls.filter((el) => query.elementIds?.includes(el.elementId))
      : priorityEls.filter((el) => el.cs4_pct >= minCs4 || el.cs3_pct >= minCs3).slice(0, 4);

  const selected = targetEls.length > 0 ? targetEls : priorityEls.slice(0, 3);
  const targetEntries = selected
    .map(
      (el) =>
        `    "${el.elementId}": {"name": "${el.name}", "cs4": ${el.cs4_pct}, "cs3": ${el.cs3_pct}, "hi": ${el.healthIndex}, "rgb": ${
          el.cs4_pct >= 20 ? "(172, 38, 70)" : el.cs3_pct >= 40 ? "(229, 161, 111)" : "(224, 185, 120)"
        }},`
    )
    .join("\n");

  const shortName = BRIDGE_SHORT_LABELS[bridge.bridgeId] ?? bridge.shortLabel ?? bridge.name;
  const queryHeader = query?.queryText ? ` | Query: ${query.queryText}` : "";

  return `# MicroStation 2026.2+ MCP (copilot mcpstart) — ${shortName} (${bridge.bridgeId})${queryHeader}
# Safe Ops Policy: AUTO_SAVE = False | DgnFile.DoSaveTo backup required before mutation
from MSPyBentley import *
from MSPyDgnPlatform import *
from MSPyMstnPlatform import *

AUTO_SAVE = False
BRIDGE_ID = "${bridge.bridgeId}"

NBE_TARGETS = {
${targetEntries}
}

def apply_hr8870_rehab_preview(bridge_id=BRIDGE_ID):
    dgn_file = ISessionMgr.ActiveDgnFile
    dgn_model = ISessionMgr.ActiveDgnModelRef
    # 1. Backup active DGN before creating Proposed Rehab level elements
    # dgn_file.DoSaveTo(f"{dgn_file.GetFileName()}.bak", DgnFileFormatType.eCurrent)
    # 2. Isolate & color-code NBE targets on Level NBE_CS4 / PROPOSED_REHAB_HR8870 (no auto-commit)
    return f"Shepherd MCP staged {len(NBE_TARGETS)} targets on {bridge_id} (AUTO_SAVE={AUTO_SAVE})"`;
}

/**
 * Returns bridge-specific initial MicroStation MCP jobs with Human Sovereignty review gating.
 */
export function getInitialMcpJobsForBridge(bridgeId: string): McpJob[] {
  const bridge = findBridgeById(bridgeId);
  const shortName = BRIDGE_SHORT_LABELS[bridge.bridgeId] ?? bridge.shortLabel ?? bridge.name;
  const priorityEls = getPriorityElements(bridge);
  const targetIds = priorityEls
    .filter((el) => el.cs4_pct > 0 || el.cs3_pct >= 40)
    .slice(0, 3)
    .map((el) => el.elementId);
  const resolvedTargets = targetIds.length > 0 ? targetIds : priorityEls.slice(0, 2).map((e) => e.elementId);
  const worst = priorityEls[0];

  return [
    {
      id: `job-${bridge.bridgeId.slice(-5)}-01`,
      collection: "mcpJobs",
      bridgeId: bridge.bridgeId,
      command: "copilot mcpstart :: inspect_snbi_nbe_elements",
      dragon: "emberwatch",
      status: "completed",
      updatedAt: "10:58:15 UTC",
      humanReviewRequired: false,
      humanApproved: true,
      autoSaved: false,
      params: { targetElements: resolvedTargets },
      summary: `Queried ${shortName} (${bridge.bridgeId}) SNBI/NBE profile; worst member #${worst?.elementId ?? "N/A"} ${worst?.name ?? ""} (${worst?.cs4_pct ?? 0}% CS4, HI=${worst?.healthIndex ?? 0}).`,
    },
    {
      id: `job-${bridge.bridgeId.slice(-5)}-02`,
      collection: "mcpJobs",
      bridgeId: bridge.bridgeId,
      command: "mstn_python :: color_code_cs3_cs4_levels.py",
      dragon: "ironmaw",
      status: "completed",
      updatedAt: "11:00:22 UTC",
      humanReviewRequired: false,
      humanApproved: true,
      autoSaved: false,
      params: { cs4Min: 20, cs3Min: 40, targetElements: resolvedTargets },
      summary: `Color-coded elements [${resolvedTargets.join(", ")}] on Level NBE_CS4/NBE_CS3 for ${shortName} with DgnFile.DoSaveTo backup.`,
    },
    {
      id: `job-${bridge.bridgeId.slice(-5)}-03`,
      collection: "mcpJobs",
      bridgeId: bridge.bridgeId,
      command: "mstn_python :: model_hr8870_rehab_collars.py",
      dragon: "ironmaw",
      status: "awaiting_human_review",
      updatedAt: "Awaiting human review",
      humanReviewRequired: true,
      humanApproved: false,
      autoSaved: false,
      params: {
        cs4Min: 20,
        cs3Min: 40,
        targetElements: resolvedTargets,
        rehabLevel: "PROPOSED_REHAB_HR8870",
      },
      summary: `Stages ${bridge.kpis.constructability.recommendedIntervention} on ${shortName} (AUTO_SAVE = False until human approval).`,
    },
  ];
}

function formatManifestedSeatAttribution(manifest: BridgeDragonManifestation): string {
  return `${manifest.manifestedName} #${manifest.rosterNumber} (${manifest.seatLabel})`;
}

/**
 * Returns bridge-specific initial Ledger entries strictly grounded in hero-bridge-snbi.json.
 */
export function getInitialLedgerForBridge(bridgeId: string): LedgerEntry[] {
  const bridge = findBridgeById(bridgeId);
  const shortName = BRIDGE_SHORT_LABELS[bridge.bridgeId] ?? bridge.shortLabel ?? bridge.name;
  const flow = getBridgeFlowStagnation(bridge);
  const localStr = formatUsdCompact(bridge.kpis.financing.localMatchRehabUsd);
  const channelText =
    bridge.snbi.channelRating !== null && bridge.snbi.channelRating !== undefined
      ? `Channel ${bridge.snbi.channelRating}`
      : "Non-waterway";
  const scourText = bridge.snbi.scourRating ?? "N";

  const shepherdManifest = getBridgeManifestation(bridge.bridgeId, "the-ledger");
  const aetherManifest = getBridgeManifestation(bridge.bridgeId, "aetherwing");
  const ironmawManifest = getBridgeManifestation(bridge.bridgeId, "ironmaw");

  return [
    {
      id: `led-${bridge.bridgeId.slice(-5)}-1`,
      timestamp: "10:58:12 UTC",
      actor: formatManifestedSeatAttribution(shepherdManifest),
      category: "Selection",
      message: `Watchdog active on ${shortName} (${bridge.bridgeId}): Rating ${bridge.snbi.BC13_lowestConditionRating}, ${bridge.kpis.utility.averageDailyTraffic.toLocaleString()} ADT, ${channelText} / Scour ${scourText}.`,
      provenance: "hero-bridge-snbi.json",
    },
    {
      id: `led-${bridge.bridgeId.slice(-5)}-2`,
      timestamp: "10:59:04 UTC",
      actor: formatManifestedSeatAttribution(aetherManifest),
      category: "Scenario",
      message: `Verified ${getFundingPathLabel(bridge)} for ${shortName} (${localStr} local match, ${bridge.kpis.constructability.rehabDurationMonths}-mo rehab).`,
      provenance: "hero-bridge-snbi.json",
    },
    {
      id: `led-${bridge.bridgeId.slice(-5)}-3`,
      timestamp: "11:00:22 UTC",
      actor: formatManifestedSeatAttribution(ironmawManifest),
      category: "MCP",
      message: `Staged rehab job for #${flow.maskedDecayElementId} on ${shortName} awaiting human steward approval (AUTO_SAVE = False).`,
      provenance: "dragon-topology-v1.json",
    },
  ];
}

export function getBridgeBrief(
  bridge: BridgeCandidate,
  dragonId: DragonId,
  scenario: ScenarioMode
): string {
  const { financing, constructability, utility, need } = bridge.kpis;
  const rehabM = formatUsdCompact(financing.estimatedRehabCostUsd);
  const deferM = (financing.deferredFailureCostYear5Usd / 1e6).toFixed(1);
  const localM = formatUsdCompact(financing.localMatchRehabUsd);
  const ccpm = getBridgeCcpm(bridge);
  const flow = getBridgeFlowStagnation(bridge);
  const fundingLabel = bridge.policyContext.offSystemBridge
    ? "20% Off-System Set-Aside + STAG"
    : "FY2027–2031 NHS Formula + STAG";
  const manifest = getBridgeManifestation(bridge.bridgeId, dragonId);
  const attribution = formatManifestedSeatAttribution(manifest);

  if (dragonId === "emberwatch") {
    return scenario === "A"
      ? `${attribution}: ${bridge.name} (${utility.averageDailyTraffic.toLocaleString()} ADT, ${bridge.location.county}) carries posting '${bridge.snbi.loadPostingStatus}' and ${utility.detourLengthMiles}-mi detours. ${manifest.voiceScenarioA}`
      : `${attribution}: H.R. 8870 restores community mobility across ${bridge.location.county} (${utility.averageDailyTraffic.toLocaleString()} ADT). ${manifest.voiceScenarioB}`;
  }
  if (dragonId === "aetherwing") {
    return scenario === "A"
      ? `${attribution} warns: deferring ${rehabM} rehab compounds into $${deferM}M Year-5 failure while Lowest Rating drops from ${bridge.snbi.BC13_lowestConditionRating} to ${need.projectedYear5RatingIfDeferred}.`
      : `${attribution}: H.R. 8870 ${fundingLabel} (${financing.hr8870FederalSharePct}% Fed Share, ${localM} local match) converts ${bridge.name.split(" over ")[0]} into a Rating ${need.projectedYear5RatingIfRehabbed} asset in ${constructability.rehabDurationMonths} months.`;
  }
  if (dragonId === "ironmaw") {
    return scenario === "A"
      ? `${attribution}: CCPM buffer burn hits ${ccpm.scenarioA.bufferConsumedPct}% (${ccpm.scenarioA.zone} Zone) — ${ccpm.scenarioA.activeConstraint}; ${constructability.replacementDurationMonths}-month full replacement locks up crews under legacy silos.`
      : `${attribution}: MicroStation 2026.2 (copilot mcpstart) delivers ${constructability.recommendedIntervention} in ${constructability.rehabDurationMonths} months with CCPM buffer protected at ${ccpm.scenarioB.bufferConsumedPct}%.`;
  }
  const systemicBind = bridge.policyContext.offSystemBridge
    ? "off-system local match gaps and deck-weighted scoring"
    : "NHS arterial coordination windows and multi-agency permitting";
  return scenario === "A"
    ? `${attribution} exposes Ring of Fire coupling (${flow.coupledDsmCell.col} ⇄ ${flow.coupledDsmCell.row}); ${systemicBind} and overloaded siloed reviews—not lack of local stewardship—kept this ${bridge.specs.ageYears ?? 100}-yr structure stuck.`
    : `${attribution} feeds ${bridge.name.split(" over ")[0]}'s ${constructability.rehabDurationMonths}-month rehab outcomes and ${flow.replacementPod} alignment back into the 44-bridge PA Poor portfolio.`;
}

export const INITIAL_LEDGER_ENTRIES: LedgerEntry[] = getInitialLedgerForBridge(
  BRIDGE_CANDIDATES[0].bridgeId
);

export const INITIAL_MCP_JOBS: McpJob[] = getInitialMcpJobsForBridge(
  BRIDGE_CANDIDATES[0].bridgeId
);

export const MICROSTATION_PYTHON_SNIPPET = buildMicrostationPythonSnippet(BRIDGE_CANDIDATES[0]);
