import type {
  AtlasSelectionId,
  BridgeDragonManifestation,
  DragonElementKind,
  DragonTrainerProfile,
  MasterDragonRosterCard,
  TeamMemberProfile,
} from "../types";

export const DEFAULT_BRIDGE_ID = "000000000026334";

export const SEAT_META: Record<
  AtlasSelectionId,
  { seatLabel: string; elementKind: DragonElementKind }
> = {
  emberwatch: { seatLabel: "Seat 01 • Emberwatch", elementKind: "fire" },
  aetherwing: { seatLabel: "Seat 02 • Aetherwing", elementKind: "aether" },
  ironmaw: { seatLabel: "Seat 03 • Ironmaw", elementKind: "forge" },
  verdantcoil: { seatLabel: "Seat 04 • Verdantcoil", elementKind: "verdant" },
  "the-ledger": { seatLabel: "Hub • The Ledger", elementKind: "shepherd" },
};

function makeShepherdManifestation(
  bridgeId: string,
  voiceScenarioA: string,
  voiceScenarioB: string
): BridgeDragonManifestation {
  return {
    bridgeId,
    seatId: "the-ledger",
    seatLabel: SEAT_META["the-ledger"].seatLabel,
    rosterNumber: 10,
    manifestedName: "The Shepherd Dragon",
    manifestedTitle: "Real-Time Flow Guardian, Integration Architect & Stuck-Decision Watchdog",
    trainerLineage: "Jingchao Feng",
    diagnosticQuestion:
      "Where is information stalling, looping, or going dark right now across our data systems, project decisions, or dragon handoffs—and what API/MCP connection or intervention will restore real-time flow?",
    voiceScenarioA,
    voiceScenarioB,
    elementKind: "shepherd",
  };
}

export const BRIDGE_DRAGON_MANIFESTATIONS: Record<
  string,
  Record<AtlasSelectionId, BridgeDragonManifestation>
> = {
  "000000000026334": {
    emberwatch: {
      bridgeId: "000000000026334",
      seatId: "emberwatch",
      seatLabel: SEAT_META.emberwatch.seatLabel,
      rosterNumber: 3,
      manifestedName: "Regenerative Future",
      manifestedTitle: "Bioregional (+2.9°C) Shenango Watershed Steward",
      trainerLineage: "Dr. Chris Luebkeman ([y]our 2040)",
      diagnosticQuestion: "What does this living place require to thrive at +2.9°C?",
      voiceScenarioA:
        "17-year vehicle closure since 2009 escalated into the 2025 Shenango River boating ban; ~2027 demolition ($500K–$1M) permanently severs Greenville's +2.9°C riverfront corridor.",
      voiceScenarioB:
        "Targeted $4.20M truss rehabilitation restores 3,024 ADT and reopens the Shenango River to safe, flood-resilient paddling and civic connectivity toward 2045.",
      elementKind: "fire",
    },
    aetherwing: {
      bridgeId: "000000000026334",
      seatId: "aetherwing",
      seatLabel: SEAT_META.aetherwing.seatLabel,
      rosterNumber: 6,
      manifestedName: "Storytelling / Narrative Paradigm",
      manifestedTitle: "Logos → Mythos Civic Sense-Maker",
      trainerLineage: "Charlie Dunn / Walter Fisher (Narrative Paradigm, 1984)",
      diagnosticQuestion:
        "Does this decision or plan pass the tests of narrative coherence and narrative fidelity—and what human story makes the right action feel true, meaningful, and urgent to the people on the ground?",
      voiceScenarioA:
        "Raw 'Superstructure 1' spreadsheets read like a dead end, letting a 1909 National Register-eligible truss drift from 17-year neglect to permanent demolition.",
      voiceScenarioB:
        "Reframes 17-year abandonment into an H.R. 8870 20% off-system + STAG restoration story ($840K local match vs. $15.4M Year-5 loss) that unites Greenville and PennDOT D1.",
      elementKind: "aether",
    },
    ironmaw: {
      bridgeId: "000000000026334",
      seatId: "ironmaw",
      seatLabel: SEAT_META.ironmaw.seatLabel,
      rosterNumber: 13,
      manifestedName: "The Real-Time Toolsmith",
      manifestedTitle: "Live CS4 Truss/Floor-Beam Isolation & MicroStation MCP Builder",
      trainerLineage: "Charlie Dunn (Adaptive Software)",
      diagnosticQuestion:
        "What custom view, filter, or tool does the person doing the work need right now to see clearly and decide—and how do we build it before the moment passes?",
      voiceScenarioA:
        "Static legacy reports bury Floor Beam #152 (21% CS4, HI=25.76) and Steel Truss #120 (40% CS4) behind 100% CS1 coating #515 averages.",
      voiceScenarioB:
        "Generates live Cesium 3D Tiles filters and safe MicroStation 2026.2+ MCP scripts (AUTO_SAVE = False) isolating #152/#120/#313 for an 8-month rehab.",
      elementKind: "forge",
    },
    verdantcoil: {
      bridgeId: "000000000026334",
      seatId: "verdantcoil",
      seatLabel: SEAT_META.verdantcoil.seatLabel,
      rosterNumber: 11,
      manifestedName: "The Zen Dragon",
      manifestedTitle: "Calm Flow-State Pacer & Community Milestone Steward",
      trainerLineage: "Eloise Yalovitser",
      diagnosticQuestion:
        "Is this interaction sized and paced to support human flow state—and how can we humanize the experience with right-sized chunks, positive reinforcement, and purposeful gamification?",
      voiceScenarioA:
        "Overwhelming multi-agency permitting and demolition timelines create decision fatigue across county commissioners and local stewards.",
      voiceScenarioB:
        "Paces Ohl St into 4 calm human-sovereign steps, unlocking the Shenango River Restoration Milestone with CCPM buffer burn held at 34%.",
      elementKind: "verdant",
    },
    "the-ledger": makeShepherdManifestation(
      "000000000026334",
      "Watchdog detects a 17-year zombie decision on Ohl St (closed 2009-06-01, Shenango River closed 2025) stalled between county match limits and off-system scoring.",
      "Streams live SNBI/NBE telemetry, H.R. 8870 80/20 match evidence, and DgnFile.DoSaveTo-backed MicroStation MCP jobs into Firestore The Ledger."
    ),
  },
  "000000000002394": {
    emberwatch: {
      bridgeId: "000000000002394",
      seatId: "emberwatch",
      seatLabel: SEAT_META.emberwatch.seatLabel,
      rosterNumber: 4,
      manifestedName: "The Metta Dragon",
      manifestedTitle: "Relational Flow & Psychological Safety Steward",
      trainerLineage: "Elisa López Hernández (Metta Lean)",
      diagnosticQuestion:
        "Do we actually have the trust and psychological safety necessary here for people to share incomplete information openly and ask for help without fear of blame?",
      voiceScenarioA:
        "Silenced uncertainty and armored inter-agency finger-pointing preceded the 2023 emergency vehicle closure and fall 2024 pedestrian closure across 21,211 ADT.",
      voiceScenarioB:
        "Creates blame-free Help Requests between Pittsburgh DPW, PennDOT D11, CSX, and Schenley Park advocates so incomplete arch-decay warnings surface early.",
      elementKind: "fire",
    },
    aetherwing: {
      bridgeId: "000000000002394",
      seatId: "aetherwing",
      seatLabel: SEAT_META.aetherwing.seatLabel,
      rosterNumber: 8,
      manifestedName: "The Incentive Alignment Dragon",
      manifestedTitle: "Municipal, SPC & PennDOT TIP Shared-Scorecard Guardian",
      trainerLineage: "Clark Ellis",
      diagnosticQuestion:
        "Do our agreements and incentives reward every organization for protecting the whole project scorecard—or are they forcing trade partners to choose narrow company self-interest at the expense of the project?",
      voiceScenarioA:
        "A $5.30M municipal 20% match strain and siloed TIP scoring left the 1938 Charles Anderson Wichert arch starved until emergency closure.",
      voiceScenarioB:
        "Aligns City of Pittsburgh, SPC MPO, PennDOT D11, and CSX around an H.R. 8870 NHS Formula + STAG shared Oakland reopening scorecard ($26.50M rehab vs. $68.00M replacement).",
      elementKind: "aether",
    },
    ironmaw: {
      bridgeId: "000000000002394",
      seatId: "ironmaw",
      seatLabel: SEAT_META.ironmaw.seatLabel,
      rosterNumber: 9,
      manifestedName: "Critical Chain (CCPM) Dragon",
      manifestedTitle: "24-Mo vs. 48-Mo Arterial Fever Chart Buffer Guardian",
      trainerLineage: "Clark Ellis (CCPM & Theory of Constraints)",
      diagnosticQuestion:
        "How fast are we consuming our project and feeding buffers relative to real critical-chain progress—and which shared resource or physical constraint is starving the chain right now?",
      voiceScenarioA:
        "Buffer burn spikes to 82% (Red Zone) as reactive 2028 completion slips collide with unsequenced CSX flagging and Joint #302 / Arch #141 decay.",
      voiceScenarioB:
        "Subordinates feeding chains to protect the 24-month rehab critical chain (38% Green Zone burn) vs. a disruptive 48-month replacement.",
      elementKind: "forge",
    },
    verdantcoil: {
      bridgeId: "000000000002394",
      seatId: "verdantcoil",
      seatLabel: SEAT_META.verdantcoil.seatLabel,
      rosterNumber: 12,
      manifestedName: "DSM Dragon",
      manifestedTitle: "Multi-Agency Rail, Trail & Arterial Coupling Untangler",
      trainerLineage: "Design Structure Matrix (DSM) & DMM Methodology",
      diagnosticQuestion:
        "Where does our organizational, meeting, and contract structure contradict the actual dependency architecture of the work—and what coordination structure must replace it?",
      voiceScenarioA:
        "Siloed municipal, railroad, park-trail, and arterial org charts trap Permits ⇄ Design inside a multi-year Ring of Fire loop.",
      voiceScenarioB:
        "Replaces fragmented handoffs with one integrated Pittsburgh DPW + PennDOT D11 + CSX Corridor Pod aligned to the Junction Hollow multimodal dependency graph.",
      elementKind: "verdant",
    },
    "the-ledger": makeShepherdManifestation(
      "000000000002394",
      "Watchdog flags stalled CSX rail flagging and Permits ⇄ Design coupling after 2023 vehicle & 2024 pedestrian emergency closures.",
      "Synchronizes CCPM Fever Chart telemetry, CSX track-window status, and Joint #302 / Arch #141 MicroStation MCP staging in real time."
    ),
  },
  "000000000022452": {
    emberwatch: {
      bridgeId: "000000000022452",
      seatId: "emberwatch",
      seatLabel: SEAT_META.emberwatch.seatLabel,
      rosterNumber: 15,
      manifestedName: "Proactive Spec & Signal Scout",
      manifestedTitle: "Hidden Underside Decay & Early-Design Dot Detector",
      trainerLineage: "Charlie Dunn (Proactive Specification & Early-Design Routing)",
      diagnosticQuestion:
        "Which early design specification or hidden underside deterioration signal is masked right now before downstream installation or rail closure locks in rework?",
      voiceScenarioA:
        "94% CS1 concrete deck (#12, HI=98.02) hides 37% CS4 / 62% CS3 Steel Girder #107 (HI=20.57) above active NCIR / ISS rail under a 13-year PP-T posting.",
      voiceScenarioB:
        "Routes the #107 underside girder and #152 floor-beam specification dots upstream directly to flange-strengthening designers before rail outages escalate.",
      elementKind: "fire",
    },
    aetherwing: {
      bridgeId: "000000000022452",
      seatId: "aetherwing",
      seatLabel: SEAT_META.aetherwing.seatLabel,
      rosterNumber: 7,
      manifestedName: "The Enlightenment Dragon",
      manifestedTitle: "Essential Complexity & Surface-Rating Truth Guardian",
      trainerLineage: "Brey Tucker / Fred Brooks (No Silver Bullet)",
      diagnosticQuestion:
        "Are we solving the essential complexity of integrated information flow and decision sequencing—or are we trapped in accidental complexity, legacy constraints, and the illusion of a technological silver bullet?",
      voiceScenarioA:
        "Accidental deck-weighted scoring funded $7.28M on state-owned Route 2006 while leaving municipal W. Washington St stuck on 4-mile detours since 2013.",
      voiceScenarioB:
        "Strips away surface-rating complacency to center the essential decision: $2.10M targeted girder rehab ($420K local match via H.R. 8870 20% off-system + STAG).",
      elementKind: "aether",
    },
    ironmaw: {
      bridgeId: "000000000022452",
      seatId: "ironmaw",
      seatLabel: SEAT_META.ironmaw.seatLabel,
      rosterNumber: 1,
      manifestedName: "Ignis-Flow",
      manifestedTitle: "4-Agent Construction Flow & Rail-Window Constructability Swarm",
      trainerLineage: "4-Agent Construction Flow Swarm",
      diagnosticQuestion:
        "Where is critical information pooling, looping, or drifting past its last responsible moment—and what must flow first to prevent rework?",
      voiceScenarioA:
        "13 years of PP-T load posting drifted past the last responsible moment while Materials ⇄ Design coordination over NCIR / ISS track remained frozen.",
      voiceScenarioB:
        "Cartographer maps backward from scheduled 6-month NCIR / ISS rail under-deck windows into Girder #107 flange detailing with zero rework.",
      elementKind: "forge",
    },
    verdantcoil: {
      bridgeId: "000000000022452",
      seatId: "verdantcoil",
      seatLabel: SEAT_META.verdantcoil.seatLabel,
      rosterNumber: 14,
      manifestedName: "Cognitive Bandwidth Dragon",
      manifestedTitle: "Smart Thinking & Summary-Average Bias Guardian",
      trainerLineage: "Art Markman (Smart Thinking / Bring Your Brain to Work)",
      diagnosticQuestion:
        "Does this dashboard or recommendation protect human cognitive bandwidth and keep decision judgment in human hands?",
      voiceScenarioA:
        "Deceptive 'Deck 7 / Rating 4' summary averages overload reviewers and obscure element-level HI=20.57 failure risk.",
      voiceScenarioB:
        "Protects human working memory by surfacing only the 3 decisive underside girder signals, leaving final engineering judgment with human stewards.",
      elementKind: "verdant",
    },
    "the-ledger": makeShepherdManifestation(
      "000000000022452",
      "Watchdog alerts on 13-year PP-T load posting parity gap between municipal W. Washington St and state-funded E. Washington St.",
      "Routes Girder #107 element telemetry, NCIR / ISS rail clearance windows, and $420K H.R. 8870 match validation across The Ledger."
    ),
  },
  "000000000009967": {
    emberwatch: {
      bridgeId: "000000000009967",
      seatId: "emberwatch",
      seatLabel: SEAT_META.emberwatch.seatLabel,
      rosterNumber: 2,
      manifestedName: "Ignis-Terra",
      manifestedTitle: "Brandywine Creek Metabolism & 2045 Good Ancestor Gate",
      trainerLineage: "Living Systems / 4-Voice Internal Debate",
      diagnosticQuestion:
        "Does this priority pass Net Positive impact, the 2045 Good Ancestor Test, and Human-in-the-Loop Sovereignty?",
      voiceScenarioA:
        "MI-T scour exposure over West Br. Brandywine Creek and 6-month PO special inspections risk sending 2,744 trucks/day through Coatesville neighborhoods.",
      voiceScenarioB:
        "Passes all 3 Regenerative Gates: protects Brandywine Creek floodplains, preserves 99% CS1 embodied concrete girders to 2045, and keeps human sign-off sovereign.",
      elementKind: "fire",
    },
    aetherwing: {
      bridgeId: "000000000009967",
      seatId: "aetherwing",
      seatLabel: SEAT_META.aetherwing.seatLabel,
      rosterNumber: 7,
      manifestedName: "The Enlightenment Dragon",
      manifestedTitle: "Optical-Calm vs. Substructure Failure Separator",
      trainerLineage: "Brey Tucker / Fred Brooks (No Silver Bullet)",
      diagnosticQuestion:
        "Are we solving the essential complexity of integrated information flow and decision sequencing—or are we trapped in accidental complexity, legacy constraints, and the illusion of a technological silver bullet?",
      voiceScenarioA:
        "99% CS1 concrete deck and prestressed girders (#109) create optical calm that hides 44% CS4 RC Columns (#205, HI=18.33) and 15% CS4 Pier Caps (#234).",
      voiceScenarioB:
        "Isolates the essential $6.40M substructure jacketing sequence (saving $13.10M vs. $19.50M replacement) before PO posting escalates to closure.",
      elementKind: "aether",
    },
    ironmaw: {
      bridgeId: "000000000009967",
      seatId: "ironmaw",
      seatLabel: SEAT_META.ironmaw.seatLabel,
      rosterNumber: 5,
      manifestedName: "The WorldBuilder Dragon",
      manifestedTitle: "2045 High-Freight Corridor 3D Shared-Reality Architect",
      trainerLineage: "Rómulo Bertoya / Alex McDowell (USC World Building Media Lab)",
      diagnosticQuestion:
        "Are all disciplines inhabiting the same coherent, living future world—or are they optimizing disconnected fragments of a story that will collide in the field?",
      voiceScenarioA:
        "Freight haulers (2,744 trucks/day), creek ecologists, and pier-repair crews inhabit incompatible timelines that collide in a 7-mile Coatesville detour.",
      voiceScenarioB:
        "Prototypes one coherent 2045 Route 30 By-Pass reality in CesiumJS + MicroStation DGN: jacketed #205/#234 piers carrying 30,490 ADT above a healthy creek.",
      elementKind: "forge",
    },
    verdantcoil: {
      bridgeId: "000000000009967",
      seatId: "verdantcoil",
      seatLabel: SEAT_META.verdantcoil.seatLabel,
      rosterNumber: 8,
      manifestedName: "The Incentive Alignment Dragon",
      manifestedTitle: "State Freight Uptime & Pier Rehab Accelerator",
      trainerLineage: "Clark Ellis",
      diagnosticQuestion:
        "Do our agreements and incentives reward every organization for protecting the whole project scorecard—or are they forcing trade partners to choose narrow company self-interest at the expense of the project?",
      voiceScenarioA:
        "6-month special inspection cycles burn PennDOT D6 and DVRPC budgets reactively while in-creek scour uncertainty stalls contractor commitment.",
      voiceScenarioB:
        "Aligns PennDOT D6, DVRPC freight haulers, and substructure trades on a shared 30,490 ADT uptime scorecard and 10-month cofferdam package ($1.28M match).",
      elementKind: "verdant",
    },
    "the-ledger": makeShepherdManifestation(
      "000000000009967",
      "Watchdog monitors 6-month PO special inspection cadence and Schedule ⇄ Labor creek-window risk across 30,490 ADT / 2,744 trucks/day.",
      "Logs Column #205 / Pier Cap #234 MicroStation collar jobs, DEP cofferdam milestones, and H.R. 8870 NHS + STAG scorecard alignment."
    ),
  },
};

export function getBridgeManifestationMap(
  bridgeId: string
): Record<AtlasSelectionId, BridgeDragonManifestation> {
  return BRIDGE_DRAGON_MANIFESTATIONS[bridgeId] ?? BRIDGE_DRAGON_MANIFESTATIONS[DEFAULT_BRIDGE_ID];
}

export function getBridgeManifestation(
  bridgeId: string,
  seatId: AtlasSelectionId
): BridgeDragonManifestation {
  const map = getBridgeManifestationMap(bridgeId);
  return map[seatId] ?? map.emberwatch;
}

export const MASTER_DRAGON_ROSTER_15: MasterDragonRosterCard[] = [
  {
    rosterNumber: 1,
    name: "Ignis-Flow",
    title: "The Pulse / Construction Information Flow Navigator",
    status: "Forged",
    mentorOrCreator: "4-Agent Construction Flow Swarm (Cartographer, Stagnation Sensor, Master Builder, Regenerative Steward)",
    seatAnchorId: "ironmaw",
    seatAnchorLabel: SEAT_META.ironmaw.seatLabel,
    diagnosticQuestion:
      "Where is critical information pooling, looping, or drifting past its last responsible moment—and what must flow first to prevent rework?",
    failureModeHunted:
      "Latent rework ('frozen, unexamined decisions'), zombie decisions, and late specification discovery.",
    mappedDsmNodes: ["design", "materials", "labor"],
    prdRefs: ["PRD-001", "PRD-002", "PRD-003", "PRD-021"],
    manifestedBridgeIds: ["000000000022452"],
  },
  {
    rosterNumber: 2,
    name: "Ignis-Terra",
    title: "The Compass / Regenerative Information Flow Architect",
    status: "Forged",
    mentorOrCreator: "Living Systems / 4-Voice Internal Debate (Ecologist, Master Builder, 2040 Futurist, Systems Skeptic)",
    seatAnchorId: "emberwatch",
    seatAnchorLabel: SEAT_META.emberwatch.seatLabel,
    diagnosticQuestion:
      "Does this priority pass Net Positive impact, the 2045 Good Ancestor Test, and Human-in-the-Loop Sovereignty?",
    failureModeHunted:
      "Accelerating extractive models and 'black-box' AI stripping away human agency.",
    mappedDsmNodes: ["schedule_weather", "permits"],
    prdRefs: ["PRD-001", "PRD-002", "PRD-012", "PRD-021"],
    manifestedBridgeIds: ["000000000009967"],
  },
  {
    rosterNumber: 3,
    name: "Regenerative Future",
    title: "Bioregional (+2.9°C) Dragon (Flight #1)",
    status: "Anchored",
    mentorOrCreator: "Dr. Chris Luebkeman ([y]our 2040)",
    seatAnchorId: "emberwatch",
    seatAnchorLabel: SEAT_META.emberwatch.seatLabel,
    diagnosticQuestion: "What does this living place require to thrive at +2.9°C?",
    failureModeHunted: "Ecological blindness and relying on obsolete historical baselines.",
    mappedDsmNodes: ["schedule_weather"],
    prdRefs: ["PRD-001", "PRD-012", "PRD-021"],
    manifestedBridgeIds: ["000000000026334"],
  },
  {
    rosterNumber: 4,
    name: "The Metta Dragon",
    title: "Relational Flow & Psychological Safety Steward (Flight #2)",
    status: "Forged",
    mentorOrCreator: "Elisa López Hernández (Metta Lean)",
    seatAnchorId: "emberwatch",
    seatAnchorLabel: SEAT_META.emberwatch.seatLabel,
    diagnosticQuestion:
      "Do we actually have the trust and psychological safety necessary here for people to share incomplete information openly and ask for help without fear of blame?",
    failureModeHunted:
      "Silent silos, armored/CYA language, unasked help requests, and blame-induced stagnation.",
    mappedDsmNodes: ["schedule_weather", "labor"],
    prdRefs: ["PRD-001", "PRD-006", "PRD-021"],
    manifestedBridgeIds: ["000000000002394"],
  },
  {
    rosterNumber: 5,
    name: "The WorldBuilder Dragon",
    title: "Speculative Prototyping & Shared-Reality Architect (Flight #3)",
    status: "Forged",
    mentorOrCreator: "Rómulo Bertoya / Alex McDowell (USC World Building Media Lab)",
    seatAnchorId: "ironmaw",
    seatAnchorLabel: SEAT_META.ironmaw.seatLabel,
    diagnosticQuestion:
      "Are all disciplines inhabiting the same coherent, living future world—or are they optimizing disconnected fragments of a story that will collide in the field?",
    failureModeHunted:
      "Fragmented linear artifacts, conflicting mental models, and unprototyped operational failure.",
    mappedDsmNodes: ["design", "materials", "labor"],
    prdRefs: ["PRD-009", "PRD-018", "PRD-021"],
    manifestedBridgeIds: ["000000000009967"],
  },
  {
    rosterNumber: 6,
    name: "Storytelling / Narrative Paradigm",
    title: "The Voice / Homo Narrans Sense-Maker (Flight #4)",
    status: "Forged",
    mentorOrCreator: "Charlie Dunn / Walter Fisher (Narrative Paradigm, 1984)",
    seatAnchorId: "aetherwing",
    seatAnchorLabel: SEAT_META.aetherwing.seatLabel,
    diagnosticQuestion:
      "Does this decision or plan pass the tests of narrative coherence and narrative fidelity—and what human story makes the right action feel true, meaningful, and urgent to the people on the ground?",
    failureModeHunted: "Data-heavy mandates that fail to persuade or move real human actors.",
    mappedDsmNodes: ["funding", "permits"],
    prdRefs: ["PRD-004", "PRD-011", "PRD-021"],
    manifestedBridgeIds: ["000000000026334"],
  },
  {
    rosterNumber: 7,
    name: "The Enlightenment Dragon",
    title: "Essential Complexity & Mission Clarity Guardian (Flight #5)",
    status: "Forged",
    mentorOrCreator: "Aubrey \"Brey\" Tucker / Fred Brooks (\"No Silver Bullet\")",
    seatAnchorId: "aetherwing",
    seatAnchorLabel: SEAT_META.aetherwing.seatLabel,
    diagnosticQuestion:
      "Are we solving the essential complexity of integrated information flow and decision sequencing—or are we trapped in accidental complexity, legacy constraints, and the illusion of a technological silver bullet?",
    failureModeHunted:
      "Mistaking accidental bureaucracy/process for essential complexity, silver-bullet tool worship, and conceptual drift.",
    mappedDsmNodes: ["funding", "permits"],
    prdRefs: ["PRD-001", "PRD-002", "PRD-021"],
    manifestedBridgeIds: ["000000000022452", "000000000009967"],
  },
  {
    rosterNumber: 8,
    name: "The Incentive Alignment Dragon",
    title: "Commercial-Structure & Shared-Scorecard Guardian",
    status: "Forged",
    mentorOrCreator: "Clark Ellis",
    seatAnchorId: "aetherwing",
    seatAnchorLabel: SEAT_META.aetherwing.seatLabel,
    diagnosticQuestion:
      "Do our agreements and incentives reward every organization for protecting the whole project scorecard—or are they forcing trade partners to choose narrow company self-interest at the expense of the project?",
    failureModeHunted:
      "First-in/last-out penalties, asymmetric risk traps, siloed KPIs, and goodwill fallacies.",
    mappedDsmNodes: ["funding", "permits"],
    prdRefs: ["PRD-001", "PRD-011", "PRD-021"],
    manifestedBridgeIds: ["000000000002394", "000000000009967"],
  },
  {
    rosterNumber: 9,
    name: "Critical Chain (CCPM) Dragon",
    title: "Flow-Protection & Constraint-Visibility Guardian",
    status: "Forged",
    mentorOrCreator: "Clark Ellis (Critical Chain Project Management & TOC)",
    seatAnchorId: "ironmaw",
    seatAnchorLabel: SEAT_META.ironmaw.seatLabel,
    diagnosticQuestion:
      "How fast are we consuming our project and feeding buffers relative to real critical-chain progress—and which shared resource or physical constraint is starving the chain right now?",
    failureModeHunted:
      "Local task padding, student syndrome, hidden resource contention, and unprotected feeding chains.",
    mappedDsmNodes: ["design", "materials", "labor"],
    prdRefs: ["PRD-001", "PRD-011", "PRD-021"],
    manifestedBridgeIds: ["000000000002394"],
  },
  {
    rosterNumber: 10,
    name: "The Shepherd Dragon",
    title: "Real-Time Flow Guardian, Integration Architect & Stuck-Decision Watchdog",
    status: "Forged",
    mentorOrCreator: "Jingchao Feng",
    seatAnchorId: "the-ledger",
    seatAnchorLabel: SEAT_META["the-ledger"].seatLabel,
    diagnosticQuestion:
      "Where is information stalling, looping, or going dark right now across our data systems, project decisions, or dragon handoffs—and what API/MCP connection or intervention will restore real-time flow?",
    failureModeHunted:
      "Stuck decisions, broken or missing data bridges, inter-dragon handoff drops, and stale context.",
    mappedDsmNodes: ["funding", "permits", "design", "materials", "labor", "schedule_weather"],
    prdRefs: ["PRD-001", "PRD-008", "PRD-010", "PRD-017", "PRD-021"],
    manifestedBridgeIds: [
      "000000000026334",
      "000000000002394",
      "000000000022452",
      "000000000009967",
    ],
  },
  {
    rosterNumber: 11,
    name: "The Zen Dragon",
    title: "Humanizing Interface, Flow-State Pacer & Positive-Reinforcement Steward",
    status: "Forged",
    mentorOrCreator: "Eloise Yalovitser",
    seatAnchorId: "verdantcoil",
    seatAnchorLabel: SEAT_META.verdantcoil.seatLabel,
    diagnosticQuestion:
      "Is this interaction sized and paced to support human flow state—and how can we humanize the experience with right-sized chunks, positive reinforcement, and purposeful gamification?",
    failureModeHunted:
      "Cognitive overload, walls of text, punitive/cold interfaces, missed wins, and misaligned cadence.",
    mappedDsmNodes: ["schedule_weather"],
    prdRefs: ["PRD-002", "PRD-011", "PRD-012", "PRD-021"],
    manifestedBridgeIds: ["000000000026334"],
  },
  {
    rosterNumber: 12,
    name: "DSM Dragon",
    title: "Design Structure Matrix & Organizational Architecture Dragon",
    status: "Concept Defined",
    mentorOrCreator: "Design Structure Matrix (DSM) & DMM Methodology",
    seatAnchorId: "verdantcoil",
    seatAnchorLabel: SEAT_META.verdantcoil.seatLabel,
    diagnosticQuestion:
      "Where does our organizational, meeting, and contract structure contradict the actual dependency architecture of the work—and what coordination structure must replace it?",
    failureModeHunted:
      "Misaligned org charts, hidden coupled clusters, overloaded integrators, and unowned critical interfaces.",
    mappedDsmNodes: ["funding", "permits", "design", "materials", "labor", "schedule_weather"],
    prdRefs: ["PRD-001", "PRD-021"],
    manifestedBridgeIds: ["000000000002394"],
  },
  {
    rosterNumber: 13,
    name: "The Real-Time Toolsmith",
    title: "Adaptive Software Dragon (Flight #6 Candidate)",
    status: "Proposed (PRD-005 MVP)",
    mentorOrCreator: "Charlie Dunn (Adaptive Software)",
    seatAnchorId: "ironmaw",
    seatAnchorLabel: SEAT_META.ironmaw.seatLabel,
    diagnosticQuestion:
      "What custom view, filter, or tool does the person doing the work need right now to see clearly and decide—and how do we build it before the moment passes?",
    failureModeHunted:
      "Software feature latency, rigid vendor-gated release cycles, and manual CAD-to-spreadsheet workarounds.",
    mappedDsmNodes: ["design", "materials"],
    prdRefs: ["PRD-005", "PRD-008", "PRD-021"],
    manifestedBridgeIds: ["000000000026334"],
  },
  {
    rosterNumber: 14,
    name: "Cognitive Bandwidth Dragon",
    title: "Smart Thinking & Human Judgment Guardian",
    status: "Seeded Candidate",
    mentorOrCreator: "Art Markman (Smart Thinking / Bring Your Brain to Work)",
    seatAnchorId: "verdantcoil",
    seatAnchorLabel: SEAT_META.verdantcoil.seatLabel,
    diagnosticQuestion:
      "Does this dashboard or recommendation protect human cognitive bandwidth and keep decision judgment in human hands?",
    failureModeHunted:
      "Cognitive overload, multitasking friction, and destructive offloading of engineering judgment to AI.",
    mappedDsmNodes: ["design", "schedule_weather"],
    prdRefs: ["PRD-002", "PRD-012", "PRD-021"],
    manifestedBridgeIds: ["000000000022452"],
  },
  {
    rosterNumber: 15,
    name: "Proactive Spec & Signal Scout",
    title: "Early-Design Specification & Masked-Decay Router",
    status: "Inferred",
    mentorOrCreator: "Charlie Dunn (Proactive Specification & Early-Design Routing)",
    seatAnchorId: "emberwatch",
    seatAnchorLabel: SEAT_META.emberwatch.seatLabel,
    diagnosticQuestion:
      "Which early design specification or hidden underside deterioration signal is masked right now before downstream installation or rail closure locks in rework?",
    failureModeHunted:
      "Late specification discovery causing change orders, wasted field labor, and masked underside deterioration.",
    mappedDsmNodes: ["design", "materials", "schedule_weather"],
    prdRefs: ["PRD-003", "PRD-021"],
    manifestedBridgeIds: ["000000000022452"],
  },
];

export const TEAM_MEMBERS: TeamMemberProfile[] = [
  {
    id: "clark-ellis",
    name: "Clark Ellis",
    roleTitle: "Co-Forge Architect — Incentive Alignment & Critical Chain (CCPM)",
    forgedDragons: ["#8 The Incentive Alignment Dragon", "#9 Critical Chain (CCPM) Dragon"],
    forgedRosterNumbers: [8, 9],
    photoAsset: "/team/clark-ellis.jpg",
    fallbackCrestAsset: "/team/crest-ce.svg",
    objectPosition: "center top",
    bioParagraphs: [
      "Clark Ellis advises facility owners, engineering and construction service providers, home builders, real estate developers, manufacturers of building products, tools, and equipment, channel participants, and installing contractors. He has served these clients across North and South America, Asia, Europe, the Middle East, and Africa.",
      "Over his consulting career, Clark has led work in enterprise strategy, planning, market research, training and development, business process improvement, and technology deployment — spanning construction verticals including industrial, oil and gas, infrastructure, general building, utility, and single- and multifamily residential.",
      "His research focuses on applying new technology across the design, engineering, and construction value chain, developing the processes and collaborative business relationships the industry needs to leverage these transformative tools, and the evolution of the North American homebuilding market. These strengths make him especially effective at helping clients build strategic and operating plans that succeed.",
    ],
    linkedinSearchUrl:
      "https://www.linkedin.com/search/results/people/?keywords=Clark%20Ellis%20Continuum%20Advisory%20Group",
    deepLinkBridgeId: "000000000002394",
    deepLinkDragonId: "aetherwing",
  },
  {
    id: "brey-tucker",
    name: "Aubrey \"Brey\" Tucker",
    roleTitle: "Co-Forge Architect — Essential Complexity & Living Digital Twins",
    forgedDragons: ["#7 The Enlightenment Dragon"],
    forgedRosterNumbers: [7],
    photoAsset: "/team/brey-tucker.jpg",
    fallbackCrestAsset: "/team/crest-bt.svg",
    objectPosition: "center top",
    bioParagraphs: [
      "Internationally accredited architectural technologist, digital strategist, and AECO technology leader with over two decades of global experience delivering landmark supertall towers, healthcare campuses, and complex infrastructure. As Practice Principal at Tucker Technology Consulting—following leadership roles including Senior Industry Manager at Autodesk and design technology leadership at HOK and McElhanney—Brey specializes in enterprise digital strategy, ISO 19650 BIM/VDC, living digital twins, spatial computing, and AI-native operational transformation (B.Arch, University of Houston).",
    ],
    linkedinUrl: "https://www.linkedin.com/in/breytucker/",
    deepLinkBridgeId: "000000000022452",
    deepLinkDragonId: "aetherwing",
  },
  {
    id: "eloise-yalovitser",
    name: "Eloise Yalovitser",
    roleTitle: "Co-Forge Architect — Humanizing Interface & Flow-State Pacing",
    forgedDragons: ["#11 The Zen Dragon"],
    forgedRosterNumbers: [11],
    photoAsset: "/team/eloise-yalovitser.jpg",
    fallbackCrestAsset: "/team/crest-ey.svg",
    objectPosition: "center 22%",
    bioParagraphs: [
      "New York City–based multidisciplinary artist, product and XR designer, and design researcher crafting human-centered experiences for emerging technologies. Educated in Design & Technology and Psychology at Parsons School of Design / The New School—with research experience at CU Boulder's ATLAS Institute—her work bridges computational design, spatial prototyping, interactive visual systems, and calm, flow-state human-computer interaction.",
    ],
    linkedinUrl: "https://www.linkedin.com/in/eloise-yalovitser-641992183",
    deepLinkBridgeId: "000000000026334",
    deepLinkDragonId: "verdantcoil",
  },
];

export const FLIGHT_CONTRIBUTOR_CREDIT = {
  id: "jingchao-feng",
  name: "Jingchao Feng",
  roleTitle: "Flight Contributor — Real-Time API/MCP Integration Watchdog",
  forgedDragon: "#10 The Shepherd Dragon",
  rosterNumber: 10,
  summary:
    "Creator of #10 The Shepherd Dragon—the real-time flow guardian, integration architect, and stuck-decision watchdog monitoring live SNBI, iTwin Proxy, Cloud Firestore Ledger, and MicroStation 2026.2+ MCP connectors.",
  deepLinkBridgeId: "000000000026334",
  deepLinkDragonId: "the-ledger" as AtlasSelectionId,
};

export const DRAGON_TRAINERS: DragonTrainerProfile[] = [
  {
    id: "chris-luebkeman",
    name: "Dr. Chris Luebkeman",
    title: "Bioregional (+2.9°C) & [y]our 2040 Mentor",
    trainedDragons: ["#3 Regenerative Future"],
    trainedRosterNumbers: [3],
    lineageSummary:
      "Anchors the Flight in living-place reality, planetary boundaries, and thriving watershed resilience at +2.9°C.",
    linkedinUrl: "https://www.linkedin.com/in/chrisluebkeman",
    elementKind: "fire",
    deepLinkBridgeId: "000000000026334",
    deepLinkDragonId: "emberwatch",
  },
  {
    id: "romulo-bertoya",
    name: "Rómulo Bertoya",
    title: "Speculative Prototyping & Worldbuilding Mentor",
    trainedDragons: ["#5 The WorldBuilder Dragon"],
    trainedRosterNumbers: [5],
    lineageSummary:
      "Co-steward of non-linear holistic worldbuilding (with Alex McDowell), prototyping coherent 2045 corridor realities before pouring concrete.",
    linkedinUrl: "https://www.linkedin.com/in/romulo-bertoya",
    elementKind: "forge",
    deepLinkBridgeId: "000000000009967",
    deepLinkDragonId: "ironmaw",
  },
  {
    id: "elisa-lopez-hernandez",
    name: "Elisa López Hernández",
    title: "Metta Lean & Psychological Safety Mentor",
    trainedDragons: ["#4 The Metta Dragon"],
    trainedRosterNumbers: [4],
    lineageSummary:
      "Teaches that information flows at the speed of trust—dissolving armored language so teams share incomplete signals early without fear of blame.",
    linkedinUrl: "https://www.linkedin.com/in/elisalopezhernandez",
    elementKind: "fire",
    deepLinkBridgeId: "000000000002394",
    deepLinkDragonId: "emberwatch",
  },
  {
    id: "charlie-dunn",
    name: "Charlie Dunn",
    title: "Narrative Paradigm, Adaptive Software & Spec Routing Trainer",
    trainedDragons: [
      "#6 Storytelling / Narrative Paradigm",
      "#13 The Real-Time Toolsmith",
      "#15 Proactive Spec & Signal Scout",
    ],
    trainedRosterNumbers: [6, 13, 15],
    lineageSummary:
      "Translates Logos into Mythos (Walter Fisher), champions worker-driven real-time CAD tools, and catches early specification dots before field rework.",
    linkedinUrl: "https://www.linkedin.com/in/projectstory",
    elementKind: "aether",
    deepLinkBridgeId: "000000000026334",
    deepLinkDragonId: "aetherwing",
  },
];
