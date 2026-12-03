export type ViewTab = "split" | "atlas" | "dsm";

export type ScenarioMode = "A" | "B";

export type DragonId = "emberwatch" | "aetherwing" | "ironmaw" | "verdantcoil";

export type AtlasSelectionId = DragonId | "the-ledger";

export type InspectorSubTab = "decision" | "dragon" | "tools-ledger";

export type LedgerFilterMode = "high-signal" | "all";

export type AppRoute = "simulator" | "hackathon-overview";

export type MobileStageSheet = "stage" | "flight" | "inspector" | "dsm";

export type DragonElementKind = "fire" | "aether" | "forge" | "verdant" | "shepherd";

export type DragonReactionState =
  | "idle"
  | "awakening"
  | "summoning"
  | "ring-of-fire"
  | "forge-beam"
  | "zen-celebration";

export interface SimulatorDeepLink {
  bridgeId?: string;
  dragonId?: AtlasSelectionId;
  tab?: ViewTab;
  scenario?: ScenarioMode;
}

export interface BridgeDragonManifestation {
  bridgeId: string;
  seatId: AtlasSelectionId;
  seatLabel: string;
  rosterNumber: number;
  manifestedName: string;
  manifestedTitle: string;
  trainerLineage: string;
  diagnosticQuestion: string;
  voiceScenarioA: string;
  voiceScenarioB: string;
  elementKind: DragonElementKind;
}

export interface MasterDragonRosterCard {
  rosterNumber: number;
  name: string;
  title: string;
  status: string;
  mentorOrCreator: string;
  seatAnchorId: AtlasSelectionId;
  seatAnchorLabel: string;
  diagnosticQuestion: string;
  failureModeHunted: string;
  mappedDsmNodes: DsmNodeId[];
  prdRefs: string[];
  manifestedBridgeIds: string[];
}

export interface TeamMemberProfile {
  id: string;
  name: string;
  roleTitle: string;
  forgedDragons: string[];
  forgedRosterNumbers: number[];
  photoAsset: string;
  fallbackCrestAsset: string;
  objectPosition: string;
  bioParagraphs: string[];
  linkedinUrl?: string;
  linkedinSearchUrl?: string;
  deepLinkBridgeId: string;
  deepLinkDragonId: AtlasSelectionId;
}

export interface DragonTrainerProfile {
  id: string;
  name: string;
  title: string;
  trainedDragons: string[];
  trainedRosterNumbers: number[];
  lineageSummary: string;
  linkedinUrl: string;
  elementKind: DragonElementKind;
  deepLinkBridgeId: string;
  deepLinkDragonId: AtlasSelectionId;
}

export type StructureArchetype =
  | "thru-truss"
  | "deck-arch"
  | "steel-girder"
  | "concrete-pier-girder";

export type DsmNodeId =
  | "funding"
  | "permits"
  | "design"
  | "materials"
  | "labor"
  | "schedule_weather";

export type DsmRelationshipType =
  | "approval_gate"
  | "resource_flow"
  | "ring_of_fire"
  | "risk_feedback";

export interface SnbiElement {
  elementId: string;
  parentElementId: string | null;
  name: string;
  category: string;
  unit: string;
  totalQuantity: number;
  cs1_qty: number;
  cs2_qty: number;
  cs3_qty: number;
  cs4_qty: number;
  cs1_pct: number;
  cs2_pct: number;
  cs3_pct: number;
  cs4_pct: number;
  healthIndex: number;
  primaryDefect: string;
}

export interface BridgeCandidate {
  bridgeId: string;
  name: string;
  shortName?: string;
  shortLabel?: string;
  structureArchetype: StructureArchetype;
  location: {
    state: string;
    county: string;
    city: string;
    corridor?: string;
    lat: number;
    lon: number;
  };
  specs: {
    ownerAgency: string;
    ownerCode?: string;
    yearBuilt: number;
    ageYears?: number;
    lengthFt: number;
    maxSpanFt?: number;
    widthOutToOutFt?: number;
    curbToCurbWidthFt?: number;
    deckAreaSqFt?: number;
    spans: number;
    mainSpanMaterial: string;
    mainSpanDesign: string;
    historicSignificanceCode?: string;
    loadPostingStatus: string;
    postingStatusChangeDate?: string;
  };
  policyContext: {
    bill: string;
    billStatus?: string;
    offSystemBridge: boolean;
    municipalOwnedNhsArterial?: boolean;
    nhsDesignated?: boolean;
    offSystemSetAsidePct?: number;
    stagEligible?: boolean;
    closedSinceYear?: number;
    closureDurationYears?: number;
    emergencyClosureDate?: string;
    pedestrianClosureDetail?: string;
    loadPostedSinceDate?: string;
    waterwayClosureYear?: number;
    waterwayClosureDetail?: string;
    plannedDemolitionCostRangeUsd?: [number, number];
    plannedDemolitionFundingSplit?: string;
    hr8870Eligibility: string;
    politicalDeferralSummary: string;
  };
  snbi: {
    yearBuilt?: number;
    BC12_conditionClassification: string;
    BC13_lowestConditionRating: number;
    deckRating: number;
    superstructureRating: number;
    substructureRating: number;
    channelRating?: number | null;
    scourRating?: string;
    inspectionDate?: string;
    loadPostingStatus: string;
    elements?: SnbiElement[];
  };
  elements?: SnbiElement[];
  nbeHighlights?: SnbiElement[];
  kpis: {
    financing: {
      estimatedRehabCostUsd: number;
      estimatedFullReplacementCostUsd: number;
      deferredFailureCostYear5Usd: number;
      plannedDemolitionCostRangeUsd?: [number, number];
      hr8870FederalSharePct: number;
      localMatchPct: number;
      localMatchRehabUsd: number;
    };
    constructability: {
      rehabDurationMonths: number;
      replacementDurationMonths: number;
      recommendedIntervention: string;
    };
    utility: {
      averageDailyTraffic: number;
      averageDailyTruckTraffic: number;
      truckPct: number;
      detourLengthMiles: number;
      facilityCarried?: string;
      featureIntersected?: string;
    };
    need: {
      loadPosted: boolean;
      loadPostingStatusCode: string;
      projectedYear5RatingIfDeferred: number;
      projectedYear5RatingIfRehabbed: number;
    };
  };
  cesium: {
    camera: {
      lat: number;
      lon: number;
      altitudeMeters: number;
      headingDeg: number;
      pitchDeg: number;
    };
  };
}

export interface HeroBridgeDataset extends BridgeCandidate {
  candidates?: BridgeCandidate[];
}

export interface PoorBridgeFeatureProperties {
  bridgeId: string;
  name: string;
  county: string;
  adt: number;
  yearBuilt: number;
  lowestRating: number;
  deckRating: number;
  superstructureRating: number;
  substructureRating: number;
  ownerAgency: string;
  offSystem: boolean;
  isShortlisted: boolean;
}

export interface PoorBridgeFeature {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: PoorBridgeFeatureProperties;
}

export interface PoorBridgesGeoJson {
  type: "FeatureCollection";
  metadata: {
    source: string;
    heroBridgeId: string;
    shortlistedCount: number;
    nearbyCount: number;
    totalFeatures: number;
  };
  features: PoorBridgeFeature[];
}

export interface DragonRosterDetail {
  rosterNumber: number;
  name: string;
  formerly?: string;
  status: string;
  lineage: string;
  role: string;
  diagnosticQuestion: string;
}

export interface DragonNode {
  id: DragonId;
  number: string;
  name: string;
  role: string;
  figmaRoleLabel: string;
  accentHex: string;
  portraitAsset: string;
  summary: string;
  receivesFrom: {
    dragonId: DragonId;
    handoffId: string;
    label: string;
    description: string;
  };
  passesTo: {
    dragonId: DragonId;
    handoffId: string;
    label: string;
    description: string;
  };
  ledgerLogSummary: string;
  mappedDsmNodes: DsmNodeId[];
  mappedRosterDragons: string[];
  rosterDetails?: DragonRosterDetail[];
  learningScope?: string;
  diagnosticQuestion: string;
}

export interface ClockwiseHandoff {
  id: string;
  label: string;
  shortLabel: string;
  from: DragonId;
  to: DragonId;
  strokeHex: string;
  strokeSecondaryHex: string;
  arrowheadHex: string;
  labelHex: string;
  lineStyle: string;
}

export interface DsmNode {
  id: DsmNodeId;
  name: string;
  role: string;
  atlasDragonId: DragonId;
}

export interface DsmLink {
  id: string;
  type: DsmRelationshipType;
  from: DsmNodeId;
  to: DsmNodeId;
  label: string;
  bidirectional: boolean;
  hex: string;
  surfaceHex: string;
  lineStyle: "dotted" | "solid" | "double" | "dashed";
}

export interface RosterDragonEntry {
  rosterNumber: number;
  name: string;
  status: string;
  atlasAnchorId: string;
  lineage: string;
  prdRefs?: string[];
}

export interface PerBridgeCcpmScenario {
  criticalChainCompletedPct: number;
  bufferConsumedPct: number;
  zone: "Red" | "Yellow" | "Green";
  statusLabel: string;
  activeConstraint: string;
}

export interface CcpmFeedingChain {
  name: string;
  bufferHealth: "Green" | "Yellow" | "Red";
  bufferPctUsed: number;
}

export interface PerBridgeCcpmTelemetry {
  bridgeId: string;
  scenarioA: PerBridgeCcpmScenario;
  scenarioB: PerBridgeCcpmScenario;
  feedingChains: CcpmFeedingChain[];
}

export interface IncentiveScorecardRow {
  party: string;
  siloedRisk: string;
  alignedMechanism: string;
}

export interface ZenQuestStep {
  stepNumber: 1 | 2 | 3 | 4;
  id: "signalVerified" | "prioritySignedOff" | "deliveryUnblocked" | "loopClosed";
  label: string;
  summary: string;
}

export interface ZenQuestState {
  signalVerified: boolean;
  prioritySignedOff: boolean;
  deliveryUnblocked: boolean;
  loopClosed: boolean;
}

export interface FlowStagnationProfile {
  bridgeId: string;
  lrmStatus: string;
  zombieDecisionYears: number;
  maskedDecayElementId: string;
  maskedDecayAlert: string;
  backwardSpecRoute: string;
  coupledDsmCell: { row: DsmNodeId; col: DsmNodeId };
  replacementPod: string;
}

export interface WorldBuilderLens {
  bridgeId: string;
  corridorName: string;
  corridorType: "waterway" | "rail-trail" | "rail" | "creek";
  missingProtagonist: string;
  worldClash: string;
  dayIn2026: string;
  dayIn2045: string;
}

export interface FourBeatStory {
  whatHappened: string;
  whosHurt: string;
  year5And2045Stakes: string;
  decisionNeededNow: string;
  fundingPathLabel: string;
}

export interface EssentialSequenceStep {
  order: 1 | 2 | 3;
  stage: "Drop Legacy Constraint" | "Resolve Coupled Ring of Fire" | "Next Human Decision";
  text: string;
}

export interface TelemetryModules {
  ccpmFeverChart: {
    rosterNumber: number;
    dragonName: string;
    lineage: string;
    description: string;
    scenarioA: {
      criticalChainCompletedPct: number;
      bufferConsumedPct: number;
      zone: string;
      statusLabel: string;
      activeConstraint: string;
    };
    scenarioB: {
      criticalChainCompletedPct: number;
      bufferConsumedPct: number;
      zone: string;
      statusLabel: string;
      activeConstraint: string;
    };
    feedingChains: Array<{
      name: string;
      bufferHealth: string;
      bufferPctUsed: number;
    }>;
  };
  incentiveAlignmentScorecard: {
    rosterNumber: number;
    dragonName: string;
    lineage: string;
    sharedScorecard: Array<{
      party: string;
      siloedRisk: string;
      alignedMechanism: string;
    }>;
  };
  zenFlowMilestones: {
    rosterNumber: number;
    dragonName: string;
    lineage: string;
    scenarioBMilestone: {
      id: string;
      title: string;
      badge: string;
      summary: string;
    };
  };
  ccpmByBridge?: Record<string, PerBridgeCcpmTelemetry>;
  incentiveByBridge?: Record<string, IncentiveScorecardRow[]>;
  zenMilestonesByBridge?: Record<
    string,
    {
      id: string;
      title: string;
      badge: string;
      summary: string;
    }
  >;
  zenQuestSteps?: ZenQuestStep[];
}

export interface DragonTopology {
  version: string;
  status?: string;
  title: string;
  subtitle: string;
  ledger: {
    id: string;
    name: string;
    subtitle: string;
    accentHex: string;
    caption: string;
    storeMapping: string;
    watchdogDragon?: {
      rosterNumber: number;
      id: string;
      name: string;
      role: string;
      status: string;
      lineage: string;
      badgeLabel: string;
      accentHex: string;
      diagnosticQuestion: string;
      monitoredSystems: string[];
      stallAlertSummary: string;
    };
  };
  dragons: DragonNode[];
  masterRoster?: RosterDragonEntry[];
  bridgeManifestations?: Record<string, Record<AtlasSelectionId, BridgeDragonManifestation>>;
  telemetryModules?: TelemetryModules;
  clockwiseHandoffs: ClockwiseHandoff[];
  dsmTethers: {
    matrixDirectionality: string;
    nodes: DsmNode[];
    relationshipTypes: Record<
      DsmRelationshipType,
      {
        label: string;
        colorName: string;
        hex: string;
        surfaceHex: string;
        lineStyle: "dotted" | "solid" | "double" | "dashed";
        bidirectional: boolean;
      }
    >;
    links: DsmLink[];
  };
}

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

export interface ToolsmithFilterState {
  isolateCs4Critical: boolean;
  highlightOffSystemPa: boolean;
  previewRehabGeometry: boolean;
  watershedThermalStress: boolean;
  customQuery: ToolsmithQuerySpec | null;
}

export type CameraPreset = "ohl-truss" | "pa-corridor" | "under-deck" | "rehab-closeup";

export interface LedgerEntry {
  id: string;
  timestamp: string;
  actor: string;
  category:
    | "Toolsmith"
    | "Scenario"
    | "MCP"
    | "Selection"
    | "Zen"
    | "HelpRequest"
    | "HumanSignoff"
    | "Orchestrator";
  message: string;
  provenance?: string;
}

export interface McpJobParams {
  cs4Min?: number;
  cs3Min?: number;
  targetElements?: string[];
  rehabLevel?: string;
}

export interface McpJob {
  id: string;
  collection: "mcpJobs";
  bridgeId: string;
  command: string;
  dragon: DragonId;
  status: "awaiting_human_review" | "queued" | "running" | "completed" | "failed" | "dry-run";
  updatedAt: string;
  summary: string;
  humanReviewRequired?: boolean;
  humanApproved?: boolean;
  approvedBy?: string;
  autoSaved?: boolean;
  params?: McpJobParams;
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

export interface DragonOrchestrateResponse {
  bridgeId: string;
  dragonId: DragonId;
  dragonName: string;
  dragonRole: string;
  scenario: ScenarioMode;
  mode: "gemini" | "deterministic-snbi-fallback" | "local-offline-fallback";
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
    querySpec?: ToolsmithQuerySpec;
  };
  dsmTethers: string[];
  handoffNext: { dragonId: DragonId; label: string };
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

export interface ItwinHealthResponse {
  ok: boolean;
  configured: boolean;
  fallbackMode: boolean;
  message?: string;
}

export interface ItwinTilesetResponse {
  ok: boolean;
  tilesetUrl?: string;
  expiresAt?: string;
  fallbackMode?: boolean;
}
