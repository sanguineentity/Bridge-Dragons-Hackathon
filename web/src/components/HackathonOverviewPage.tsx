import { useMemo, useState, type JSX } from "react";
import { Button, Divider } from "@mui/material";
import { Icon } from "@stratakit/mui";
import { svg3D } from "@stratakit/icons/3d";
import { svgAISparkle } from "@stratakit/icons/ai-sparkle";
import { svgArrowRight } from "@stratakit/icons/arrow-right";
import { svgCesium } from "@stratakit/icons/cesium";
import { svgCloud } from "@stratakit/icons/cloud";
import { svgCompass } from "@stratakit/icons/compass";
import { svgDatabase } from "@stratakit/icons/database";
import { svgDocumentation } from "@stratakit/icons/documentation";
import { svgFiletypeMicroStation } from "@stratakit/icons/filetype-microstation";
import { svgGlobe } from "@stratakit/icons/globe";
import { svgITwin } from "@stratakit/icons/itwin";
import { svgLink } from "@stratakit/icons/link";
import { svgMCPServer } from "@stratakit/icons/mcp-server";
import { svgNetwork } from "@stratakit/icons/network";
import { svgSearch } from "@stratakit/icons/search";
import { svgShield } from "@stratakit/icons/shield";
import { svgSmartphone } from "@stratakit/icons/smartphone";
import { svgStar } from "@stratakit/icons/star";
import { svgStatusError } from "@stratakit/icons/status-error";
import { svgStatusSuccess } from "@stratakit/icons/status-success";
import { svgStatusWarning } from "@stratakit/icons/status-warning";
import { svgTable } from "@stratakit/icons/table";
import { svgTemperature } from "@stratakit/icons/temperature";
import { svgUser } from "@stratakit/icons/user";
import { svgUsers } from "@stratakit/icons/users";
import { svgWorkflow } from "@stratakit/icons/workflow";
import { DragonAvatar, type DragonAvatarSeatId } from "./DragonAvatar";
import {
  BRIDGE_CANDIDATES,
  BRIDGE_SHORT_LABELS,
  LEDGER_STAR_URL,
  dragonTopology,
  getBridgeCcpm,
  paPoorBridges,
} from "../data/mockData";
import {
  DRAGON_TRAINERS,
  FLIGHT_CONTRIBUTOR_CREDIT,
  MASTER_DRAGON_ROSTER_15,
  SEAT_META,
  TEAM_MEMBERS,
  getBridgeManifestationMap,
} from "../data/v12DragonFlightData";
import type {
  AtlasSelectionId,
  DragonElementKind,
  DragonReactionState,
  MasterDragonRosterCard,
  ScenarioMode,
  SimulatorDeepLink,
} from "../types";
import "../styles/dragon-motion.css";
import "../styles/overview.css";

export interface HackathonOverviewPageProps {
  activeBridgeId: string;
  scenario: ScenarioMode;
  ledgerMode: "firebase" | "local";
  onLaunchSimulator: (target?: SimulatorDeepLink) => void;
}

type SeatFilter = "all" | AtlasSelectionId;
type RosterStatusFilter = "all" | "Forged" | "Anchored" | "Pipeline";

const JUMP_SECTIONS = [
  { id: "overview-s01", num: "01", label: "Features & Journey" },
  { id: "overview-s02", num: "02", label: "Data & 4 Bridges" },
  { id: "overview-s03", num: "03", label: "Design & Avatar Lab" },
  { id: "overview-s04", num: "04", label: "15-Dragon Roster" },
  { id: "overview-s05", num: "05", label: "Hybrid Tech Stack" },
  { id: "overview-s06", num: "06", label: "Team & Trainers" },
] as const;

const FIVE_RIGHTS = [
  "The Right Information — captured with quality at the source (FHWA SNBI/NBE + live DGN state).",
  "To Make the Right Decisions — contrasting Scenario A deferral against H.R. 8870 rehabilitation.",
  "In the Right Sequence — untangling Ring of Fire couplings via Tarjan SCC and CCPM critical chains.",
  "At the Right Level of Detail — isolating CS4 girders/columns behind deceptive 94%–99% CS1 decks.",
  "At the Right Time — delivering adaptive CesiumJS/MicroStation tools before the last responsible moment.",
] as const;

const CIRCULAR_FLOW_STAGES: Array<{
  num: string;
  label: string;
  seatId: AtlasSelectionId;
  seatName: string;
  role: string;
  summary: string;
}> = [
  {
    num: "01",
    label: "Signals",
    seatId: "emberwatch",
    seatName: "Emberwatch",
    role: "Community & Field Reality",
    summary: "Captures NBE element decay, +2.9°C scour/waterway risk, and Metta Help Requests at the source.",
  },
  {
    num: "02",
    label: "Priorities",
    seatId: "aetherwing",
    seatName: "Aetherwing",
    role: "Strategy & Decision Owners",
    summary: "Turns spreadsheets into 4-beat Logos → Mythos stories, Incentive Alignment, and H.R. 8870 funding gates.",
  },
  {
    num: "03",
    label: "Outcomes",
    seatId: "ironmaw",
    seatName: "Ironmaw",
    role: "Delivery & Toolsmith",
    summary: "Protects CCPM buffers, runs live Cesium3DTileStyle filters, and stages safe MicroStation MCP jobs.",
  },
  {
    num: "04",
    label: "Lessons",
    seatId: "verdantcoil",
    seatName: "Verdantcoil",
    role: "Learning, DSM & Zen Pacing",
    summary: "Detects DSM Rings of Fire, preserves human bandwidth, and closes the 4-step Zen circular flow.",
  },
  {
    num: "Hub",
    label: "The Ledger",
    seatId: "the-ledger",
    seatName: "Shepherd #10",
    role: "Real-Time Watchdog",
    summary: "Monitors Firestore The Ledger, mcpJobs, and stalled handoffs across all 4 PA bridges.",
  },
];

const FEATURE_CAPABILITIES = [
  {
    title: "4-Bridge H.R. 8870 Scenario A/B Simulator",
    icon: svg3D,
    detail:
      "Contrasts Scenario A (deferral, load posting, demolition) against Scenario B (H.R. 8870 80/20 rehab) across Financing, Constructability, Utility, and SNBI Need.",
  },
  {
    title: "Two-Layer Figma Dragon Atlas",
    icon: svgCompass,
    detail:
      "Layer 1 models the clockwise circular flow (01–04) around The Ledger hub; Layer 2 overlays 6 DSM constraints and 12 typed dependency tethers.",
  },
  {
    title: "Per-Bridge Magical Manifestations (#1–#15)",
    icon: svgAISparkle,
    detail:
      "Every Pennsylvania candidate activates a tailored subset of the 15 Master Roster dragons tuned to its structural, rail, river, or municipal bottleneck.",
  },
  {
    title: "6-Node DSM Ring of Fire (Tarjan SCC / DMM)",
    icon: svgNetwork,
    detail:
      "Computes strongly connected components across Funding, Permits, Design, Materials, Labor, and Schedule/Wx and pairs silos with DMM replacement pods.",
  },
  {
    title: "CCPM Fever Chart (#9)",
    icon: svgTable,
    detail:
      "Plots Critical Chain completion vs. buffer burn (Red/Yellow/Green) alongside 3 feeding chains and the active physical/regulatory constraint.",
  },
  {
    title: "Incentive Alignment Scorecard (#8)",
    icon: svgUsers,
    detail:
      "Maps siloed agency, MPO/DOT, and trade risks onto shared pain/gain-share scorecards anchored by H.R. 8870 federal match certainty.",
  },
  {
    title: "Real-Time Toolsmith CAD/3D Filters (#13)",
    icon: svgFiletypeMicroStation,
    detail:
      "Parses natural-language queries and preset chips into live Cesium3DTileStyle expressions, +2.9°C scour overlays, and MicroStation Python scripts.",
  },
  {
    title: "Human Sovereignty Gates (#2 & #14)",
    icon: svgShield,
    detail:
      "Requires explicit human sign-off for Scenario B commitments and explicit approval before mcpJobs move from awaiting_human_review to queued (AUTO_SAVE = False).",
  },
  {
    title: "Zen Flow Quest (#11) & Adaptive Mobile UX",
    icon: svgSmartphone,
    detail:
      "Paces work into 4 calm circular steps (Flow X/4) and adapts automatically via useDeviceLayout to 100dvh, swipeable mastheads, and >=44x44px touch targets.",
  },
];

const REACTION_LAB_OPTIONS: Array<{
  state: DragonReactionState;
  label: string;
  trigger: string;
}> = [
  { state: "idle", label: "Idle", trigger: "Calm ambient breathing and elemental presence at rest." },
  {
    state: "awakening",
    label: "Awakening",
    trigger: "Fires on initial dragon focus or /api/dragon/orchestrate wake pulse.",
  },
  {
    state: "summoning",
    label: "Summoning",
    trigger: "Fires when switching bridges or invoking 4-Beat Story / 3-Gate synthesis.",
  },
  {
    state: "ring-of-fire",
    label: "Ring of Fire",
    trigger: "Fires when a coupled DSM Ring of Fire tether or masked-decay LRM alert is active.",
  },
  {
    state: "forge-beam",
    label: "Forge Beam",
    trigger: "Fires on Toolsmith Cesium3DTileStyle dispatch or human-approved MicroStation mcpJobs.",
  },
  {
    state: "zen-celebration",
    label: "Zen Celebration",
    trigger: "Fires when Scenario B human sign-off or Zen Flow 4/4 milestone is unlocked.",
  },
];

const SHOWCASE_RIGS: Array<{
  seatId: DragonAvatarSeatId;
  title: string;
  element: string;
}> = [
  { seatId: "emberwatch", title: "01 Emberwatch", element: "Fire • Signals" },
  { seatId: "aetherwing", title: "02 Aetherwing", element: "Aether • Priorities" },
  { seatId: "ironmaw", title: "03 Ironmaw", element: "Forge • Outcomes" },
  { seatId: "verdantcoil", title: "04 Verdantcoil", element: "Verdant • Lessons" },
  { seatId: "the-ledger", title: "Hub Shepherd #10", element: "Radar • Watchdog" },
];

const ATLAS_SWATCHES = [
  { name: "Page Canvas", hex: "#0E0B0A" },
  { name: "Masthead", hex: "#17100E" },
  { name: "Inspector", hex: "#1C1512" },
  { name: "Atlas Card", hex: "#211813" },
  { name: "Ledger Fill", hex: "#392819" },
  { name: "Heading Cream", hex: "#FFF0D4" },
  { name: "Body Parchment", hex: "#C4B39F" },
  { name: "Ledger Gold", hex: "#E0B978" },
  { name: "Aether Cyan", hex: "#6DBFD9" },
];

const SEAT_FILTER_OPTIONS: Array<{ id: SeatFilter; label: string }> = [
  { id: "all", label: "All Seats (15)" },
  { id: "emberwatch", label: "01 Signals • Emberwatch" },
  { id: "aetherwing", label: "02 Priorities • Aetherwing" },
  { id: "ironmaw", label: "03 Outcomes • Ironmaw" },
  { id: "verdantcoil", label: "04 Lessons • Verdantcoil" },
  { id: "the-ledger", label: "Hub • Shepherd #10" },
];

function formatUsdCompact(usd: number): string {
  if (usd >= 1e6) return `$${(usd / 1e6).toFixed(2)}M`;
  return `$${Math.round(usd / 1000)}K`;
}

function getStatusPillClass(status: string): string {
  if (status === "Forged") return "is-success";
  if (status === "Anchored") return "is-action";
  return "is-warning";
}

function matchesStatusFilter(entry: MasterDragonRosterCard, filter: RosterStatusFilter): boolean {
  if (filter === "all") return true;
  if (filter === "Forged") return entry.status === "Forged";
  if (filter === "Anchored") return entry.status === "Anchored";
  return entry.status !== "Forged" && entry.status !== "Anchored";
}

function renderTrainerCrestSvg(elementKind: DragonElementKind): JSX.Element {
  const strokeMap: Record<DragonElementKind, string> = {
    fire: "#E5A16F",
    aether: "#99D8EB",
    forge: "#E0B978",
    verdant: "#ACC88C",
    shepherd: "#6DBFD9",
  };
  const accent = strokeMap[elementKind];

  if (elementKind === "fire") {
    return (
      <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
        <circle cx="20" cy="20" r="16" fill="none" stroke={accent} strokeWidth="1.4" opacity="0.65" />
        <path
          d="M20 7 C25 14, 28 19, 25 26 C23 30, 17 30, 15 26 C12 20, 16 14, 20 7 Z"
          fill="none"
          stroke="#FFF0D4"
          strokeWidth="1.6"
        />
        <circle cx="20" cy="23" r="3" fill={accent} />
      </svg>
    );
  }
  if (elementKind === "forge") {
    return (
      <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
        <polygon
          points="20,4 34,12 34,28 20,36 6,28 6,12"
          fill="none"
          stroke={accent}
          strokeWidth="1.5"
        />
        <path d="M12 20 H28 M20 12 V28" stroke="#FFF0D4" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
      <ellipse cx="20" cy="20" rx="16" ry="9" fill="none" stroke={accent} strokeWidth="1.4" />
      <ellipse
        cx="20"
        cy="20"
        rx="16"
        ry="9"
        transform="rotate(60 20 20)"
        fill="none"
        stroke="#FFF0D4"
        strokeWidth="1.2"
        opacity="0.7"
      />
      <circle cx="20" cy="20" r="3.2" fill={accent} />
    </svg>
  );
}

export function HackathonOverviewPage({
  activeBridgeId,
  scenario,
  ledgerMode,
  onLaunchSimulator,
}: HackathonOverviewPageProps): JSX.Element {
  const [labReaction, setLabReaction] = useState<DragonReactionState>("awakening");
  const [seatFilter, setSeatFilter] = useState<SeatFilter>("all");
  const [statusFilter, setStatusFilter] = useState<RosterStatusFilter>("all");
  const [rosterQuery, setRosterQuery] = useState<string>("");
  const [failedPortraits, setFailedPortraits] = useState<Record<string, boolean>>({});

  const activeBridgeLabel = BRIDGE_SHORT_LABELS[activeBridgeId] ?? activeBridgeId;

  const filteredRoster = useMemo(() => {
    const q = rosterQuery.trim().toLowerCase();
    return MASTER_DRAGON_ROSTER_15.filter((entry) => {
      if (seatFilter !== "all" && entry.seatAnchorId !== seatFilter) return false;
      if (!matchesStatusFilter(entry, statusFilter)) return false;
      if (!q) return true;
      const haystack = [
        `#${entry.rosterNumber}`,
        entry.name,
        entry.title,
        entry.mentorOrCreator,
        entry.diagnosticQuestion,
        entry.failureModeHunted,
        entry.seatAnchorLabel,
        ...entry.mappedDsmNodes,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [seatFilter, statusFilter, rosterQuery]);

  const activeReactionMeta =
    REACTION_LAB_OPTIONS.find((opt) => opt.state === labReaction) ?? REACTION_LAB_OPTIONS[0];

  const relationshipEntries = Object.entries(dragonTopology.dsmTethers.relationshipTypes);

  return (
    <div className="overview-page">
      {/* Sticky Overview Header & Section Jump-Bar */}
      <header className="overview-sticky-header" role="banner">
        <div className="overview-header-inner">
          <div className="overview-brand">
            <img src={LEDGER_STAR_URL} alt="The Ledger Star" className="overview-brand-star" />
            <div className="overview-brand-copy">
              <span className="overview-brand-kicker">
                Committee &amp; Architecture Review • H.R. 8870 + FHWA SNBI
              </span>
              <h1 className="overview-brand-title">
                Flight of Dragons v1.2 — Committee &amp; Architecture Overview
              </h1>
            </div>
          </div>

          <div className="overview-header-actions">
            <span className="overview-context-pill">
              <Icon href={svgCompass} />
              {activeBridgeLabel} • Scenario {scenario} •{" "}
              {ledgerMode === "firebase" ? "Firebase Blaze" : "Local Seeded Ledger"}
            </span>
            <Button
              variant="contained"
              className="overview-launch-cta"
              onClick={() => onLaunchSimulator()}
            >
              <Icon href={svg3D} />
              Launch Live 3D Simulator
              <Icon href={svgArrowRight} />
            </Button>
          </div>
        </div>

        <nav className="overview-jump-nav" aria-label="Overview sections">
          <div className="overview-jump-track">
            {JUMP_SECTIONS.map((sec) => (
              <a key={sec.id} href={`#${sec.id}`} className="overview-jump-link">
                <span className="overview-jump-num">{sec.num}</span>
                <span>{sec.label}</span>
              </a>
            ))}
          </div>
        </nav>
      </header>

      <main className="overview-main">
        {/* =================================================================
            SECTION 01 — Features & User Journey Breakdown
           ================================================================= */}
        <section id="overview-s01" className="overview-section" aria-labelledby="s01-heading">
          <div className="overview-section-head">
            <div>
              <span className="overview-section-kicker">
                <Icon href={svgCompass} /> Section 01 • Thesis &amp; User Journey
              </span>
              <h2 id="s01-heading" className="overview-section-title">
                Features &amp; User Journey Breakdown
              </h2>
            </div>
            <span className="overview-mono-tag">Information Age → Imagination Age</span>
          </div>

          <div className="overview-thesis-grid">
            <article className="overview-card">
              <h3 className="overview-card-title">
                Why Infrastructure Needs the Imagination Age
              </h3>
              <p className="overview-body-copy">
                AEC and public bridge programming currently move in rigid, one-way channels —{" "}
                <strong>Owner → Designer → GC → Trade → Field</strong> — trapping critical signals
                in spreadsheets, GIS layers, and CAD silos. Agencies do not lack raw inspection data
                or federal funding; Poor-rated bridges stall because siloed decisions drift past
                their last responsible moment.
              </p>
              <p className="overview-body-copy">
                <strong>Flight of Dragons</strong> restores human flow state by organizing AI
                companions, structural telemetry, and MicroStation CAD actions around{" "}
                <strong>Circular Information Flow</strong>:{" "}
                <span className="overview-mono-tag">
                  01 Signals → 02 Priorities → 03 Outcomes → 04 Lessons
                </span>
                .
              </p>
            </article>

            <article className="overview-card">
              <h3 className="overview-card-title">The Five Rights of Project Flow</h3>
              <ol className="overview-five-rights">
                {FIVE_RIGHTS.map((text, idx) => (
                  <li key={text}>
                    <span className="overview-right-num">0{idx + 1}</span>
                    <span>{text}</span>
                  </li>
                ))}
              </ol>
            </article>
          </div>

          <div className="overview-flow-strip" aria-label="Circular Information Flow">
            {CIRCULAR_FLOW_STAGES.map((stage) => (
              <div key={stage.seatId} className="overview-flow-step">
                <div className="overview-flow-step-head">
                  <span className="overview-flow-badge">
                    {stage.num} {stage.label}
                  </span>
                  <span className="overview-mono-tag">{stage.seatName}</span>
                </div>
                <strong style={{ color: "var(--atlas-text-heading)", fontSize: "13px" }}>
                  {stage.role}
                </strong>
                <p className="overview-body-copy" style={{ fontSize: "12.5px" }}>
                  {stage.summary}
                </p>
                <Button
                  variant="outlined"
                  className="overview-btn-secondary"
                  onClick={() => onLaunchSimulator({ dragonId: stage.seatId, tab: "atlas" })}
                >
                  Inspect {stage.seatName}
                  <Icon href={svgArrowRight} />
                </Button>
              </div>
            ))}
          </div>

          <div className="overview-features-grid">
            {FEATURE_CAPABILITIES.map((cap) => (
              <article key={cap.title} className="overview-feature-card">
                <h3 className="overview-feature-title">
                  <Icon href={cap.icon} />
                  <span>{cap.title}</span>
                </h3>
                <p className="overview-body-copy" style={{ fontSize: "12.5px" }}>
                  {cap.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* =================================================================
            SECTION 02 — Data Usage & Verifiable Provenance
           ================================================================= */}
        <section id="overview-s02" className="overview-section" aria-labelledby="s02-heading">
          <div className="overview-section-head">
            <div>
              <span className="overview-section-kicker">
                <Icon href={svgDatabase} /> Section 02 • Verifiable Open Data &amp; Policy
              </span>
              <h2 id="s02-heading" className="overview-section-title">
                Data Usage &amp; Verifiable Provenance
              </h2>
            </div>
            <span className="overview-mono-tag overview-tabular">
              {paPoorBridges.metadata.totalFeatures} GeoJSON Bridges • 4 Hero Candidates
            </span>
          </div>

          <div className="overview-provenance-grid">
            <article className="overview-card">
              <h3 className="overview-card-title">FHWA SNBI + InfoBridge NBE Join Lineage</h3>
              <p className="overview-body-copy">
                Every structural rating, coordinate, load-posting status, and element quantity
                traces to canonical federal open datasets joined deterministically without synthetic
                fabrication:
              </p>
              <ul className="overview-stack-list">
                <li>
                  <code>PA26.geojson</code> — FHWA 2026 SNBI Pennsylvania extract (23,333 highway
                  bridges: <code>BridgeCondClass_BC12</code>, <code>LowestCondRateCode_BC13</code>,
                  <code>PostingStatuses</code>, WGS84 coordinates).
                </li>
                <li>
                  <code>Selected_Bridges_*.txt</code> (1,309 Poor-rated PA bridges) &amp;{" "}
                  <code>NBEExport_*.txt</code> (10,220 NBE element rows parsed with single-quote{" "}
                  <code>quotechar=&quot;&apos;&quot;</code> text qualifiers).
                </li>
                <li>
                  <strong>15-Character Primary Join Key:</strong>{" "}
                  <code>BridgeNo_BID01</code> (= <code>STRUCTURE_NUMBER</code>, e.g.{" "}
                  <code>000000000026334</code>).
                </li>
                <li>
                  <code>pa-poor-bridges-sample.geojson</code> —{" "}
                  <span className="overview-tabular">
                    {paPoorBridges.metadata.totalFeatures}
                  </span>{" "}
                  PA Poor bridges ({paPoorBridges.metadata.shortlistedCount} shortlisted heroes +{" "}
                  {paPoorBridges.metadata.nearbyCount} nearby regional Poor structures) plotted in
                  CesiumJS.
                </li>
              </ul>
            </article>

            <article className="overview-card">
              <h3 className="overview-card-title">CS1–CS4 &amp; Health Index (HI) Math</h3>
              <p className="overview-body-copy">
                Summary ratings hide localized failure. Element-level NBE Condition States (
                <code>CS1</code> Good → <code>CS4</code> Severe) expose masked decay beneath healthy
                driving decks:
              </p>
              <div className="overview-formula-box">
                <div>HI = (100 × CS1 + 67 × CS2 + 33 × CS3 + 0 × CS4) / TotalQty</div>
                <div style={{ marginTop: "6px", color: "var(--atlas-gold)" }}>
                  Ohl St Truss #120 (500 LF): 40% CS2, 20% CS3, 40% CS4 → HI = 33.40
                </div>
                <div style={{ color: "var(--atlas-text-body)" }}>
                  W. Wash St Girder #107: 37% CS4, 62% CS3 (HI = 20.57) under 94% CS1 Deck (HI =
                  98.02)
                </div>
              </div>
              <p className="overview-body-copy" style={{ fontSize: "12.5px" }}>
                On Route 30 By-Pass (<code>000000000009967</code>), a 99% CS1 prestressed concrete
                superstructure masks 44% CS4 RC Columns (#205, HI = 18.33).
              </p>
            </article>
          </div>

          <div className="overview-hr8870-banner">
            <div style={{ flex: "1 1 360px", minWidth: 0 }}>
              <div className="overview-section-kicker" style={{ marginBottom: "4px" }}>
                <Icon href={svgDocumentation} /> Federal Legislative Anchor
              </div>
              <h3 className="overview-card-title">
                H.R. 8870 (119th Congress — BUILD America 250 Act)
              </h3>
              <p className="overview-body-copy" style={{ marginTop: "6px" }}>
                Introduced 05/19/2026 and ordered reported 62–2 on 05/22/2026, reauthorizing
                FY2027–2031 bridge formula funds (~$9.2B/yr) with an expanded{" "}
                <strong>20% off-system bridge set-aside</strong> (80% federal / 20% local split) and{" "}
                <strong>Surface Transportation Accelerator Grant (STAG)</strong> discretionary
                acceleration for municipal, county, and freight corridors.
              </p>
            </div>
            <a
              href="https://www.congress.gov/bill/119th-congress/house-bill/8870"
              target="_blank"
              rel="noopener noreferrer"
              className="overview-ext-link"
            >
              <Icon href={svgLink} />
              Read H.R. 8870 on Congress.gov
            </a>
          </div>

          <div className="overview-bridges-grid">
            {BRIDGE_CANDIDATES.map((b) => {
              const isCurrent = b.bridgeId === activeBridgeId;
              const ccpm = getBridgeCcpm(b);
              const manifestations = getBridgeManifestationMap(b.bridgeId);
              const manifestList = (
                ["emberwatch", "aetherwing", "ironmaw", "verdantcoil", "the-ledger"] as AtlasSelectionId[]
              ).map((seat) => manifestations[seat]);

              return (
                <article
                  key={b.bridgeId}
                  className={`overview-bridge-card ${isCurrent ? "is-active" : ""}`}
                >
                  <div className="overview-bridge-head">
                    <div style={{ minWidth: 0 }}>
                      <span className="overview-mono-tag">
                        {b.bridgeId} • {b.location.county}
                      </span>
                      <h3 className="overview-card-title" style={{ marginTop: "6px" }}>
                        {b.name}
                      </h3>
                    </div>
                    <span
                      className={`overview-relay-pill ${
                        b.policyContext.offSystemBridge ? "is-action" : "is-warning"
                      }`}
                    >
                      {b.policyContext.offSystemBridge ? "20% Off-System + STAG" : "NHS Formula + STAG"}
                    </span>
                  </div>

                  <p className="overview-body-copy" style={{ fontSize: "12.5px" }}>
                    {b.policyContext.politicalDeferralSummary}
                  </p>

                  <div className="overview-bridge-kpis">
                    <div className="overview-kpi-box">
                      <div className="overview-kpi-label">SNBI Lowest / Posting</div>
                      <div className="overview-kpi-val">
                        BC13 {b.snbi.BC13_lowestConditionRating} • &apos;{b.snbi.loadPostingStatus}&apos;
                      </div>
                    </div>
                    <div className="overview-kpi-box">
                      <div className="overview-kpi-label">Traffic / Freight</div>
                      <div className="overview-kpi-val">
                        {b.kpis.utility.averageDailyTraffic.toLocaleString()} ADT ({b.kpis.utility.truckPct}%)
                      </div>
                    </div>
                    <div className="overview-kpi-box">
                      <div className="overview-kpi-label">Rehab vs. Yr-5 Defer</div>
                      <div className="overview-kpi-val">
                        {formatUsdCompact(b.kpis.financing.estimatedRehabCostUsd)} vs{" "}
                        {formatUsdCompact(b.kpis.financing.deferredFailureCostYear5Usd)}
                      </div>
                    </div>
                    <div className="overview-kpi-box">
                      <div className="overview-kpi-label">Local 20% Match / CCPM</div>
                      <div className="overview-kpi-val">
                        {formatUsdCompact(b.kpis.financing.localMatchRehabUsd)} •{" "}
                        {ccpm.scenarioB.bufferConsumedPct}% burn
                      </div>
                    </div>
                  </div>

                  <div>
                    <div
                      className="overview-kpi-label"
                      style={{ marginBottom: "6px", color: "var(--atlas-gold)" }}
                    >
                      Manifested Dragons (Slots 01–04 + Hub)
                    </div>
                    <ul className="overview-manifest-list">
                      {manifestList.map((m) => (
                        <li key={`${b.bridgeId}-${m.seatId}`}>
                          <span>
                            <strong style={{ color: "var(--atlas-text-heading)" }}>
                              #{m.rosterNumber} {m.manifestedName}
                            </strong>
                          </span>
                          <span className="overview-mono-tag" style={{ padding: "1px 6px" }}>
                            {m.seatLabel.split(" • ")[0]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="overview-card-actions">
                    <Button
                      variant="contained"
                      className="overview-btn-primary"
                      onClick={() => onLaunchSimulator({ bridgeId: b.bridgeId })}
                    >
                      <Icon href={svgGlobe} />
                      Open in 3D Simulator
                      <Icon href={svgArrowRight} />
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* =================================================================
            SECTION 03 — Design System & Component Showcase
           ================================================================= */}
        <section id="overview-s03" className="overview-section" aria-labelledby="s03-heading">
          <div className="overview-section-head">
            <div>
              <span className="overview-section-kicker">
                <Icon href={svgStar} /> Section 03 • StrataKit + Figma Atlas Dark + Relay
              </span>
              <h2 id="s03-heading" className="overview-section-title">
                Design System &amp; Interactive Dragon Expression Lab
              </h2>
            </div>
            <span className="overview-mono-tag">StrataKit v1.4 • Zero Forbidden Props</span>
          </div>

          <div className="overview-specimen-grid">
            <article className="overview-card">
              <h3 className="overview-card-title">StrataKit Viewer Shell Landmarks</h3>
              <p className="overview-body-copy">
                Built strictly with <code>@stratakit/foundations</code>,{" "}
                <code>@stratakit/mui</code>, <code>@stratakit/icons</code>, and{" "}
                <code>@mui/material@^9.5.0</code> inside semantic landmarks:
              </p>
              <ul className="overview-stack-list">
                <li>
                  <code>&lt;header&gt;</code> — Masthead with Ledger Star, swipeable 4-bridge
                  selector, Scenario A/B toggle, Zen pill, and Overview switch.
                </li>
                <li>
                  <code>&lt;nav aria-label=&quot;Primary&quot;&gt;</code> — 3-tab switcher (Split
                  Command Stage, Dragon Atlas, DSM Matrix &amp; MCP) + Shepherd #10 status.
                </li>
                <li>
                  <code>&lt;main&gt;</code> — Bounded CesiumJS 3D stage with ResizeObserver camera
                  clamping and confined MUI Backdrop.
                </li>
                <li>
                  <code>&lt;aside&gt;</code> — 3-sub-tab InspectorAside (Decision, Dragon, Tools
                  &amp; Ledger) anchored below a 1-line Next Calm Step prompt.
                </li>
              </ul>
            </article>

            <article className="overview-card">
              <h3 className="overview-card-title">Figma Atlas Dark Palette</h3>
              <div className="overview-swatch-grid">
                {ATLAS_SWATCHES.map((sw) => (
                  <div key={sw.hex} className="overview-swatch">
                    <span
                      className="overview-swatch-chip"
                      style={{ backgroundColor: sw.hex }}
                      aria-hidden="true"
                    />
                    <span className="overview-swatch-name">{sw.name}</span>
                    <span className="overview-swatch-hex">{sw.hex}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="overview-card">
              <h3 className="overview-card-title">Relay Semantics &amp; Accessible Line Styles</h3>
              <p className="overview-body-copy" style={{ fontSize: "12.5px" }}>
                Every DSM dependency status pairs Relay semantic color with a distinct stroke
                pattern so colorblind judges never rely on hue alone:
              </p>
              <div className="overview-tether-specimens">
                {relationshipEntries.map(([key, rel]) => {
                  const dash =
                    rel.lineStyle === "dotted"
                      ? "2 6"
                      : rel.lineStyle === "dashed"
                        ? "8 5"
                        : undefined;
                  const statusIcon =
                    key === "ring_of_fire"
                      ? svgStatusError
                      : key === "risk_feedback"
                        ? svgStatusWarning
                        : key === "resource_flow"
                          ? svgStatusSuccess
                          : svgShield;
                  return (
                    <div key={key} className="overview-tether-row">
                      <div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "12.5px",
                            fontWeight: 600,
                            color: "var(--atlas-text-heading)",
                          }}
                        >
                          <Icon href={statusIcon} />
                          <span>{rel.label}</span>
                        </div>
                        <div className="overview-mono-tag" style={{ marginTop: "3px" }}>
                          {rel.lineStyle} • {rel.hex}
                        </div>
                      </div>
                      <svg width="92" height="18" viewBox="0 0 92 18" aria-hidden="true">
                        {rel.lineStyle === "double" ? (
                          <>
                            <line
                              x1="4"
                              y1="6"
                              x2="88"
                              y2="6"
                              stroke={rel.hex}
                              strokeWidth="2.2"
                            />
                            <line
                              x1="4"
                              y1="12"
                              x2="88"
                              y2="12"
                              stroke={rel.surfaceHex}
                              strokeWidth="2"
                            />
                          </>
                        ) : (
                          <line
                            x1="4"
                            y1="9"
                            x2="88"
                            y2="9"
                            stroke={rel.surfaceHex}
                            strokeWidth="2.5"
                            strokeDasharray={dash}
                            strokeLinecap="round"
                          />
                        )}
                      </svg>
                    </div>
                  );
                })}
              </div>
            </article>
          </div>

          <article className="overview-card">
            <h3 className="overview-card-title">Typography Scale &amp; Dynamic Bounding Rules</h3>
            <div className="overview-provenance-grid">
              <div>
                <div className="overview-kpi-label">Display Serif — Cormorant Garamond</div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "clamp(20px, 2.2vw, 28px)",
                    color: "var(--atlas-text-heading)",
                    textWrap: "balance",
                  }}
                >
                  Good Ancestor 2045 • Logos → Mythos
                </div>
              </div>
              <div>
                <div className="overview-kpi-label">UI Sans — Inter (text-wrap: pretty)</div>
                <p className="overview-body-copy">
                  Fluid <code>clamp()</code> scale anchored to <code>--stratakit-space-*</code>{" "}
                  gutters, <code>min-width: 0</code> flex bounds, and CSS <code>@container</code>{" "}
                  + <code>ResizeObserver</code> HUD clamping.
                </p>
              </div>
              <div>
                <div className="overview-kpi-label">Telemetry Mono — JetBrains Mono (tabular-nums)</div>
                <div
                  className="overview-formula-box"
                  style={{ marginTop: "6px", padding: "8px 10px" }}
                >
                  HI 25.76 | CS4 40% | ADT 30,490 | $4.20M | Burn 34%
                </div>
              </div>
            </div>
          </article>

          {/* Interactive Dragon Expression Lab */}
          <div className="overview-lab-panel">
            <div className="overview-bridge-head" style={{ flexWrap: "wrap" }}>
              <div>
                <span className="overview-section-kicker">
                  <Icon href={svgAISparkle} /> Interactive Dragon Expression Lab
                </span>
                <h3 className="overview-card-title" style={{ marginTop: "4px" }}>
                  Live Elemental Rigs &amp; GPU-Composited Reaction States
                </h3>
              </div>
              <span className="overview-relay-pill is-success">
                transform + opacity only • prefers-reduced-motion safe
              </span>
            </div>

            <div
              className="overview-lab-controls"
              role="group"
              aria-label="Dragon reaction state selector"
            >
              {REACTION_LAB_OPTIONS.map((opt) => (
                <button
                  key={opt.state}
                  type="button"
                  aria-pressed={labReaction === opt.state}
                  className={`overview-lab-btn ${labReaction === opt.state ? "is-active" : ""}`}
                  onClick={() => setLabReaction(opt.state)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <p className="overview-body-copy">
              <strong style={{ color: "var(--atlas-gold)" }}>{activeReactionMeta.label}:</strong>{" "}
              {activeReactionMeta.trigger}
            </p>

            <div className="overview-lab-showcase-grid">
              {SHOWCASE_RIGS.map((rig) => (
                <div key={rig.seatId} className="overview-lab-rig-card">
                  <DragonAvatar
                    seatId={rig.seatId}
                    variant="showcase"
                    reaction={labReaction}
                    selected={labReaction !== "idle"}
                  />
                  <div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "17px",
                        fontWeight: 600,
                        color: "var(--atlas-text-heading)",
                      }}
                    >
                      {rig.title}
                    </div>
                    <div className="overview-mono-tag" style={{ marginTop: "4px" }}>
                      {rig.element}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================================
            SECTION 04 — Complete Master Dragon List (#1-#15 + 4 Seats)
           ================================================================= */}
        <section id="overview-s04" className="overview-section" aria-labelledby="s04-heading">
          <div className="overview-section-head">
            <div>
              <span className="overview-section-kicker">
                <Icon href={svgWorkflow} /> Section 04 • Complete Encyclopedia
              </span>
              <h2 id="s04-heading" className="overview-section-title">
                Complete Master Dragon List (#1–#15) &amp; Constellation Seats
              </h2>
            </div>
            <span className="overview-mono-tag overview-tabular">
              Showing {filteredRoster.length} / {MASTER_DRAGON_ROSTER_15.length} Roster Dragons
            </span>
          </div>

          <div className="overview-roster-controls">
            <div className="overview-filter-row" role="group" aria-label="Filter by Constellation Seat">
              {SEAT_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={seatFilter === opt.id}
                  className={`overview-filter-pill ${seatFilter === opt.id ? "is-active" : ""}`}
                  onClick={() => setSeatFilter(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="overview-filter-row">
              {(
                [
                  { id: "all", label: "All Statuses" },
                  { id: "Forged", label: "Forged" },
                  { id: "Anchored", label: "Anchored" },
                  { id: "Pipeline", label: "Concept / Proposed / Seeded / Inferred" },
                ] as Array<{ id: RosterStatusFilter; label: string }>
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  aria-pressed={statusFilter === st.id}
                  className={`overview-filter-pill ${statusFilter === st.id ? "is-active" : ""}`}
                  onClick={() => setStatusFilter(st.id)}
                >
                  {st.label}
                </button>
              ))}

              <label className="overview-search-wrap">
                <Icon href={svgSearch} />
                <span className="sr-only">Search Master Dragon Roster</span>
                <input
                  type="search"
                  className="overview-search-input"
                  value={rosterQuery}
                  onChange={(e) => setRosterQuery(e.target.value)}
                  placeholder="Search #, dragon name, mentor, failure mode, or DSM node..."
                />
              </label>
            </div>
          </div>

          <div className="overview-roster-grid">
            {filteredRoster.map((entry) => (
              <article key={entry.rosterNumber} className="overview-roster-card">
                <div className="overview-roster-head">
                  <DragonAvatar
                    seatId={entry.seatAnchorId}
                    variant="mini"
                    rosterBadge={`#${entry.rosterNumber}`}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <span className="overview-mono-tag">#{entry.rosterNumber}</span>
                      <span className={`overview-relay-pill ${getStatusPillClass(entry.status)}`}>
                        {entry.status}
                      </span>
                    </div>
                    <h3 className="overview-card-title" style={{ marginTop: "4px" }}>
                      {entry.name}
                    </h3>
                  </div>
                </div>

                <div style={{ fontSize: "12.5px", color: "var(--atlas-gold)", fontWeight: 600 }}>
                  {entry.title}
                </div>

                <div className="overview-chip-wrap">
                  <span className="overview-mono-tag">
                    {SEAT_META[entry.seatAnchorId]?.seatLabel ?? entry.seatAnchorLabel}
                  </span>
                  <span className="overview-mono-tag">Lineage: {entry.mentorOrCreator}</span>
                </div>

                <blockquote className="overview-roster-question">
                  &ldquo;{entry.diagnosticQuestion}&rdquo;
                </blockquote>

                <p className="overview-body-copy" style={{ fontSize: "12.5px" }}>
                  <strong style={{ color: "var(--atlas-text-heading)" }}>
                    Failure Mode Hunted:
                  </strong>{" "}
                  {entry.failureModeHunted}
                </p>

                <div className="overview-chip-wrap">
                  {entry.mappedDsmNodes.map((node) => (
                    <span key={node} className="overview-mono-tag">
                      DSM:{node}
                    </span>
                  ))}
                  {entry.prdRefs.map((prd) => (
                    <span key={prd} className="overview-mono-tag">
                      {prd}
                    </span>
                  ))}
                </div>

                <div className="overview-card-actions">
                  {entry.manifestedBridgeIds.map((bId) => (
                    <button
                      key={`${entry.rosterNumber}-${bId}`}
                      type="button"
                      className="overview-bridge-jump-btn"
                      onClick={() =>
                        onLaunchSimulator({
                          bridgeId: bId,
                          dragonId: entry.seatAnchorId,
                          tab: "atlas",
                        })
                      }
                    >
                      <Icon href={svg3D} />
                      {BRIDGE_SHORT_LABELS[bId] ?? bId}
                      <Icon href={svgArrowRight} />
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* =================================================================
            SECTION 05 — Tech-Stack & Hybrid Cloud-to-CAD Architecture
           ================================================================= */}
        <section id="overview-s05" className="overview-section" aria-labelledby="s05-heading">
          <div className="overview-section-head">
            <div>
              <span className="overview-section-kicker">
                <Icon href={svgCloud} /> Section 05 • End-to-End Architecture
              </span>
              <h2 id="s05-heading" className="overview-section-title">
                Tech-Stack &amp; Hybrid Cloud-to-CAD Architecture
              </h2>
            </div>
            <span className="overview-mono-tag">
              bridge-dragons-hackathon • Zero Client-Side Secrets
            </span>
          </div>

          <div className="overview-arch-svg-wrap" role="img" aria-label="Hybrid Cloud-to-CAD architecture flow diagram">
            <svg className="overview-arch-svg" viewBox="0 0 960 290">
              <defs>
                <marker
                  id="arch-arrow-gold"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#E0B978" />
                </marker>
                <marker
                  id="arch-arrow-cyan"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#6DBFD9" />
                </marker>
              </defs>

              {/* Tier 1: Data & Policy */}
              <rect
                x="18"
                y="42"
                width="196"
                height="204"
                rx="10"
                fill="#1C1512"
                stroke="#6A4932"
                strokeWidth="1.5"
              />
              <text x="34" y="70" fill="#E0B978" fontSize="11" fontWeight="700">
                1. OPEN DATA &amp; POLICY
              </text>
              <text x="34" y="96" fill="#FFF0D4" fontSize="14" fontWeight="700">
                FHWA SNBI + NBE
              </text>
              <text x="34" y="120" fill="#C4B39F" fontSize="11.5">
                PA26.geojson (23,333)
              </text>
              <text x="34" y="140" fill="#C4B39F" fontSize="11.5">
                NBEExport (CS1–CS4, HI)
              </text>
              <text x="34" y="160" fill="#C4B39F" fontSize="11.5">
                44-Bridge GeoJSON Sample
              </text>
              <text x="34" y="186" fill="#92D4E8" fontSize="11.5" fontWeight="600">
                H.R. 8870 BUILD America 250
              </text>
              <text x="34" y="206" fill="#C4B39F" fontSize="11">
                20% Off-System + STAG (80/20)
              </text>

              {/* Tier 2: Web Command Stage */}
              <rect
                x="252"
                y="42"
                width="218"
                height="204"
                rx="10"
                fill="#211813"
                stroke="#6DBFD9"
                strokeWidth="1.6"
              />
              <text x="268" y="70" fill="#6DBFD9" fontSize="11" fontWeight="700">
                2. WEB COMMAND STAGE (web/)
              </text>
              <text x="268" y="96" fill="#FFF0D4" fontSize="14" fontWeight="700">
                StrataKit + CesiumJS 1.148
              </text>
              <text x="268" y="120" fill="#C4B39F" fontSize="11.5">
                React 19 • TS 5.8 • Vite 6
              </text>
              <text x="268" y="140" fill="#C4B39F" fontSize="11.5">
                iTwin Mesh Export 3D Tiles
              </text>
              <text x="268" y="160" fill="#C4B39F" fontSize="11.5">
                Cesium3DTileStyle Filters
              </text>
              <text x="268" y="186" fill="#E0B978" fontSize="11.5" fontWeight="600">
                Two-Layer Dragon Atlas + DSM
              </text>
              <text x="268" y="206" fill="#C4B39F" fontSize="11">
                useDeviceLayout Mobile + Desktop
              </text>

              {/* Tier 3: Firebase Blaze */}
              <rect
                x="508"
                y="42"
                width="212"
                height="204"
                rx="10"
                fill="#392819"
                stroke="#E0B978"
                strokeWidth="1.8"
              />
              <text x="524" y="70" fill="#E0B978" fontSize="11" fontWeight="700">
                3. FIREBASE BLAZE HUB
              </text>
              <text x="524" y="96" fill="#FFF0D4" fontSize="14" fontWeight="700">
                bridge-dragons-hackathon
              </text>
              <text x="524" y="120" fill="#C4B39F" fontSize="11.5">
                Hosting (web/dist + /api rewrites)
              </text>
              <text x="524" y="140" fill="#C4B39F" fontSize="11.5">
                Firestore: The Ledger + mcpJobs
              </text>
              <text x="524" y="160" fill="#C4B39F" fontSize="11.5">
                Fn 2nd Gen: itwinProxy (1h SAS)
              </text>
              <text x="524" y="180" fill="#C4B39F" fontSize="11.5">
                Fn 2nd Gen: dragonOrchestrate
              </text>
              <text x="524" y="206" fill="#ACC88C" fontSize="11" fontWeight="600">
                Local Seeded Ledger Fallback
              </text>

              {/* Tier 4: Local Workstation & MicroStation */}
              <rect
                x="756"
                y="42"
                width="186"
                height="204"
                rx="10"
                fill="#1C1512"
                stroke="#ACC88C"
                strokeWidth="1.6"
              />
              <text x="772" y="70" fill="#ACC88C" fontSize="11" fontWeight="700">
                4. CAD WORKSTATION
              </text>
              <text x="772" y="96" fill="#FFF0D4" fontSize="14" fontWeight="700">
                MicroStation 2026.2+
              </text>
              <text x="772" y="120" fill="#C4B39F" fontSize="11.5">
                local-mcp-bridge/ daemon
              </text>
              <text x="772" y="140" fill="#C4B39F" fontSize="11.5">
                copilot mcpstart (Python)
              </text>
              <text x="772" y="160" fill="#C4B39F" fontSize="11.5">
                DgnFile.DoSaveTo backup
              </text>
              <text x="772" y="186" fill="#FFF2D3" fontSize="11.5" fontWeight="600">
                AUTO_SAVE = False
              </text>
              <text x="772" y="206" fill="#C4B39F" fontSize="11">
                Human Sovereignty Sign-Off
              </text>

              {/* Connectors */}
              <line
                x1="214"
                y1="144"
                x2="248"
                y2="144"
                stroke="#E0B978"
                strokeWidth="2"
                markerEnd="url(#arch-arrow-gold)"
              />
              <line
                x1="470"
                y1="126"
                x2="504"
                y2="126"
                stroke="#6DBFD9"
                strokeWidth="2"
                markerEnd="url(#arch-arrow-cyan)"
              />
              <line
                x1="504"
                y1="164"
                x2="470"
                y2="164"
                stroke="#E0B978"
                strokeWidth="2"
                markerEnd="url(#arch-arrow-gold)"
              />
              <line
                x1="720"
                y1="126"
                x2="752"
                y2="126"
                stroke="#6DBFD9"
                strokeWidth="2"
                markerEnd="url(#arch-arrow-cyan)"
              />
              <line
                x1="752"
                y1="164"
                x2="720"
                y2="164"
                stroke="#E0B978"
                strokeWidth="2"
                markerEnd="url(#arch-arrow-gold)"
              />

              {/* Bottom return loop */}
              <path
                d="M 849 246 L 849 272 L 361 272 L 361 250"
                fill="none"
                stroke="#6DBFD9"
                strokeWidth="1.6"
                strokeDasharray="6 4"
                markerEnd="url(#arch-arrow-cyan)"
              />
              <text x="480" y="266" fill="#A7E2F4" fontSize="11" fontWeight="600">
                Exported DGN / iModel Mesh Export 3D Tiles → CesiumJS Stage
              </text>
            </svg>
          </div>

          <div className="overview-stack-grid">
            <article className="overview-card">
              <div className="overview-section-kicker">
                <Icon href={svgCesium} /> Frontend Stage (web/)
              </div>
              <h3 className="overview-card-title">StrataKit Viewer Shell + CesiumJS</h3>
              <ul className="overview-stack-list">
                <li>React 19, TypeScript 5.8, and Vite 6 bundled cleanly into <code>web/dist</code>.</li>
                <li>
                  <strong>CesiumJS 1.148.1</strong> renders 44 PA Poor markers, 4 bridge archetypes,
                  2026 vs. 2045 watershed/rail corridors, and <code>Cesium3DTileset</code> via iTwin
                  Mesh Export.
                </li>
                <li>
                  Dynamic <code>Cesium3DTileStyle</code> expressions and <code>useDeviceLayout</code>{" "}
                  choreography adapt seamlessly across desktop and mobile.
                </li>
              </ul>
            </article>

            <article className="overview-card">
              <div className="overview-section-kicker">
                <Icon href={svgITwin} /> Cloud Control Plane (functions/)
              </div>
              <h3 className="overview-card-title">bridge-dragons-hackathon Firebase Blaze</h3>
              <ul className="overview-stack-list">
                <li>
                  <strong>Firebase Hosting</strong> serves the SPA and rewrites{" "}
                  <code>/api/itwin/**</code> and <code>/api/dragon/**</code>.
                </li>
                <li>
                  <strong>Cloud Firestore</strong> syncs <code>bridges/&#123;bridgeId&#125;/ledger</code>{" "}
                  (<code>The Ledger</code>) and <code>mcpJobs</code>, with seamless{" "}
                  <code>Local Seeded Ledger</code> offline fallback.
                </li>
                <li>
                  <strong>Cloud Functions 2nd Gen (nodejs22)</strong>: <code>itwinProxy</code>{" "}
                  handles OAuth <code>client_credentials</code> &amp; 1-hr Mesh Export SAS renewal;{" "}
                  <code>dragonOrchestrate</code> runs Gemini + deterministic SNBI fallback;{" "}
                  <strong>Firebase Storage</strong> holds <code>assets/**</code> and <code>models/**</code>.
                </li>
              </ul>
            </article>

            <article className="overview-card">
              <div className="overview-section-kicker">
                <Icon href={svgMCPServer} /> CAD Bridge (local-mcp-bridge/)
              </div>
              <h3 className="overview-card-title">Windows MicroStation 2026.2+ MCP</h3>
              <ul className="overview-stack-list">
                <li>
                  <code>bridge-daemon.mjs</code> watches Firestore <code>mcpJobs</code> across all 4
                  bridges (<code>--all-bridges</code>) with <code>--dry-run --once</code> fallback.
                </li>
                <li>
                  Drives MicroStation <code>2026.2+</code> MCP (<code>copilot mcpstart</code>) using
                  parameterized Python (<code>mstn_ohl_street_rehab.py</code>).
                </li>
                <li>
                  Enforces <code>AUTO_SAVE = False</code>, mandatory <code>DgnFile.DoSaveTo</code>{" "}
                  backup, undoable <code>ITxnManager</code> transactions, and{" "}
                  <code>awaiting_human_review</code> human approval gates.
                </li>
              </ul>
            </article>
          </div>
        </section>

        {/* =================================================================
            SECTION 06 — The Team & The Dragon Trainers
           ================================================================= */}
        <section id="overview-s06" className="overview-section" aria-labelledby="s06-heading">
          <div className="overview-section-head">
            <div>
              <span className="overview-section-kicker">
                <Icon href={svgUsers} /> Section 06 • Builders &amp; Lineage
              </span>
              <h2 id="s06-heading" className="overview-section-title">
                The Team &amp; The Dragon Trainers
              </h2>
            </div>
            <span className="overview-mono-tag">Tier A Core Team • Tier B Dragon Trainers</span>
          </div>

          <h3 className="overview-card-title">Tier A — Core Hackathon Team</h3>
          <div className="overview-team-grid">
            {TEAM_MEMBERS.map((member) => {
              const imgSrc = failedPortraits[member.id]
                ? member.fallbackCrestAsset
                : member.photoAsset;
              const externalUrl = member.linkedinUrl ?? member.linkedinSearchUrl;
              const externalLabel = member.linkedinUrl ? "LinkedIn Profile" : "Find on LinkedIn";

              return (
                <article key={member.id} className="overview-team-card">
                  <div className="overview-team-top">
                    <img
                      src={imgSrc}
                      alt={`${member.name} portrait`}
                      className="overview-team-portrait"
                      style={{ objectPosition: member.objectPosition }}
                      onError={() =>
                        setFailedPortraits((prev) =>
                          prev[member.id] ? prev : { ...prev, [member.id]: true }
                        )
                      }
                    />
                    <div style={{ minWidth: 0 }}>
                      <h4 className="overview-card-title">{member.name}</h4>
                      <div
                        style={{
                          fontSize: "12.5px",
                          color: "var(--atlas-gold)",
                          fontWeight: 600,
                          marginTop: "3px",
                        }}
                      >
                        {member.roleTitle}
                      </div>
                    </div>
                  </div>

                  <div className="overview-chip-wrap">
                    {member.forgedDragons.map((d) => (
                      <span key={d} className="overview-mono-tag">
                        Forged: {d}
                      </span>
                    ))}
                  </div>

                  <div className="overview-team-bio">
                    {member.bioParagraphs.map((paragraph, idx) => (
                      <p key={idx} className="overview-body-copy" style={{ fontSize: "12.5px" }}>
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  <div className="overview-card-actions">
                    <Button
                      variant="contained"
                      className="overview-btn-primary"
                      onClick={() =>
                        onLaunchSimulator({
                          bridgeId: member.deepLinkBridgeId,
                          dragonId: member.deepLinkDragonId,
                          tab: "atlas",
                        })
                      }
                    >
                      <Icon href={svg3D} />
                      Inspect Forged Dragon
                    </Button>
                    {externalUrl && (
                      <a
                        href={externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="overview-ext-link"
                      >
                        <Icon href={svgLink} />
                        {externalLabel}
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Flight Contributors Callout */}
          <div className="overview-contributor-callout">
            <div style={{ flex: "1 1 340px", minWidth: 0 }}>
              <div className="overview-section-kicker" style={{ marginBottom: "4px" }}>
                <Icon href={svgUser} /> Flight Contributors Callout
              </div>
              <h4 className="overview-card-title">
                {FLIGHT_CONTRIBUTOR_CREDIT.name} — {FLIGHT_CONTRIBUTOR_CREDIT.forgedDragon}
              </h4>
              <div
                style={{
                  fontSize: "12.5px",
                  color: "var(--atlas-gold)",
                  fontWeight: 600,
                  marginTop: "3px",
                }}
              >
                {FLIGHT_CONTRIBUTOR_CREDIT.roleTitle}
              </div>
              <p className="overview-body-copy" style={{ marginTop: "8px" }}>
                {FLIGHT_CONTRIBUTOR_CREDIT.summary}
              </p>
            </div>
            <Button
              variant="contained"
              className="overview-btn-primary"
              onClick={() =>
                onLaunchSimulator({
                  bridgeId: FLIGHT_CONTRIBUTOR_CREDIT.deepLinkBridgeId,
                  dragonId: FLIGHT_CONTRIBUTOR_CREDIT.deepLinkDragonId,
                  tab: "atlas",
                })
              }
            >
              <Icon href={svgTemperature} />
              Inspect Shepherd #10 Hub
              <Icon href={svgArrowRight} />
            </Button>
          </div>

          <Divider />

          <h3 className="overview-card-title">Tier B — The Dragon Trainers Showcase</h3>
          <div className="overview-trainers-grid">
            {DRAGON_TRAINERS.map((trainer) => (
              <article key={trainer.id} className="overview-trainer-card">
                <div className="overview-team-top">
                  <span className="overview-trainer-crest">
                    {renderTrainerCrestSvg(trainer.elementKind)}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <h4 className="overview-card-title">{trainer.name}</h4>
                    <div style={{ fontSize: "12px", color: "var(--atlas-gold)", fontWeight: 600 }}>
                      {trainer.title}
                    </div>
                  </div>
                </div>

                <div className="overview-chip-wrap">
                  {trainer.trainedDragons.map((td) => (
                    <span key={td} className="overview-mono-tag">
                      {td}
                    </span>
                  ))}
                </div>

                <p className="overview-body-copy" style={{ fontSize: "12.5px" }}>
                  {trainer.lineageSummary}
                </p>

                <div className="overview-card-actions">
                  <Button
                    variant="outlined"
                    className="overview-btn-secondary"
                    onClick={() =>
                      onLaunchSimulator({
                        bridgeId: trainer.deepLinkBridgeId,
                        dragonId: trainer.deepLinkDragonId,
                        tab: "atlas",
                      })
                    }
                  >
                    <Icon href={svg3D} />
                    See in Simulator
                  </Button>
                  <a
                    href={trainer.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="overview-ext-link"
                  >
                    <Icon href={svgLink} />
                    LinkedIn Profile
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Closing Return CTA */}
        <footer className="overview-footer-cta">
          <div style={{ minWidth: 0 }}>
            <div className="overview-section-kicker">Ready for Live Judging</div>
            <h2 className="overview-card-title" style={{ marginTop: "4px" }}>
              Return to the Live 3D CesiumJS + StrataKit Command Stage
            </h2>
            <p className="overview-body-copy" style={{ marginTop: "4px" }}>
              Switch across all 4 PA bridges, toggle Scenario A vs. H.R. 8870 Scenario B, test
              Toolsmith queries, and sign off MicroStation MCP jobs.
            </p>
          </div>
          <Button
            variant="contained"
            className="overview-launch-cta"
            onClick={() => onLaunchSimulator()}
          >
            <Icon href={svg3D} />
            Launch Live 3D Simulator
            <Icon href={svgArrowRight} />
          </Button>
        </footer>
      </main>
    </div>
  );
}
