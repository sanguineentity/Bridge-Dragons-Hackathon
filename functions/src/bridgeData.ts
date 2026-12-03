export type DragonId = "emberwatch" | "aetherwing" | "ironmaw" | "verdantcoil";
export type ScenarioMode = "A" | "B";

export interface BridgeRecord {
  bridgeId: string;
  name: string;
  county: string;
  city: string;
  yearBuilt: number;
  design: string;
  adt: number;
  detourMiles: number;
  offSystemBridge: boolean;
  lowestRating: number;
  superstructureRating: number;
  channelRating: number | null;
  scourRating: string;
  featureIntersected: string;
  waterwayClosureYear?: number | null;
  waterwayClosureDetail?: string;
  loadPostingStatus: string;
  topDefects: string[];
  rehabCostUsd: number;
  localMatchUsd: number;
  deferredFailureCostUsd: number;
  rehabMonths: number;
  replacementMonths: number;
  year5RatingDeferred: number;
  year5RatingRehab: number;
}

export const PA_BRIDGES: Record<string, BridgeRecord> = {
  "000000000026334": {
    bridgeId: "000000000026334",
    name: "Ohl Street over Shenango River",
    county: "Mercer County",
    city: "Greenville Borough",
    yearBuilt: 1909,
    design: "Steel Truss - Thru (2 spans, 255.9 ft)",
    adt: 3024,
    detourMiles: 2,
    offSystemBridge: true,
    lowestRating: 1,
    superstructureRating: 1,
    channelRating: 8,
    scourRating: "MO-T",
    featureIntersected: "Shenango River",
    waterwayClosureYear: 2025,
    waterwayClosureDetail:
      "Shenango River beneath the bridge was closed to public boating and recreation in 2025 due to ongoing debris/safety risk from the decaying idle truss.",
    loadPostingStatus: "C (Closed/restricted since 2009-06-01)",
    topDefects: [
      "[313] Fixed Bearing (50% CS4, HI=33.5)",
      "[120] Steel Truss (40% CS4 / 20% CS3, HI=33.4)",
      "[152] Steel Floor Beam (21% CS4 / 78% CS3, HI=25.76)",
      "[113] Steel Stringer (13% CS4 / 68% CS3, HI=34.68)",
      "[28] Steel Deck Open Grid (100% CS3, HI=33.0)",
    ],
    rehabCostUsd: 4200000,
    localMatchUsd: 840000,
    deferredFailureCostUsd: 15400000,
    rehabMonths: 8,
    replacementMonths: 24,
    year5RatingDeferred: 0,
    year5RatingRehab: 7,
  },
  "000000000022452": {
    bridgeId: "000000000022452",
    name: "West Washington St over NCIR / ISS Railroad",
    county: "Lawrence County",
    city: "New Castle City",
    yearBuilt: 1924,
    design: "Steel Girder and Floorbeam System (1 span, 73.2 ft)",
    adt: 7349,
    detourMiles: 4,
    offSystemBridge: true,
    lowestRating: 4,
    superstructureRating: 4,
    channelRating: null,
    scourRating: "N",
    featureIntersected: "NCIR / ISS RAILROAD",
    waterwayClosureYear: null,
    loadPostingStatus: "PP-T (Weight Posted)",
    topDefects: [
      "[107] Steel Girder/Beam (37% CS4 / 62% CS3, HI=20.57)",
      "[12] Reinforced Concrete Deck (5% CS2, HI=98.02)",
    ],
    rehabCostUsd: 2100000,
    localMatchUsd: 420000,
    deferredFailureCostUsd: 7800000,
    rehabMonths: 6,
    replacementMonths: 18,
    year5RatingDeferred: 2,
    year5RatingRehab: 7,
  },
  "000000000002394": {
    bridgeId: "000000000002394",
    name: "Blvd of the Allies (Charles Anderson Memorial Bridge)",
    county: "Allegheny County",
    city: "Pittsburgh (Oakland / Schenley Park)",
    yearBuilt: 1938,
    design: "Steel Truss - Deck (3 spans, 779.9 ft)",
    adt: 21211,
    detourMiles: 2,
    offSystemBridge: false,
    lowestRating: 1,
    superstructureRating: 1,
    channelRating: null,
    scourRating: "N",
    featureIntersected: "CSX RR & BIKE TRAIL",
    waterwayClosureYear: null,
    loadPostingStatus: "C (Closed/restricted since 2023-02-01)",
    topDefects: [
      "[302] Compression Joint Seal (58% CS4 / 42% CS3, HI=13.86)",
      "[311] Movable Bearing (100% CS3, HI=33.0)",
      "[313] Fixed Bearing (100% CS3, HI=33.0)",
      "[141] Steel Arch (4% CS4 / 31% CS3, HI=66.43)",
    ],
    rehabCostUsd: 26500000,
    localMatchUsd: 5300000,
    deferredFailureCostUsd: 82000000,
    rehabMonths: 24,
    replacementMonths: 48,
    year5RatingDeferred: 0,
    year5RatingRehab: 7,
  },
  "000000000009967": {
    bridgeId: "000000000009967",
    name: "Route 30 By-Pass over West Br. Brandywine Creek",
    county: "Chester County",
    city: "Coatesville City",
    yearBuilt: 1963,
    design: "Prestressed Concrete Stringer/Multi-beam or Girder",
    adt: 30490,
    detourMiles: 7,
    offSystemBridge: false,
    lowestRating: 4,
    superstructureRating: 6,
    channelRating: 6,
    scourRating: "MI-T",
    featureIntersected: "WEST BR BRANDYWINE CREEK",
    waterwayClosureYear: null,
    loadPostingStatus: "PO (Posted)",
    topDefects: [
      "[205] Reinforced Concrete Column/Pier (44% CS4 / 55% CS3, HI=18.33)",
      "[234] Reinforced Concrete Pier Cap (HI=54.56)",
    ],
    rehabCostUsd: 6400000,
    localMatchUsd: 1280000,
    deferredFailureCostUsd: 26200000,
    rehabMonths: 10,
    replacementMonths: 28,
    year5RatingDeferred: 2,
    year5RatingRehab: 7,
  },
};

export interface DragonPersonaMeta {
  id: DragonId;
  number: string;
  name: string;
  role: string;
  handoffLabel: string;
  nextDragon: DragonId;
  rosterDragons: string[];
  dsmNodes: string[];
  defaultToolsmithFilter: string;
}

export const DRAGON_META: Record<DragonId, DragonPersonaMeta> = {
  emberwatch: {
    id: "emberwatch",
    number: "01",
    name: "Emberwatch",
    role: "Community / Signals",
    handoffLabel: "01 Signals",
    nextDragon: "aetherwing",
    rosterDragons: ["Regenerative Future (+2.9°C)", "The Metta Dragon", "The Zen Dragon"],
    dsmNodes: ["schedule_weather"],
    defaultToolsmithFilter: "CS4_CRITICAL",
  },
  aetherwing: {
    id: "aetherwing",
    number: "02",
    name: "Aetherwing",
    role: "Strategy / Decision Owners",
    handoffLabel: "02 Priorities",
    nextDragon: "ironmaw",
    rosterDragons: [
      "Storytelling / Narrative Paradigm",
      "The Enlightenment Dragon",
      "The Incentive Alignment Dragon",
      "Ignis-Terra",
    ],
    dsmNodes: ["funding", "permits"],
    defaultToolsmithFilter: "HR8870_ELIGIBLE",
  },
  ironmaw: {
    id: "ironmaw",
    number: "03",
    name: "Ironmaw",
    role: "Delivery / Outcomes",
    handoffLabel: "03 Outcomes",
    nextDragon: "verdantcoil",
    rosterDragons: ["Real-Time Toolsmith", "Ignis-Flow", "The WorldBuilder Dragon", "Critical Chain (CCPM)"],
    dsmNodes: ["design", "materials", "labor"],
    defaultToolsmithFilter: "REHAB_COLLARS",
  },
  verdantcoil: {
    id: "verdantcoil",
    number: "04",
    name: "Verdantcoil",
    role: "Learning / Lessons",
    handoffLabel: "04 Lessons",
    nextDragon: "emberwatch",
    rosterDragons: ["DSM Dragon", "Cognitive Bandwidth", "The Shepherd Dragon"],
    dsmNodes: ["funding", "permits", "design", "materials", "labor", "schedule_weather"],
    defaultToolsmithFilter: "ALL_ELEMENTS",
  },
};
