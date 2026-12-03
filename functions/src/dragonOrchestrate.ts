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

interface OrchestrateInput {
  bridgeId: string;
  dragonId: DragonId;
  scenario: ScenarioMode;
  prompt: string;
}

interface OrchestratePayload {
  bridgeId: string;
  dragonId: DragonId;
  dragonName: string;
  dragonRole: string;
  scenario: ScenarioMode;
  mode: "gemini" | "deterministic-snbi-fallback";
  narrative: string;
  narrativeCoherence: string;
  narrativeFidelity: string;
  toolsmithAction: {
    filterId: string;
    cesiumHighlight: string;
    recommendedMcpCommand: string;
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

function normalizeDragonId(raw: unknown): DragonId {
  const val = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (val === "emberwatch" || val.includes("bioregional") || val.includes("metta")) {
    return "emberwatch";
  }
  if (val === "aetherwing" || val.includes("narrative") || val.includes("story") || val.includes("ignis-terra")) {
    return "aetherwing";
  }
  if (val === "ironmaw" || val.includes("toolsmith") || val.includes("worldbuilder") || val.includes("ignis-flow") || val.includes("ccpm")) {
    return "ironmaw";
  }
  if (val === "verdantcoil" || val.includes("dsm") || val.includes("zen") || val.includes("shepherd") || val.includes("cognitive")) {
    return "verdantcoil";
  }
  return "aetherwing";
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

  const dragonId = normalizeDragonId(body.dragonId ?? req.query.dragonId);
  const rawScenario =
    (typeof body.scenario === "string" && body.scenario) ||
    (typeof req.query.scenario === "string" && req.query.scenario) ||
    "B";
  const scenario: ScenarioMode = rawScenario.toUpperCase() === "A" ? "A" : "B";

  const prompt =
    (typeof body.prompt === "string" && body.prompt.trim()) ||
    (typeof req.query.prompt === "string" && req.query.prompt.trim()) ||
    `Synthesize ${scenario === "A" ? "Year-5 deferral risk" : "H.R. 8870 20% off-system rehab"} decision brief.`;

  return { bridgeId, dragonId, scenario, prompt: prompt.slice(0, 800) };
}

function buildDeterministicResponse(
  input: OrchestrateInput,
  bridge: BridgeRecord
): Omit<OrchestratePayload, "ledgerPersisted" | "ledgerEntryId" | "timestamp"> {
  const meta = DRAGON_META[input.dragonId];
  const isRehab = input.scenario === "B";
  const costM = ((isRehab ? bridge.rehabCostUsd : bridge.deferredFailureCostUsd) / 1_000_000).toFixed(2);
  const localMatchK = Math.round(bridge.localMatchUsd / 1_000);
  const topDefect = bridge.topDefects[0] ?? "CS3/CS4 structural deterioration";

  let narrative = "";
  let toolsmithFilter = meta.defaultToolsmithFilter;
  let cesiumHighlight = "Highlight CS4 Critical Elements (#AC2646 Relay Red)";
  let mcpCommand = "mstn_python :: mstn_ohl_street_rehab.py --inspect";

  if (input.dragonId === "emberwatch") {
    narrative = isRehab
      ? `${bridge.name} (${bridge.county}, ${bridge.adt.toLocaleString()} ADT) transitions from load-posted '${bridge.loadPostingStatus}' toward full corridor recovery via H.R. 8870 off-system set-aside funding.`
      : `${bridge.name} (${bridge.county}, built ${bridge.yearBuilt}) faces compounding community isolation across a ${bridge.detourMiles}-mi detour as ${topDefect} worsens under deferral.`;
    toolsmithFilter = "CS4_CRITICAL";
    cesiumHighlight = "Isolate CS4 >= 20% NBE Elements & Community Detour Buffer";
    mcpCommand = "copilot mcpstart :: inspect_snbi_nbe_elements";
  } else if (input.dragonId === "aetherwing") {
    narrative = isRehab
      ? `Narrative Brief: Investing $${costM}M ($${localMatchK}K local match at 20% H.R. 8870 share) lifts ${bridge.name} from Rating ${bridge.lowestRating} to Rating ${bridge.year5RatingRehab} in ${bridge.rehabMonths} months—avoiding $${(bridge.deferredFailureCostUsd / 1_000_000).toFixed(2)}M Year-5 emergency replacement.`
      : `Narrative Warning: Deferring action on ${bridge.name} locks in a ${(bridge.deferredFailureCostUsd / bridge.rehabCostUsd).toFixed(2)}x cost penalty ($${costM}M Year-5 replacement over ${bridge.replacementMonths} months) as rating falls to ${bridge.year5RatingDeferred}.`;
    toolsmithFilter = "HR8870_ELIGIBLE";
    cesiumHighlight = "Highlight H.R. 8870 Off-System Priority & Cost-Ratio Overlay";
    mcpCommand = "copilot mcpstart :: verify_hr8870_offsystem_eligibility";
  } else if (input.dragonId === "ironmaw") {
    narrative = isRehab
      ? `Toolsmith Delivery: Staging ${bridge.design} sistered gusset plates, flange strengthening, and bearing replacement completes in ${bridge.rehabMonths} months with MicroStation CS3/CS4 level isolation.`
      : `Toolsmith Alert: Critical deterioration in ${topDefect} creates immediate constructability bottlenecks if left unshored during ${bridge.replacementMonths}-month emergency replacement.`;
    toolsmithFilter = isRehab ? "REHAB_COLLARS" : "CS4_CRITICAL";
    cesiumHighlight = isRehab
      ? "Render Scenario B Rehab Reinforcement Collars (#146147 Relay Green)"
      : "Render Scenario A CS4 Decay Hotspots (#AC2646 Relay Red)";
    mcpCommand = isRehab
      ? "mstn_python :: mstn_ohl_street_rehab.py --apply-rehab-concept"
      : "mstn_python :: mstn_ohl_street_rehab.py --color-cs3-cs4";
  } else {
    narrative = isRehab
      ? `DSM Alignment Lesson: Coupling Funding <-> Permits <-> Design early compresses delivery to ${bridge.rehabMonths} months, restores Rating ${bridge.year5RatingRehab}, and logs verified provenance for all 44 PA Poor bridges.`
      : `DSM Post-Mortem: Siloed linear handoffs trapped ${bridge.name} in a Ring of Fire loop between Funding and Permits, escalating capital exposure to $${costM}M.`;
    toolsmithFilter = "DSM_RING_OF_FIRE";
    cesiumHighlight = "Overlay DSM Ring-of-Fire Dependency Tethers & Ledger Provenance";
    mcpCommand = "copilot mcpstart :: export_provenance_snapshot";
  }

  return {
    bridgeId: bridge.bridgeId,
    dragonId: input.dragonId,
    dragonName: meta.name,
    dragonRole: meta.role,
    scenario: input.scenario,
    mode: "deterministic-snbi-fallback",
    narrative,
    narrativeCoherence: `Grounded in FHWA SNBI Rating ${bridge.lowestRating}, ${bridge.adt.toLocaleString()} ADT, and ${bridge.topDefects.length} verified NBE defect classes.`,
    narrativeFidelity: `H.R. 8870 20% off-system match verified (${bridge.offSystemBridge ? "Eligible Off-System" : "Corridor Candidate"}); contrasts $${(bridge.rehabCostUsd / 1_000_000).toFixed(2)}M rehab vs. $${(bridge.deferredFailureCostUsd / 1_000_000).toFixed(2)}M Year-5 failure.`,
    toolsmithAction: {
      filterId: toolsmithFilter,
      cesiumHighlight,
      recommendedMcpCommand: mcpCommand,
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
      "Use ONLY the verified SNBI and H.R. 8870 numbers provided. Keep narrative under 60 words.",
    ].join(" ");

    const userContext = JSON.stringify({
      dragon: fallback.dragonName,
      role: fallback.dragonRole,
      scenario: input.scenario,
      prompt: input.prompt,
      bridge: {
        bridgeId: bridge.bridgeId,
        name: bridge.name,
        county: bridge.county,
        yearBuilt: bridge.yearBuilt,
        adt: bridge.adt,
        lowestRating: bridge.lowestRating,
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
        action: `${base.handoffNext.label} :: Scenario ${input.scenario} (${base.toolsmithAction.filterId})`,
        timestamp: FieldValue.serverTimestamp(),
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
