export type ViewTab = "split" | "atlas" | "dsm";

export type ScenarioMode = "A" | "B";

export type DragonId = "emberwatch" | "aetherwing" | "ironmaw" | "verdantcoil";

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
    spans: number;
    mainSpanMaterial: string;
    mainSpanDesign: string;
    loadPostingStatus: string;
    postingStatusChangeDate?: string;
  };
  policyContext: {
    bill: string;
    offSystemBridge: boolean;
    offSystemSetAsidePct?: number;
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
    loadPostingStatus: string;
    elements?: SnbiElement[];
  };
  elements?: SnbiElement[];
  kpis: {
    financing: {
      estimatedRehabCostUsd: number;
      estimatedFullReplacementCostUsd: number;
      deferredFailureCostYear5Usd: number;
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
}

export interface DragonTopology {
  version: string;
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

export interface ToolsmithFilterState {
  isolateCs4Critical: boolean;
  highlightOffSystemPa: boolean;
  previewRehabGeometry: boolean;
}

export type CameraPreset = "ohl-truss" | "pa-corridor" | "under-deck" | "rehab-closeup";

export interface LedgerEntry {
  id: string;
  timestamp: string;
  actor: string;
  category: "Toolsmith" | "Scenario" | "MCP" | "Selection" | "Zen";
  message: string;
}

export interface McpJob {
  id: string;
  collection: "mcpJobs";
  bridgeId: string;
  command: string;
  dragon: DragonId;
  status: "completed" | "running" | "queued";
  updatedAt: string;
  summary: string;
}
