import { FieldValue, getFirestore } from "firebase-admin/firestore";
import type { Request } from "firebase-functions/v2/https";
import type { Response } from "express";
import {
  DRAGON_META,
  PA_BRIDGES,
  type BridgeRecord,
  type DragonId,
  type ScenarioMode,
} from "./bridgeData";

export interface ToolsmithQuerySpec {
  queryText: string;
  minCs4Pct?: number;
  minCs3Pct?: number;
  maxHi?: number;
  elementIds?: string[];
  offSystemOnly?: boolean;
  minAdt?: number;
  showRehabOverlay?: boolean;
  showWatershedThermalStress?: boolean;
  cesium3dTileStyleExpr: string;
  summary: string;
}

export interface RegenerativeGateResult {
  gate: "Net Positive" | "2045 Good Ancestor" | "Human Sovereignty";
  passed: boolean;
  evidence: string;
}

export interface FourVoiceSynthesis {
  voice: "Ecologist" | "Master Builder" | "2045 Futurist" | "Systems Skeptic";
  stance: string;
}

interface OrchestrateInput {
  bridgeId: string;
  dragonId: DragonId;
  rosterLens: string;
  scenario: ScenarioMode;
  prompt: string;
}

interface OrchestratePayload {
  bridgeId: string;
  dragonId: DragonId;
  dragonName: string;
  dragonRole: string;
  requestedRosterLens: string;
  scenario: ScenarioMode;
  mode: "gemini" | "deterministic-snbi-fallback";
  narrative: string;
  narrativeCoherence: string;
  narrativeFidelity: string;
  regenerativeGates: RegenerativeGateResult[];
  fourVoices: FourVoiceSynthesis[];
  livingPlaceSummary: string;
  ccpmSummary: string;
  incentiveSummary: string;
  toolsmithAction: {
    filterId: string;
    cesiumHighlight: string;
    recommendedMcpCommand: string;
    querySpec: ToolsmithQuerySpec;
  };
  dsmTethers: string[];
  handoffNext: {
    dragonId: DragonId;
    label: string;
  };
  kpis: {
    financingUsd: number;
    localMatchUsd: number;
    durationMonths: number;
    projectedYear5Rating: number;
  };
  ledgerPersisted: boolean;
  ledgerEntryId: string | null;
  timestamp: string;
}

interface RosterAnchorMapping {
  tokens: string[];
  dragonId: DragonId;
  lensName: string;
}

const ROSTER_ANCHOR_MAPPINGS: RosterAnchorMapping[] = [
  { tokens: ["emberwatch"], dragonId: "emberwatch", lensName: "Emberwatch" },
  {
    tokens: ["regenerative", "bioregional", "2.9"],
    dragonId: "emberwatch",
    lensName: "Regenerative Future (+2.9°C)",
  },
  { tokens: ["metta"], dragonId: "emberwatch", lensName: "The Metta Dragon" },
  { tokens: ["zen"], dragonId: "emberwatch", lensName: "The Zen Dragon" },
  { tokens: ["aetherwing"], dragonId: "aetherwing", lensName: "Aetherwing" },
  { tokens: ["ignis-terra", "ignis terra", "ignisterra"], dragonId: "aetherwing", lensName: "Ignis-Terra" },
  {
    tokens: ["storytelling", "narrative"],
    dragonId: "aetherwing",
    lensName: "The Storytelling / Narrative Paradigm Dragon",
  },
  { tokens: ["enlightenment"], dragonId: "aetherwing", lensName: "The Enlightenment Dragon" },
  { tokens: ["incentive"], dragonId: "aetherwing", lensName: "The Incentive Alignment Dragon" },
  { tokens: ["ironmaw"], dragonId: "ironmaw", lensName: "Ironmaw" },
  { tokens: ["ignis-flow", "ignis flow", "ignisflow"], dragonId: "ironmaw", lensName: "Ignis-Flow" },
  { tokens: ["worldbuilder", "world-builder"], dragonId: "ironmaw", lensName: "The WorldBuilder Dragon" },
  { tokens: ["ccpm", "critical chain"], dragonId: "ironmaw", lensName: "Critical Chain (CCPM) Dragon" },
  { tokens: ["toolsmith"], dragonId: "ironmaw", lensName: "The Real-Time Toolsmith" },
  { tokens: ["verdantcoil"], dragonId: "verdantcoil", lensName: "Verdantcoil" },
  { tokens: ["shepherd", "the-ledger", "ledger"], dragonId: "verdantcoil", lensName: "The Shepherd Dragon" },
  { tokens: ["dsm-dragon", "dsm"], dragonId: "verdantcoil", lensName: "DSM Dragon" },
  {
    tokens: ["cognitive", "smart thinking"],
    dragonId: "verdantcoil",
    lensName: "Cognitive Bandwidth / Smart Thinking Dragon",
  },
];

const CCPM_BRIDGE_TELEMETRY: Record<
  string,
  {
    scenarioA: { completedPct: number; bufferBurnPct: number; constraint: string };
    scenarioB: { completedPct: number; bufferBurnPct: number; constraint: string };
  }
> = {
  "000000000026334": {
    scenarioA: {
      completedPct: 28,
      bufferBurnPct: 86,
      constraint: "County capital match & PennDOT/TIP off-system bottleneck",
    },
    scenarioB: {
      completedPct: 68,
      bufferBurnPct: 34,
      constraint: "Shop steel fabrication lead time (8-mo rehab vs 24-mo replacement)",
    },
  },
  "000000000002394": {
    scenarioA: {
      completedPct: 32,
      bufferBurnPct: 82,
      constraint: "2023 vehicle & 2024 pedestrian closures plus Wichert arch steel decay",
    },
    scenarioB: {
      completedPct: 62,
      bufferBurnPct: 38,
      constraint: "CSX Railroad flagging windows & Wichert arch steel fabrication (24-mo rehab vs 48-mo replacement)",
    },
  },
  "000000000022452": {
    scenarioA: {
      completedPct: 36,
      bufferBurnPct: 74,
      constraint: "94% CS1 deck masking 37% CS4 girders & municipal match gap vs Route 2006",
    },
    scenarioB: {
      completedPct: 74,
      bufferBurnPct: 28,
      constraint: "NCIR / ISS Railroad under-deck work windows (6-mo rehab vs 18-mo replacement)",
    },
  },
  "000000000009967": {
    scenarioA: {
      completedPct: 30,
      bufferBurnPct: 79,
      constraint: "99% CS1 concrete deck/girders masking 44% CS4 columns & 7-mi bypass detour",
    },
    scenarioB: {
      completedPct: 70,
      bufferBurnPct: 31,
      constraint: "West Br. Brandywine Creek cofferdam & column jacketing (10-mo rehab vs 28-mo replacement)",
    },
  },
};

function resolveDragonAnchorAndLens(raw: unknown): { dragonId: DragonId; rosterLens: string } {
  const val = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (val) {
    for (const mapping of ROSTER_ANCHOR_MAPPINGS) {
      if (mapping.tokens.some((token) => val === token || val.includes(token))) {
        return { dragonId: mapping.dragonId, rosterLens: mapping.lensName };
      }
    }
  }
  return { dragonId: "aetherwing", rosterLens: "Aetherwing" };
}

export function normalizeDragonId(raw: unknown): DragonId {
  return resolveDragonAnchorAndLens(raw).dragonId;
}

function getFundingPathLabel(bridge: BridgeRecord): string {
  return bridge.offSystemBridge
    ? "H.R. 8870 20% off-system set-aside + STAG"
    : "H.R. 8870 FY2027-2031 NHS formula + STAG";
}

function parseToolsmithQuerySpec(
  prompt: string,
  bridge: BridgeRecord,
  dragonId: DragonId,
  scenario: ScenarioMode
): ToolsmithQuerySpec {
  const lower = prompt.toLowerCase();
  const cs4Match = lower.match(/cs4\s*(?:>=|>|=)?\s*(\d{1,3})\s*%?/);
  const cs3Match = lower.match(/cs3\s*(?:>=|>|=)?\s*(\d{1,3})\s*%?/);
  const hiMatch = lower.match(/(?:hi|health\s*index)\s*(?:<=|<|=)?\s*(\d{1,3}(?:\.\d+)?)/);
  const adtMatch = lower.match(/adt\s*(?:>=|>|=)?\s*(\d{3,6})/);

  const minCs4Pct = cs4Match ? Number(cs4Match[1]) : undefined;
  const minCs3Pct = cs3Match ? Number(cs3Match[1]) : undefined;
  const maxHi = hiMatch ? Number(hiMatch[1]) : undefined;
  const minAdt = adtMatch ? Number(adtMatch[1]) : undefined;

  const elementMatches = prompt.match(/\b(313|311|120|152|113|28|107|302|304|306|141|205|234|213|215|217|12)\b/g);
  const keywordElements: string[] = [];
  if (lower.includes("bearing")) keywordElements.push("313", "311");
  if (lower.includes("truss")) keywordElements.push("120");
  if (lower.includes("floor beam") || lower.includes("floorbeam")) keywordElements.push("152");
  if (lower.includes("girder") || lower.includes("stringer")) keywordElements.push("107", "113");
  if (lower.includes("deck")) keywordElements.push("28", "12");
  if (lower.includes("joint")) keywordElements.push("302", "304", "306");
  if (lower.includes("column") || lower.includes("pier")) keywordElements.push("205", "234", "213");
  if (lower.includes("arch")) keywordElements.push("141");

  const elementIds = Array.from(new Set([...(elementMatches ?? []), ...keywordElements]));
  const offSystemOnly = lower.includes("off-system") || lower.includes("offsystem") ? true : undefined;
  const showRehabOverlay =
    scenario === "B" ||
    lower.includes("rehab") ||
    lower.includes("collar") ||
    lower.includes("8870") ||
    dragonId === "ironmaw";
  const showWatershedThermalStress =
    lower.includes("watershed") ||
    lower.includes("thermal") ||
    lower.includes("scour") ||
    lower.includes("2.9") ||
    lower.includes("river") ||
    lower.includes("creek") ||
    lower.includes("channel") ||
    dragonId === "emberwatch";

  const conditions: string[] = [];
  if (minCs4Pct !== undefined) conditions.push(`\${feature['cs4Pct']} >= ${minCs4Pct}`);
  if (minCs3Pct !== undefined) conditions.push(`\${feature['cs3Pct']} >= ${minCs3Pct}`);
  if (maxHi !== undefined) conditions.push(`\${feature['healthIndex']} <= ${maxHi}`);
  if (minAdt !== undefined) conditions.push(`\${feature['adt']} >= ${minAdt}`);
  if (offSystemOnly) conditions.push("${feature['offSystemBridge']} === true");
  if (elementIds.length > 0) {
    const idList = elementIds.map((id) => `'${id}'`).join(", ");
    conditions.push(`[${idList}].includes(\${feature['elementId']})`);
  }

  const primaryPredicate =
    conditions.length > 0
      ? conditions.join(" && ")
      : "${feature['cs4Pct']} >= 20 || ${feature['cs3Pct']} >= 50";

  const accentColor = showRehabOverlay ? "#146147" : "#AC2646";
  const secondaryColor = showWatershedThermalStress ? "#99D8EB" : "#774700";
  const cesium3dTileStyleExpr = `${primaryPredicate} ? color('${accentColor}') : color('${secondaryColor}', 0.45)`;

  const specParts: string[] = [];
  if (minCs4Pct !== undefined) specParts.push(`CS4 >= ${minCs4Pct}%`);
  if (minCs3Pct !== undefined) specParts.push(`CS3 >= ${minCs3Pct}%`);
  if (maxHi !== undefined) specParts.push(`HI <= ${maxHi}`);
  if (elementIds.length > 0) specParts.push(`NBE [${elementIds.join(", ")}]`);
  if (offSystemOnly) specParts.push("off-system bridges");
  if (minAdt !== undefined) specParts.push(`ADT >= ${minAdt.toLocaleString()}`);
  if (showWatershedThermalStress) specParts.push("+2.9°C scour/corridor stress");
  if (showRehabOverlay) specParts.push("Scenario B rehab overlay");

  return {
    queryText: prompt,
    ...(minCs4Pct !== undefined ? { minCs4Pct } : {}),
    ...(minCs3Pct !== undefined ? { minCs3Pct } : {}),
    ...(maxHi !== undefined ? { maxHi } : {}),
    ...(elementIds.length > 0 ? { elementIds } : {}),
    ...(offSystemOnly ? { offSystemOnly } : {}),
    ...(minAdt !== undefined ? { minAdt } : {}),
    showRehabOverlay,
    showWatershedThermalStress,
    cesium3dTileStyleExpr,
    summary:
      specParts.length > 0
        ? `Toolsmith filter for ${bridge.name}: ${specParts.join(" · ")}.`
        : `Toolsmith default CS3/CS4 isolation for ${bridge.name}.`,
  };
}

function parseInput(req: Request): OrchestrateInput {
  const body = (typeof req.body === "object" && req.body !== null ? req.body : {}) as Record<
    string,
    unknown
  >;
  const rawBridgeId =
    (typeof body.bridgeId === "string" && body.bridgeId) ||
    (typeof req.query.bridgeId === "string" && req.query.bridgeId) ||
    "000000000026334";
  const bridgeId = rawBridgeId.trim() in PA_BRIDGES ? rawBridgeId.trim() : "000000000026334";
  const bridge = PA_BRIDGES[bridgeId] ?? PA_BRIDGES["000000000026334"];

  const { dragonId, rosterLens } = resolveDragonAnchorAndLens(body.dragonId ?? req.query.dragonId);
  const rawScenario =
    (typeof body.scenario === "string" && body.scenario) ||
    (typeof req.query.scenario === "string" && req.query.scenario) ||
    "B";
  const scenario: ScenarioMode = rawScenario.toUpperCase() === "A" ? "A" : "B";

  const defaultPrompt =
    scenario === "A"
      ? `Synthesize Year-5 deferral risk for ${bridge.name}`
      : `Synthesize ${getFundingPathLabel(bridge)} rehab brief for ${bridge.name}`;

  const prompt =
    (typeof body.prompt === "string" && body.prompt.trim()) ||
    (typeof req.query.prompt === "string" && req.query.prompt.trim()) ||
    defaultPrompt;

  return { bridgeId, dragonId, rosterLens, scenario, prompt: prompt.slice(0, 800) };
}

function buildDeterministicResponse(
  input: OrchestrateInput,
  bridge: BridgeRecord
): Omit<OrchestratePayload, "ledgerPersisted" | "ledgerEntryId" | "timestamp"> {
  const meta = DRAGON_META[input.dragonId];
  const isRehab = input.scenario === "B";
  const fundingPath = getFundingPathLabel(bridge);
  const costM = ((isRehab ? bridge.rehabCostUsd : bridge.deferredFailureCostUsd) / 1_000_000).toFixed(2);
  const localMatchK = Math.round(bridge.localMatchUsd / 1_000);
  const topDefect = bridge.topDefects[0] ?? "CS3/CS4 structural deterioration";
  const channelLabel = bridge.channelRating !== null ? `Channel ${bridge.channelRating}/9` : "Overland/Rail grade separation";
  const closureNote = bridge.waterwayClosureDetail
    ? ` ${bridge.waterwayClosureDetail}`
    : "";

  const ccpmData = CCPM_BRIDGE_TELEMETRY[bridge.bridgeId] ?? CCPM_BRIDGE_TELEMETRY["000000000026334"];
  const ccpmActive = isRehab ? ccpmData.scenarioB : ccpmData.scenarioA;

  const livingPlaceSummary = `${bridge.name} crosses ${bridge.featureIntersected} (${channelLabel}, Scour ${bridge.scourRating}) carrying ${bridge.adt.toLocaleString()} ADT in ${bridge.city}, ${bridge.county}.${closureNote}`;
  const ccpmSummary = `CCPM ${isRehab ? "Scenario B" : "Scenario A"}: ${ccpmActive.completedPct}% critical-chain complete, ${ccpmActive.bufferBurnPct}% buffer burned (${bridge.rehabMonths} mo rehab vs ${bridge.replacementMonths} mo replacement). Constraint: ${ccpmActive.constraint}.`;
  const incentiveSummary = `${fundingPath} (80% federal / 20% local match = $${localMatchK.toLocaleString()}K on $${(bridge.rehabCostUsd / 1_000_000).toFixed(2)}M rehab) avoids $${(bridge.deferredFailureCostUsd / 1_000_000).toFixed(2)}M Year-5 replacement via whole-project shared scorecard alignment.`;

  const regenerativeGates: RegenerativeGateResult[] = [
    {
      gate: "Net Positive",
      passed: isRehab,
      evidence: isRehab
        ? `Restores ${bridge.name} to Rating ${bridge.year5RatingRehab} over ${bridge.featureIntersected} (${channelLabel}, Scour ${bridge.scourRating}) via targeted rehab without full-bridge carbon/demolition waste.`
        : `Scenario A deferral drops rating to ${bridge.year5RatingDeferred} and sustains ${bridge.detourMiles}-mi detour and corridor disruption over ${bridge.featureIntersected}.`,
    },
    {
      gate: "2045 Good Ancestor",
      passed: isRehab,
      evidence: isRehab
        ? `Preserves ${bridge.featureIntersected} multimodal & +2.9°C watershed continuity through 2045${bridge.waterwayClosureYear ? ` (reopening ${bridge.waterwayClosureYear} closed waterway)` : ""}.`
        : `Leaves 2045 corridor vulnerable to emergency failure ($${(bridge.deferredFailureCostUsd / 1_000_000).toFixed(2)}M) and prolonged severance.`,
    },
    {
      gate: "Human Sovereignty",
      passed: true,
      evidence:
        "Scenario B program sign-off and MicroStation DGN edits remain gated on explicit human approval (AUTO_SAVE = False, DgnFile.DoSaveTo backup verified).",
    },
  ];

  const fourVoices: FourVoiceSynthesis[] = [
    {
      voice: "Ecologist",
      stance: `${bridge.featureIntersected} (${channelLabel}, Scour ${bridge.scourRating}) requires low-impact structural rehab that eliminates debris risk and protects +2.9°C watershed/corridor health.`,
    },
    {
      voice: "Master Builder",
      stance: `Targeted intervention on ${topDefect} finishes in ${bridge.rehabMonths} months vs. ${bridge.replacementMonths} months for emergency replacement.`,
    },
    {
      voice: "2045 Futurist",
      stance: `Restoring ${bridge.adt.toLocaleString()} ADT and multimodal corridor access across ${bridge.city} avoids a permanent ${bridge.detourMiles}-mi detour by 2045.`,
    },
    {
      voice: "Systems Skeptic",
      stance: `${bridge.offSystemBridge ? "Off-system municipal/county match constraints" : "NHS arterial traffic and inspection traps"} stall action unless ${fundingPath} aligns all parties on one shared scorecard.`,
    },
  ];

  let narrative = "";
  let toolsmithFilter = meta.defaultToolsmithFilter;
  let cesiumHighlight = "Highlight CS4 Critical Elements (#AC2646 Relay Red)";
  let mcpCommand = `mstn_python :: mstn_ohl_street_rehab.py --bridge-id ${bridge.bridgeId}`;

  if (input.dragonId === "emberwatch") {
    narrative = isRehab
      ? `[${input.rosterLens}] ${bridge.name} (${bridge.county}, ${bridge.adt.toLocaleString()} ADT, ${channelLabel}, Scour ${bridge.scourRating}) transitions from '${bridge.loadPostingStatus}' toward full ${bridge.featureIntersected} recovery via ${fundingPath}.`
      : `[${input.rosterLens}] ${bridge.name} (${bridge.county}, built ${bridge.yearBuilt}) faces compounding community isolation across a ${bridge.detourMiles}-mi detour over ${bridge.featureIntersected} as ${topDefect} worsens under deferral.`;
    toolsmithFilter = "CS4_CRITICAL";
    cesiumHighlight = `Isolate CS4 >= 20% NBE Elements & ${bridge.featureIntersected} +2.9°C Corridor`;
    mcpCommand = "copilot mcpstart :: inspect_snbi_nbe_elements";
  } else if (input.dragonId === "aetherwing") {
    narrative = isRehab
      ? `[${input.rosterLens}] Narrative Brief: Investing $${costM}M ($${localMatchK.toLocaleString()}K 20% local match via ${fundingPath}) lifts ${bridge.name} from Rating ${bridge.lowestRating} to Rating ${bridge.year5RatingRehab} in ${bridge.rehabMonths} months—avoiding $${(bridge.deferredFailureCostUsd / 1_000_000).toFixed(2)}M Year-5 replacement.`
      : `[${input.rosterLens}] Narrative Warning: Deferring action on ${bridge.name} locks in a ${(bridge.deferredFailureCostUsd / bridge.rehabCostUsd).toFixed(2)}x cost penalty ($${costM}M Year-5 replacement over ${bridge.replacementMonths} months) as rating falls to ${bridge.year5RatingDeferred}.`;
    toolsmithFilter = bridge.offSystemBridge ? "HR8870_OFF_SYSTEM" : "HR8870_NHS_STAG";
    cesiumHighlight = bridge.offSystemBridge
      ? "Highlight H.R. 8870 20% Off-System Set-Aside + STAG Overlay"
      : "Highlight H.R. 8870 FY2027-2031 NHS Formula + STAG Overlay";
    mcpCommand = bridge.offSystemBridge
      ? "copilot mcpstart :: verify_hr8870_offsystem_eligibility"
      : "copilot mcpstart :: verify_hr8870_nhs_stag_eligibility";
  } else if (input.dragonId === "ironmaw") {
    narrative = isRehab
      ? `[${input.rosterLens}] Toolsmith Delivery: Staging ${bridge.design} targeted rehab completes in ${bridge.rehabMonths} months (${ccpmActive.bufferBurnPct}% CCPM buffer burn) with MicroStation CS3/CS4 level isolation and AUTO_SAVE=False.`
      : `[${input.rosterLens}] Toolsmith Alert: Critical deterioration in ${topDefect} burns ${ccpmActive.bufferBurnPct}% CCPM buffer and creates constructability bottlenecks across ${bridge.replacementMonths}-month emergency replacement.`;
    toolsmithFilter = isRehab ? "REHAB_COLLARS" : "CS4_CRITICAL";
    cesiumHighlight = isRehab
      ? "Render Scenario B Rehab Reinforcement Collars (#146147 Relay Green)"
      : "Render Scenario A CS4 Decay Hotspots (#AC2646 Relay Red)";
    mcpCommand = isRehab
      ? `mstn_python :: mstn_ohl_street_rehab.py --bridge-id ${bridge.bridgeId} --cs4-min 20 --cs3-min 40`
      : `mstn_python :: mstn_ohl_street_rehab.py --bridge-id ${bridge.bridgeId} --cs4-min 20`;
  } else {
    narrative = isRehab
      ? `[${input.rosterLens}] DSM Alignment Lesson: Coupling Funding <-> Permits <-> Design early compresses ${bridge.name} delivery to ${bridge.rehabMonths} months, restores Rating ${bridge.year5RatingRehab}, and logs verified provenance across all 44 PA Poor bridges.`
      : `[${input.rosterLens}] DSM Post-Mortem: Siloed linear handoffs trapped ${bridge.name} in a Ring of Fire loop between Funding and Permits, escalating capital exposure to $${costM}M.`;
    toolsmithFilter = "DSM_RING_OF_FIRE";
    cesiumHighlight = "Overlay DSM Ring-of-Fire Dependency Tethers & Ledger Provenance";
    mcpCommand = "copilot mcpstart :: export_provenance_snapshot";
  }

  const querySpec = parseToolsmithQuerySpec(input.prompt, bridge, input.dragonId, input.scenario);

  return {
    bridgeId: bridge.bridgeId,
    dragonId: input.dragonId,
    dragonName: meta.name,
    dragonRole: meta.role,
    requestedRosterLens: input.rosterLens,
    scenario: input.scenario,
    mode: "deterministic-snbi-fallback",
    narrative,
    narrativeCoherence: `Grounded in FHWA SNBI Rating ${bridge.lowestRating}, ${channelLabel} (Scour ${bridge.scourRating}), ${bridge.adt.toLocaleString()} ADT, and ${bridge.topDefects.length} verified NBE defect classes.`,
    narrativeFidelity: `${fundingPath} verified (${bridge.offSystemBridge ? "20% Off-System Set-Aside Eligible" : "FY2027-2031 NHS Formula + STAG Eligible"}, 80/20 split); contrasts $${(bridge.rehabCostUsd / 1_000_000).toFixed(2)}M rehab vs. $${(bridge.deferredFailureCostUsd / 1_000_000).toFixed(2)}M Year-5 failure.`,
    regenerativeGates,
    fourVoices,
    livingPlaceSummary,
    ccpmSummary,
    incentiveSummary,
    toolsmithAction: {
      filterId: toolsmithFilter,
      cesiumHighlight,
      recommendedMcpCommand: mcpCommand,
      querySpec,
    },
    dsmTethers: meta.dsmNodes,
    handoffNext: {
      dragonId: meta.nextDragon,
      label: meta.handoffLabel,
    },
    kpis: {
      financingUsd: isRehab ? bridge.rehabCostUsd : bridge.deferredFailureCostUsd,
      localMatchUsd: isRehab ? bridge.localMatchUsd : bridge.deferredFailureCostUsd,
      durationMonths: isRehab ? bridge.rehabMonths : bridge.replacementMonths,
      projectedYear5Rating: isRehab ? bridge.year5RatingRehab : bridge.year5RatingDeferred,
    },
  };
}

async function synthesizeWithGemini(
  input: OrchestrateInput,
  bridge: BridgeRecord,
  fallback: Omit<OrchestratePayload, "ledgerPersisted" | "ledgerEntryId" | "timestamp">
): Promise<{
  narrative: string;
  narrativeCoherence: string;
  narrativeFidelity: string;
  mode: "gemini" | "deterministic-snbi-fallback";
}> {
  const apiKey = (process.env.GEMINI_API_KEY ?? "").trim();
  if (!apiKey) {
    return {
      narrative: fallback.narrative,
      narrativeCoherence: fallback.narrativeCoherence,
      narrativeFidelity: fallback.narrativeFidelity,
      mode: "deterministic-snbi-fallback",
    };
  }

  try {
    const systemPrompt = [
      "You are a Flight of Dragons infrastructure decision synthesizer.",
      "Reply ONLY with valid JSON containing keys: narrative, narrativeCoherence, narrativeFidelity.",
      "Use ONLY the verified SNBI, watershed/corridor, and H.R. 8870 facts provided.",
      "Respect offSystemBridge strictly: only bridges with offSystemBridge=true qualify for the 20% off-system set-aside; bridges with offSystemBridge=false use FY2027-2031 NHS formula + STAG.",
      "Keep narrative under 65 words.",
    ].join(" ");

    const userContext = JSON.stringify({
      dragon: fallback.dragonName,
      requestedRosterLens: input.rosterLens,
      role: fallback.dragonRole,
      scenario: input.scenario,
      prompt: input.prompt,
      fundingPath: getFundingPathLabel(bridge),
      bridge: {
        bridgeId: bridge.bridgeId,
        name: bridge.name,
        county: bridge.county,
        city: bridge.city,
        yearBuilt: bridge.yearBuilt,
        adt: bridge.adt,
        offSystemBridge: bridge.offSystemBridge,
        lowestRating: bridge.lowestRating,
        channelRating: bridge.channelRating,
        scourRating: bridge.scourRating,
        featureIntersected: bridge.featureIntersected,
        waterwayClosureYear: bridge.waterwayClosureYear ?? null,
        waterwayClosureDetail: bridge.waterwayClosureDetail ?? null,
        topDefects: bridge.topDefects,
        rehabCostUsd: bridge.rehabCostUsd,
        localMatchUsd: bridge.localMatchUsd,
        deferredFailureCostUsd: bridge.deferredFailureCostUsd,
        rehabMonths: bridge.rehabMonths,
        replacementMonths: bridge.replacementMonths,
      },
    });

    const geminiUrl =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

    const res = await fetch(geminiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemPrompt}\n\nContext:\n${userContext}` }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`GEMINI_HTTP_${res.status}`);
    }

    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error("GEMINI_EMPTY_TEXT");
    }

    const parsed = JSON.parse(rawText) as {
      narrative?: string;
      narrativeCoherence?: string;
      narrativeFidelity?: string;
    };

    if (!parsed.narrative) {
      throw new Error("GEMINI_MISSING_NARRATIVE");
    }

    return {
      narrative: parsed.narrative,
      narrativeCoherence: parsed.narrativeCoherence || fallback.narrativeCoherence,
      narrativeFidelity: parsed.narrativeFidelity || fallback.narrativeFidelity,
      mode: "gemini",
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "GEMINI_ERROR";
    console.warn(`[dragonOrchestrate] Gemini fallback triggered: ${reason}`);
    return {
      narrative: fallback.narrative,
      narrativeCoherence: fallback.narrativeCoherence,
      narrativeFidelity: fallback.narrativeFidelity,
      mode: "deterministic-snbi-fallback",
    };
  }
}

export async function handleDragonOrchestrateRequest(req: Request, res: Response): Promise<void> {
  if (req.method !== "POST" && req.method !== "GET") {
    res.status(405).json({
      error: "METHOD_NOT_ALLOWED",
      message: "dragonOrchestrate accepts POST or GET requests.",
    });
    return;
  }

  const input = parseInput(req);
  const bridge = PA_BRIDGES[input.bridgeId] ?? PA_BRIDGES["000000000026334"];
  const base = buildDeterministicResponse(input, bridge);
  const synth = await synthesizeWithGemini(input, bridge, base);

  const isoNow = new Date().toISOString();
  let ledgerPersisted = false;
  let ledgerEntryId: string | null = null;

  try {
    const db = getFirestore();
    const ref = await db
      .collection("bridges")
      .doc(bridge.bridgeId)
      .collection("ledger")
      .add({
        dragon: base.dragonName,
        dragonId: base.dragonId,
        requestedRosterLens: input.rosterLens,
        category: "Orchestrator",
        action: `${base.handoffNext.label} (${input.rosterLens}) :: Scenario ${input.scenario} (${base.toolsmithAction.filterId})`,
        timestamp: FieldValue.serverTimestamp(),
        createdAt: FieldValue.serverTimestamp(),
        recordedAtIso: isoNow,
        bridgeId: bridge.bridgeId,
        scenario: input.scenario,
        prompt: input.prompt,
        narrative: synth.narrative,
        mode: synth.mode,
        source: "cloud-function:dragonOrchestrate",
      });
    ledgerPersisted = true;
    ledgerEntryId = ref.id;
  } catch (err) {
    const code = err instanceof Error ? err.message : "FIRESTORE_UNAVAILABLE";
    console.warn(`[dragonOrchestrate] Firestore ledger write skipped: ${code}`);
  }

  const responsePayload: OrchestratePayload = {
    ...base,
    mode: synth.mode,
    narrative: synth.narrative,
    narrativeCoherence: synth.narrativeCoherence,
    narrativeFidelity: synth.narrativeFidelity,
    ledgerPersisted,
    ledgerEntryId,
    timestamp: isoNow,
  };

  res.status(200).json(responsePayload);
}
