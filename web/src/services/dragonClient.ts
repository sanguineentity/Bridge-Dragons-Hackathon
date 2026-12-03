import {
  dragonTopology,
  getBridgeBrief,
  getBridgeCcpm,
  getBridgeFlowStagnation,
  getBridgeIncentiveScorecard,
  getBridgeWorldBuilderLens,
} from "../data/mockData";
import type {
  AtlasSelectionId,
  BridgeCandidate,
  DragonId,
  DragonOrchestrateResponse,
  FourVoiceSynthesis,
  ItwinHealthResponse,
  ItwinTilesetResponse,
  RegenerativeGateResult,
  ScenarioMode,
  SnbiElement,
  ToolsmithQuerySpec,
} from "../types";

export interface OrchestrateDragonParams {
  bridge: BridgeCandidate;
  dragonId: AtlasSelectionId;
  scenario: ScenarioMode;
  prompt?: string;
  rosterLens?: string;
}

function shouldProbeCloudApi(): boolean {
  if (import.meta.env.VITE_ENABLE_CLOUD_API === "true") {
    return true;
  }
  if (typeof window === "undefined") {
    return false;
  }
  const host = window.location.hostname.toLowerCase();
  return host.endsWith(".web.app") || host.endsWith(".firebaseapp.com");
}

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get("content-type") ?? "";
  return ct.toLowerCase().includes("application/json");
}

function getPrimaryElements(bridge: BridgeCandidate): SnbiElement[] {
  return (bridge.elements ?? bridge.snbi.elements ?? []).filter(
    (el) => el.parentElementId === null
  );
}

function formatUsdCompact(usd: number): string {
  if (usd >= 1e6) return `$${(usd / 1e6).toFixed(2)}M`;
  return `$${Math.round(usd / 1000)}K`;
}

export function parseToolsmithPromptLocally(
  prompt: string,
  bridge: BridgeCandidate,
  scenario: ScenarioMode
): ToolsmithQuerySpec {
  const cleanPrompt = prompt.trim() || "Inspect critical CS4/CS3 NBE elements";
  const lower = cleanPrompt.toLowerCase();
  const elements = getPrimaryElements(bridge);

  const cs4Match = lower.match(/cs4\s*(?:>=|>|=)?\s*(\d+)/);
  const cs3Match = lower.match(/cs3\s*(?:>=|>|=)?\s*(\d+)/);
  const hiMatch = lower.match(/(?:hi|health\s*index)\s*(?:<=|<|=)?\s*(\d+)/);
  const adtMatch = lower.match(/adt\s*(?:>=|>|=)?\s*(\d[\d,]*)/);

  const minCs4Pct = cs4Match
    ? Number(cs4Match[1])
    : lower.includes("cs4") || lower.includes("critical")
      ? 20
      : undefined;
  const minCs3Pct = cs3Match
    ? Number(cs3Match[1])
    : lower.includes("cs3")
      ? 35
      : undefined;
  const maxHi = hiMatch
    ? Number(hiMatch[1])
    : lower.includes("masked") || lower.includes("decay") || lower.includes("worst")
      ? 45
      : undefined;
  const minAdt = adtMatch
    ? Number(adtMatch[1].replace(/,/g, ""))
    : lower.includes("freight") || lower.includes("truck")
      ? 5000
      : undefined;

  const offSystemOnly =
    lower.includes("off-system") ||
    lower.includes("off system") ||
    lower.includes("8870") ||
    lower.includes("set-aside");

  const showRehabOverlay =
    scenario === "B" ||
    lower.includes("rehab") ||
    lower.includes("collar") ||
    lower.includes("strengthen") ||
    lower.includes("proposed");

  const showWatershedThermalStress =
    lower.includes("2.9") ||
    lower.includes("thermal") ||
    lower.includes("scour") ||
    lower.includes("watershed") ||
    lower.includes("flood") ||
    lower.includes("river") ||
    lower.includes("creek") ||
    lower.includes("channel") ||
    lower.includes("bearing") ||
    lower.includes("joint");

  // Extract explicit element IDs mentioned in prompt or matching known bridge elements
  const explicitMatches = Array.from(cleanPrompt.matchAll(/#?(\d{2,3})\b/g))
    .map((m) => m[1])
    .filter((id) => elements.some((el) => el.elementId === id));

  let matchedElements = elements.filter((el) => {
    if (explicitMatches.length > 0) {
      return explicitMatches.includes(el.elementId);
    }
    let matches = false;
    if (minCs4Pct !== undefined && el.cs4_pct >= minCs4Pct) matches = true;
    if (minCs3Pct !== undefined && el.cs3_pct >= minCs3Pct) matches = true;
    if (maxHi !== undefined && el.healthIndex <= maxHi) matches = true;
    if (
      showWatershedThermalStress &&
      ["205", "213", "215", "234", "302", "306", "311", "313"].includes(el.elementId)
    ) {
      matches = true;
    }
    return matches;
  });

  if (matchedElements.length === 0) {
    matchedElements = [...elements]
      .sort((a, b) => b.cs4_pct - a.cs4_pct || b.cs3_pct - a.cs3_pct || a.healthIndex - b.healthIndex)
      .slice(0, 2);
  }

  const elementIds = matchedElements.map((el) => el.elementId);

  const styleConditions: string[] = [];
  if (minCs4Pct !== undefined) {
    styleConditions.push(`\${feature['cs4_pct']} >= ${minCs4Pct}`);
  }
  if (minCs3Pct !== undefined) {
    styleConditions.push(`\${feature['cs3_pct']} >= ${minCs3Pct}`);
  }
  if (maxHi !== undefined) {
    styleConditions.push(`\${feature['healthIndex']} <= ${maxHi}`);
  }
  if (showWatershedThermalStress) {
    styleConditions.push(`\${feature['thermalScourSensitive']} === true`);
  }
  const conditionExpr =
    styleConditions.length > 0 ? styleConditions.join(" || ") : "${feature['cs4_pct']} >= 1";
  const highlightHex = showWatershedThermalStress
    ? "#E5A16F"
    : showRehabOverlay
      ? "#6DBFD9"
      : "#AC2646";
  const cesium3dTileStyleExpr = `(${conditionExpr}) ? color('${highlightHex}', 0.96) : color('#392819', 0.35)`;

  const summaryParts = [
    `Matched ${matchedElements.length} element(s) on ${bridge.shortLabel ?? bridge.name}: [${elementIds.join(", ")}]`,
  ];
  if (minCs4Pct !== undefined) summaryParts.push(`CS4 >= ${minCs4Pct}%`);
  if (minCs3Pct !== undefined) summaryParts.push(`CS3 >= ${minCs3Pct}%`);
  if (maxHi !== undefined) summaryParts.push(`HI <= ${maxHi}`);
  if (showWatershedThermalStress) summaryParts.push("+2.9°C scour/thermal stress");
  if (offSystemOnly) summaryParts.push("H.R. 8870 off-system filter");
  if (showRehabOverlay) summaryParts.push("rehab concept overlay");

  return {
    queryText: cleanPrompt,
    minCs4Pct,
    minCs3Pct,
    maxHi,
    elementIds,
    offSystemOnly,
    minAdt,
    showRehabOverlay,
    showWatershedThermalStress,
    cesium3dTileStyleExpr,
    summary: summaryParts.join(" • "),
  };
}

function resolveAnchorDragonId(dragonId: AtlasSelectionId): DragonId {
  return dragonId === "the-ledger" ? "verdantcoil" : dragonId;
}

function buildRegenerativeGates(
  bridge: BridgeCandidate,
  scenario: ScenarioMode
): RegenerativeGateResult[] {
  const isScenarioB = scenario === "B";
  const rehabM = formatUsdCompact(bridge.kpis.financing.estimatedRehabCostUsd);
  const deferM = formatUsdCompact(bridge.kpis.financing.deferredFailureCostYear5Usd);
  const corridor = bridge.kpis.utility.featureIntersected ?? bridge.location.corridor ?? bridge.name;
  const channelText =
    bridge.snbi.channelRating !== null && bridge.snbi.channelRating !== undefined
      ? `Channel ${bridge.snbi.channelRating}, Scour ${bridge.snbi.scourRating ?? "N"}`
      : `Corridor ${corridor}`;

  return [
    {
      gate: "Net Positive",
      passed: isScenarioB,
      evidence: isScenarioB
        ? `Targeted ${rehabM} rehab avoids ${deferM} Year-5 loss & preserves ${corridor} (${channelText}) instead of demolition/closure.`
        : `Scenario A deferral compounds toward ${deferM} Year-5 failure (Rating ${bridge.kpis.need.projectedYear5RatingIfDeferred}).`,
    },
    {
      gate: "2045 Good Ancestor",
      passed: isScenarioB,
      evidence: isScenarioB
        ? `Restores Year-5 Rating ${bridge.kpis.need.projectedYear5RatingIfRehabbed} across ${bridge.kpis.utility.averageDailyTraffic.toLocaleString()} ADT and protects +2.9°C corridor resilience to 2045.`
        : `Leaves 2045 corridor vulnerable to closure/detours (${bridge.kpis.utility.detourLengthMiles}-mi detour).`,
    },
    {
      gate: "Human Sovereignty",
      passed: true,
      evidence:
        "H.R. 8870 priority sign-off and MicroStation MCP writes (AUTO_SAVE = False) remain gated by explicit human approval.",
    },
  ];
}

function buildFourVoices(
  bridge: BridgeCandidate,
  scenario: ScenarioMode
): FourVoiceSynthesis[] {
  const world = getBridgeWorldBuilderLens(bridge, scenario);
  const ccpm = getBridgeCcpm(bridge);
  const flow = getBridgeFlowStagnation(bridge);
  const localStr = formatUsdCompact(bridge.kpis.financing.localMatchRehabUsd);
  const pathway = bridge.policyContext.offSystemBridge
    ? "20% Off-System Set-Aside + STAG"
    : "FY2027–2031 NHS Formula + STAG";

  return [
    {
      voice: "Ecologist",
      stance: `${world.corridorName} (+2.9°C): ${
        bridge.snbi.channelRating !== null && bridge.snbi.channelRating !== undefined
          ? `Channel Rating ${bridge.snbi.channelRating} / Scour '${bridge.snbi.scourRating ?? "N"}'`
          : "Active rail/trail corridor"
      } requires non-destructive rehab over emergency demolition or in-channel failure.`,
    },
    {
      voice: "Master Builder",
      stance: `Target NBE #${flow.maskedDecayElementId} via ${bridge.kpis.constructability.recommendedIntervention} (${bridge.kpis.constructability.rehabDurationMonths}-mo rehab vs ${bridge.kpis.constructability.replacementDurationMonths}-mo replacement).`,
    },
    {
      voice: "2045 Futurist",
      stance: scenario === "B" ? world.dayIn2045 : `${world.worldClash} — switch to Scenario B to unlock 2045 corridor cohesion.`,
    },
    {
      voice: "Systems Skeptic",
      stance: `${pathway} (${localStr} match) must break the ${flow.coupledDsmCell.col} ⇄ ${flow.coupledDsmCell.row} Ring of Fire (${ccpm.scenarioA.bufferConsumedPct}% vs ${ccpm.scenarioB.bufferConsumedPct}% CCPM buffer burn).`,
    },
  ];
}

export function buildLocalOrchestrationFallback({
  bridge,
  dragonId,
  scenario,
  prompt,
}: OrchestrateDragonParams): DragonOrchestrateResponse {
  const anchorId = resolveAnchorDragonId(dragonId);
  const isShepherd = dragonId === "the-ledger";
  const dragonNode =
    dragonTopology.dragons.find((d) => d.id === anchorId) ?? dragonTopology.dragons[1];

  const ccpm = getBridgeCcpm(bridge);
  const scorecard = getBridgeIncentiveScorecard(bridge);
  const world = getBridgeWorldBuilderLens(bridge, scenario);
  const flow = getBridgeFlowStagnation(bridge);
  const querySpec = parseToolsmithPromptLocally(
    prompt || `Inspect #${flow.maskedDecayElementId} and +2.9°C corridor stress`,
    bridge,
    scenario
  );
  const isScenarioB = scenario === "B";
  const fundingLabel = bridge.policyContext.offSystemBridge
    ? "20% Off-System Set-Aside + STAG (80/20)"
    : "FY2027–2031 NHS Bridge Formula + STAG (80/20)";

  const narrative = isShepherd
    ? `Shepherd #10 Watchdog on ${bridge.shortLabel ?? bridge.name}: ${flow.lrmStatus}. ${flow.maskedDecayAlert}`
    : getBridgeBrief(bridge, anchorId, scenario);

  const primaryEls = getPrimaryElements(bridge);
  const livingPlaceSummary = `${world.corridorName} (${
    bridge.snbi.channelRating !== null && bridge.snbi.channelRating !== undefined
      ? `Channel ${bridge.snbi.channelRating}, Scour ${bridge.snbi.scourRating ?? "N"}`
      : bridge.kpis.utility.featureIntersected ?? "Corridor"
  }): ${world.dayIn2026}`;

  const activeCcpm = isScenarioB ? ccpm.scenarioB : ccpm.scenarioA;
  const ccpmSummary = `${activeCcpm.zone} Zone — ${activeCcpm.criticalChainCompletedPct}% chain complete, ${activeCcpm.bufferConsumedPct}% buffer consumed (${activeCcpm.activeConstraint}).`;

  const incentiveSummary = scorecard
    .map((r) => `${r.party}: ${r.alignedMechanism}`)
    .join(" | ");

  return {
    bridgeId: bridge.bridgeId,
    dragonId: anchorId,
    dragonName: isShepherd ? "The Shepherd Dragon (#10)" : dragonNode.name,
    dragonRole: isShepherd ? "Real-Time Flow Guardian & Watchdog" : dragonNode.role,
    scenario,
    mode: "local-offline-fallback",
    narrative,
    narrativeCoherence: `Grounded in FHWA SNBI Rating ${bridge.snbi.BC13_lowestConditionRating}, ${bridge.kpis.utility.averageDailyTraffic.toLocaleString()} ADT, and ${primaryEls.length} verified NBE elements.`,
    narrativeFidelity: `${fundingLabel} (${bridge.policyContext.offSystemBridge ? "Off-System Eligible" : "NHS Arterial"}); contrasts ${formatUsdCompact(bridge.kpis.financing.estimatedRehabCostUsd)} rehab vs ${formatUsdCompact(bridge.kpis.financing.deferredFailureCostYear5Usd)} Year-5 failure.`,
    regenerativeGates: buildRegenerativeGates(bridge, scenario),
    fourVoices: buildFourVoices(bridge, scenario),
    livingPlaceSummary,
    ccpmSummary,
    incentiveSummary,
    toolsmithAction: {
      filterId: querySpec.showWatershedThermalStress
        ? "WATERSHED_THERMAL"
        : isScenarioB
          ? "REHAB_COLLARS"
          : "CS4_CRITICAL",
      cesiumHighlight: querySpec.summary,
      recommendedMcpCommand: `mstn_python :: mstn_ohl_street_rehab.py --bridge-id ${bridge.bridgeId} --elements ${querySpec.elementIds?.join(",") ?? flow.maskedDecayElementId}`,
      querySpec,
    },
    dsmTethers: dragonNode.mappedDsmNodes,
    handoffNext: {
      dragonId: dragonNode.passesTo.dragonId,
      label: `${dragonNode.passesTo.handoffId} ${dragonNode.passesTo.label}`,
    },
    kpis: {
      financingUsd: isScenarioB
        ? bridge.kpis.financing.estimatedRehabCostUsd
        : bridge.kpis.financing.deferredFailureCostYear5Usd,
      localMatchUsd: isScenarioB
        ? bridge.kpis.financing.localMatchRehabUsd
        : bridge.kpis.financing.deferredFailureCostYear5Usd,
      durationMonths: isScenarioB
        ? bridge.kpis.constructability.rehabDurationMonths
        : bridge.kpis.constructability.replacementDurationMonths,
      projectedYear5Rating: isScenarioB
        ? bridge.kpis.need.projectedYear5RatingIfRehabbed
        : bridge.kpis.need.projectedYear5RatingIfDeferred,
    },
    ledgerPersisted: false,
    ledgerEntryId: null,
    timestamp: new Date().toISOString(),
  };
}

export async function orchestrateDragonBrief(
  params: OrchestrateDragonParams
): Promise<DragonOrchestrateResponse> {
  const fallback = buildLocalOrchestrationFallback(params);

  if (!shouldProbeCloudApi()) {
    return fallback;
  }

  const requestDragonId =
    params.rosterLens ??
    (params.dragonId === "the-ledger" ? "shepherd" : params.dragonId);

  try {
    const res = await fetch("/api/dragon/orchestrate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        bridgeId: params.bridge.bridgeId,
        dragonId: requestDragonId,
        scenario: params.scenario,
        prompt:
          params.prompt?.trim() ||
          `Evaluate ${params.bridge.name} under Scenario ${params.scenario} with 3 Regenerative Gates and 4-Voice synthesis.`,
      }),
    });

    if (!res.ok || !isJsonResponse(res)) {
      return fallback;
    }

    const data = (await res.json()) as Partial<DragonOrchestrateResponse>;
    if (!data || typeof data.narrative !== "string") {
      return fallback;
    }

    return {
      ...fallback,
      ...data,
      regenerativeGates:
        Array.isArray(data.regenerativeGates) && data.regenerativeGates.length > 0
          ? data.regenerativeGates
          : fallback.regenerativeGates,
      fourVoices:
        Array.isArray(data.fourVoices) && data.fourVoices.length > 0
          ? data.fourVoices
          : fallback.fourVoices,
      livingPlaceSummary: data.livingPlaceSummary || fallback.livingPlaceSummary,
      ccpmSummary: data.ccpmSummary || fallback.ccpmSummary,
      incentiveSummary: data.incentiveSummary || fallback.incentiveSummary,
      toolsmithAction: {
        ...fallback.toolsmithAction,
        ...(data.toolsmithAction ?? {}),
        querySpec: data.toolsmithAction?.querySpec ?? fallback.toolsmithAction.querySpec,
      },
    };
  } catch {
    return fallback;
  }
}

export async function checkItwinHealth(): Promise<ItwinHealthResponse> {
  if (!shouldProbeCloudApi()) {
    return {
      ok: true,
      configured: false,
      fallbackMode: true,
      message: "Local offline preview — procedural CesiumJS & SNBI fallback active.",
    };
  }

  try {
    const res = await fetch("/api/itwin/health", {
      method: "GET",
      headers: { Accept: "application/json" },
    });

    if (!res.ok || !isJsonResponse(res)) {
      return {
        ok: false,
        configured: false,
        fallbackMode: true,
        message: "iTwin proxy unavailable; procedural CesiumJS fallback active.",
      };
    }

    const data = (await res.json()) as {
      configured?: boolean;
      fallbackMode?: boolean;
      message?: string;
    };

    return {
      ok: true,
      configured: Boolean(data.configured),
      fallbackMode: Boolean(data.fallbackMode ?? !data.configured),
      message:
        data.message ??
        (data.configured
          ? "Bentley iTwin Cloud Proxy connected."
          : "iTwin credentials unconfigured on Cloud Function; procedural CesiumJS fallback active."),
    };
  } catch {
    return {
      ok: false,
      configured: false,
      fallbackMode: true,
      message: "iTwin proxy unreachable; procedural CesiumJS fallback active.",
    };
  }
}

export async function fetchItwinTileset(
  iModelId?: string,
  changesetId?: string
): Promise<ItwinTilesetResponse> {
  if (!shouldProbeCloudApi() || !iModelId || iModelId.trim().toUpperCase() === "TBD") {
    return {
      ok: false,
      fallbackMode: true,
    };
  }

  try {
    const params = new URLSearchParams({ iModelId: iModelId.trim() });
    if (changesetId) {
      params.set("changesetId", changesetId.trim());
    }
    const res = await fetch(`/api/itwin/mesh-export/tileset?${params.toString()}`, {
      method: "GET",
      headers: { Accept: "application/json" },
    });

    if (!res.ok || !isJsonResponse(res)) {
      return {
        ok: false,
        fallbackMode: true,
      };
    }

    const data = (await res.json()) as {
      status?: string;
      tilesetUrl?: string;
      renewedAt?: string;
    };

    if (data.status === "Complete" && typeof data.tilesetUrl === "string") {
      return {
        ok: true,
        tilesetUrl: data.tilesetUrl,
        expiresAt: data.renewedAt,
        fallbackMode: false,
      };
    }

    return {
      ok: false,
      fallbackMode: true,
    };
  } catch {
    return {
      ok: false,
      fallbackMode: true,
    };
  }
}
