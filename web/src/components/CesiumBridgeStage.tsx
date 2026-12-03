import { useEffect, useRef, useState } from "react";
import * as Cesium from "cesium";
import { Backdrop, CircularProgress } from "@mui/material";
import { Icon } from "@stratakit/mui";
import { svgReCenter } from "@stratakit/icons/re-center";
import { svgWarning } from "@stratakit/icons/warning";
import { svgStatusSuccess } from "@stratakit/icons/status-success";
import type {
  BridgeCandidate,
  CameraPreset,
  PoorBridgeFeatureProperties,
  PoorBridgesGeoJson,
  ScenarioMode,
  SnbiElement,
  ToolsmithFilterState,
  WorldBuilderLens,
} from "../types";

interface CesiumBridgeStageProps {
  activeBridge: BridgeCandidate;
  poorBridges: PoorBridgesGeoJson;
  scenario: ScenarioMode;
  selectedElementId: string | null;
  toolsmith: ToolsmithFilterState;
  cameraPreset: CameraPreset;
  onSelectElement: (elementId: string | null) => void;
  onChangeCameraPreset: (preset: CameraPreset) => void;
  onSelectRemoteBridge: (bridge: PoorBridgeFeatureProperties) => void;
  onLoadingChange?: (loading: boolean) => void;
  itwinTilesetUrl?: string | null;
  worldBuilderLens?: WorldBuilderLens;
  isMobile?: boolean;
  onOpenInspector?: () => void;
}

interface TaggedBridgeEntity {
  entity: Cesium.Entity;
  elementId: string;
  cs4Pct: number;
  cs3Pct: number;
  healthIndex: number;
  isRehabOnly?: boolean;
}

type CorridorRibbonRole = "primary" | "secondary" | "edge";

interface TaggedCorridorEntity {
  entity: Cesium.Entity;
  role: CorridorRibbonRole;
  corridorType: WorldBuilderLens["corridorType"];
}

interface TaggedRemoteEntity {
  entity: Cesium.Entity;
  props: PoorBridgeFeatureProperties;
  lon: number;
  lat: number;
}

interface CorridorDescriptor {
  corridorName: string;
  corridorType: WorldBuilderLens["corridorType"];
  status2026: string;
  status2045: string;
}

const SCOUR_ELEMENT_IDS = new Set(["213", "205", "234"]);
const THERMAL_ELEMENT_IDS = new Set(["313", "302", "306"]);
const WATERWAY_CORRIDOR_REGEX =
  /\b(river|creek|run|trib|reservoir|branch|shenango r|montour r)\b/i;

function resolveCorridorDescriptor(
  bridge: BridgeCandidate,
  lens?: WorldBuilderLens
): CorridorDescriptor {
  const fallbackById: Record<string, CorridorDescriptor> = {
    "000000000026334": {
      corridorName: "Shenango River",
      corridorType: "waterway",
      status2026: "Boating closed (2025); Scour MO-T",
      status2045: "+2.9°C river & truss spine open",
    },
    "000000000002394": {
      corridorName: "CSX RR & Bike Trail",
      corridorType: "rail-trail",
      status2026: "Vehicle & ped closed; rail conflict",
      status2045: "Multimodal arch, trail & rail open",
    },
    "000000000022452": {
      corridorName: "NCIR / ISS Railroad",
      corridorType: "rail",
      status2026: "PP-T posted over active rail",
      status2045: "Off-system & rail parity restored",
    },
    "000000000009967": {
      corridorName: "West Br. Brandywine Creek",
      corridorType: "creek",
      status2026: "PO posted; Scour MI-T & #205 decay",
      status2045: "+2.9°C creek & freight corridor safe",
    },
  };

  const base = fallbackById[bridge.bridgeId] ?? {
    corridorName:
      bridge.kpis.utility.featureIntersected ?? bridge.location.corridor ?? "Corridor",
    corridorType:
      bridge.snbi.channelRating !== null && bridge.snbi.channelRating !== undefined
        ? "waterway"
        : "rail",
    status2026: `Posted '${bridge.snbi.loadPostingStatus}'`,
    status2045: `Restored Rating ${bridge.kpis.need.projectedYear5RatingIfRehabbed}`,
  };

  if (!lens) return base;
  return {
    corridorName: lens.corridorName || base.corridorName,
    corridorType: lens.corridorType || base.corridorType,
    status2026: base.status2026,
    status2045: base.status2045,
  };
}

function getCorridorStyle(
  role: CorridorRibbonRole,
  corridorType: WorldBuilderLens["corridorType"],
  scenario: ScenarioMode,
  watershedThermalActive: boolean
): { fill: Cesium.Color; outline: Cesium.Color } {
  const isWater = corridorType === "waterway" || corridorType === "creek";

  if (scenario === "B") {
    const fillHex =
      role === "secondary"
        ? "#ACC88C"
        : role === "edge"
          ? "#92D4E8"
          : isWater
            ? "#6DBFD9"
            : "#146147";
    const outlineHex = isWater ? "#A7E2F4" : "#ACC88C";
    return {
      fill: Cesium.Color.fromCssColorString(fillHex).withAlpha(
        role === "primary" ? 0.56 : 0.72
      ),
      outline: Cesium.Color.fromCssColorString(outlineHex).withAlpha(0.75),
    };
  }

  // Scenario A: 2026 hazard / closure / thermal stress
  const fillHex =
    role === "secondary"
      ? "#AC2646"
      : role === "edge"
        ? watershedThermalActive
          ? "#AC2646"
          : "#E0B978"
        : isWater
          ? "#AC2646"
          : "#E5A16F";
  const outlineHex = watershedThermalActive && isWater ? "#FFF2D3" : "#E5A16F";
  return {
    fill: Cesium.Color.fromCssColorString(fillHex).withAlpha(
      role === "primary" ? (watershedThermalActive ? 0.58 : 0.46) : 0.68
    ),
    outline: Cesium.Color.fromCssColorString(outlineHex).withAlpha(0.75),
  };
}

function computeOrientedBoxPlacement(
  enuMatrix4: Cesium.Matrix4,
  enuMatrix3: Cesium.Matrix3,
  toLocalEnu: (x: number, y: number, z: number) => Cesium.Cartesian3,
  a: [number, number, number],
  b: [number, number, number]
): { position: Cesium.Cartesian3; orientation: Cesium.Quaternion; length: number } | null {
  const p1 = toLocalEnu(a[0], a[1], a[2]);
  const p2 = toLocalEnu(b[0], b[1], b[2]);
  const diff = Cesium.Cartesian3.subtract(p2, p1, new Cesium.Cartesian3());
  const length = Cesium.Cartesian3.magnitude(diff);
  if (length < 0.01) return null;

  const midLocal = Cesium.Cartesian3.midpoint(p1, p2, new Cesium.Cartesian3());
  const position = Cesium.Matrix4.multiplyByPoint(
    enuMatrix4,
    midLocal,
    new Cesium.Cartesian3()
  );

  const xAxis = Cesium.Cartesian3.normalize(diff, new Cesium.Cartesian3());
  const refUp =
    Math.abs(Cesium.Cartesian3.dot(xAxis, Cesium.Cartesian3.UNIT_Z)) > 0.94
      ? Cesium.Cartesian3.UNIT_Y
      : Cesium.Cartesian3.UNIT_Z;
  const yAxis = Cesium.Cartesian3.normalize(
    Cesium.Cartesian3.cross(refUp, xAxis, new Cesium.Cartesian3()),
    new Cesium.Cartesian3()
  );
  const zAxis = Cesium.Cartesian3.normalize(
    Cesium.Cartesian3.cross(xAxis, yAxis, new Cesium.Cartesian3()),
    new Cesium.Cartesian3()
  );

  const localRot = new Cesium.Matrix3(
    xAxis.x,
    yAxis.x,
    zAxis.x,
    xAxis.y,
    yAxis.y,
    zAxis.y,
    xAxis.z,
    yAxis.z,
    zAxis.z
  );
  const worldRot = Cesium.Matrix3.multiply(enuMatrix3, localRot, new Cesium.Matrix3());
  const orientation = Cesium.Quaternion.fromRotationMatrix(worldRot);

  return { position, orientation, length };
}

function matchesCustomQueryElement(
  item: Pick<TaggedBridgeEntity, "elementId" | "cs4Pct" | "cs3Pct" | "healthIndex">,
  toolsmith: ToolsmithFilterState
): { hasFilter: boolean; matched: boolean; isScour: boolean; isThermal: boolean } {
  const q = toolsmith.customQuery;
  const thermalActive = Boolean(
    toolsmith.watershedThermalStress || q?.showWatershedThermalStress
  );
  const isScour = SCOUR_ELEMENT_IDS.has(item.elementId);
  const isThermal = THERMAL_ELEMENT_IDS.has(item.elementId);

  const hasCustomThresholds = Boolean(
    q &&
      (q.minCs4Pct !== undefined ||
        q.minCs3Pct !== undefined ||
        q.maxHi !== undefined ||
        (q.elementIds && q.elementIds.length > 0))
  );
  const hasFilter = Boolean(
    toolsmith.isolateCs4Critical || thermalActive || hasCustomThresholds
  );

  if (!hasFilter) {
    return { hasFilter: false, matched: true, isScour, isThermal };
  }

  let matched = false;

  if (toolsmith.isolateCs4Critical) {
    if (
      item.cs4Pct >= 20 ||
      (item.cs4Pct === 0 && item.cs3Pct >= 95 && item.elementId === "313")
    ) {
      matched = true;
    }
  }

  if (thermalActive && (isScour || isThermal)) {
    matched = true;
  }

  if (q && hasCustomThresholds) {
    if (q.elementIds && q.elementIds.length > 0) {
      if (q.elementIds.includes(item.elementId)) {
        matched = true;
      }
    } else {
      if (q.minCs4Pct !== undefined && item.cs4Pct >= q.minCs4Pct) matched = true;
      if (q.minCs3Pct !== undefined && item.cs3Pct >= q.minCs3Pct) matched = true;
      if (q.maxHi !== undefined && item.healthIndex <= q.maxHi) matched = true;
    }
  }

  return { hasFilter: true, matched, isScour, isThermal };
}

function getElementColor(
  item: {
    elementId: string;
    cs4Pct: number;
    cs3Pct: number;
    healthIndex: number;
    isRehabOnly?: boolean;
  },
  scenario: ScenarioMode,
  isSelected: boolean,
  toolsmith: ToolsmithFilterState,
  tilesetActive: boolean
): { fill: Cesium.Color; outline: Cesium.Color; visible: boolean } {
  if (tilesetActive) {
    return {
      fill: Cesium.Color.TRANSPARENT,
      outline: Cesium.Color.TRANSPARENT,
      visible: false,
    };
  }

  if (item.isRehabOnly) {
    const showRehab =
      scenario === "B" ||
      toolsmith.previewRehabGeometry ||
      Boolean(toolsmith.customQuery?.showRehabOverlay);
    return {
      fill: Cesium.Color.fromCssColorString(isSelected ? "#A7E2F4" : "#6DBFD9").withAlpha(
        0.92
      ),
      outline: Cesium.Color.fromCssColorString("#FFF0D4"),
      visible: showRehab,
    };
  }

  const evalResult = matchesCustomQueryElement(item, toolsmith);
  const thermalActive = Boolean(
    toolsmith.watershedThermalStress || toolsmith.customQuery?.showWatershedThermalStress
  );
  const isCriticalCs4 =
    item.cs4Pct >= 20 ||
    (item.cs4Pct === 0 && item.cs3Pct >= 95 && item.elementId === "313");
  const dimmedByFilter = evalResult.hasFilter && !evalResult.matched;

  let baseHex = "#8A6546";
  if (thermalActive && evalResult.isThermal) {
    baseHex = scenario === "B" ? "#E5A16F" : "#AC2646";
  } else if (thermalActive && evalResult.isScour) {
    baseHex = scenario === "B" ? "#6DBFD9" : "#E0B978";
  } else if (scenario === "B") {
    baseHex = item.cs4Pct >= 10 || item.cs3Pct >= 50 ? "#6DBFD9" : "#ACC88C";
  } else if (item.cs4Pct >= 20) {
    baseHex = "#AC2646";
  } else if (item.cs4Pct > 0 || item.cs3Pct >= 40) {
    baseHex = "#E5A16F";
  } else if (item.cs3Pct > 0) {
    baseHex = "#E0B978";
  } else {
    baseHex = "#8CA884";
  }

  if (isSelected) {
    baseHex = "#A7E2F4";
  }

  const alpha = dimmedByFilter ? 0.14 : isSelected ? 0.98 : 0.9;
  const outlineHex = isSelected
    ? "#FFF0D4"
    : dimmedByFilter
      ? "#392819"
      : thermalActive && evalResult.isScour
        ? "#6DBFD9"
        : thermalActive && evalResult.isThermal
          ? "#FFF0D4"
          : scenario === "B"
            ? "#146147"
            : isCriticalCs4
              ? "#211813"
              : "#17100E";

  return {
    fill: Cesium.Color.fromCssColorString(baseHex).withAlpha(alpha),
    outline: Cesium.Color.fromCssColorString(outlineHex).withAlpha(
      dimmedByFilter ? 0.2 : 0.92
    ),
    visible: true,
  };
}

function getRemoteMarkerStyle(
  props: PoorBridgeFeatureProperties,
  scenario: ScenarioMode,
  toolsmith: ToolsmithFilterState,
  isSelectedRemote: boolean
): { pixelSize: number; fill: Cesium.Color; outline: Cesium.Color } {
  const q = toolsmith.customQuery;
  const filterOffSystem = toolsmith.highlightOffSystemPa || Boolean(q?.offSystemOnly);
  const filterMinAdt = q?.minAdt;
  const filterThermal = Boolean(
    toolsmith.watershedThermalStress || q?.showWatershedThermalStress
  );
  const filterSevere = Boolean(
    toolsmith.isolateCs4Critical ||
      q?.minCs4Pct !== undefined ||
      q?.maxHi !== undefined
  );
  const showRehabAccent = Boolean(
    scenario === "B" || toolsmith.previewRehabGeometry || q?.showRehabOverlay
  );

  const hasPortfolioFilter =
    filterOffSystem || filterMinAdt !== undefined || filterThermal || filterSevere;

  const isOff = props.offSystem;
  const isShort = props.isShortlisted;
  const isWaterway = WATERWAY_CORRIDOR_REGEX.test(props.name);
  const isSevere =
    props.lowestRating <= 2 ||
    (props.substructureRating !== null && props.substructureRating <= 4);

  if (!hasPortfolioFilter) {
    const baseHex = isShort
      ? showRehabAccent
        ? "#6DBFD9"
        : "#99D8EB"
      : isOff
        ? "#E0B978"
        : "#8A6546";
    return {
      pixelSize: isSelectedRemote ? 16 : isShort ? 13 : 8,
      fill: Cesium.Color.fromCssColorString(baseHex),
      outline: Cesium.Color.fromCssColorString(
        isSelectedRemote ? "#FFF0D4" : "#0E0B0A"
      ),
    };
  }

  const matchesOff = !filterOffSystem || isOff;
  const matchesAdt = filterMinAdt === undefined || props.adt >= filterMinAdt;
  const matchesThermal =
    !filterThermal ||
    (isWaterway &&
      (props.substructureRating === null || props.substructureRating <= 5)) ||
    props.lowestRating <= 2;
  const matchesSevere = !filterSevere || isSevere;
  const matchesAll = matchesOff && matchesAdt && matchesThermal && matchesSevere;

  if (matchesAll) {
    const matchHex = filterThermal
      ? "#E5A16F"
      : filterSevere && !filterOffSystem && filterMinAdt === undefined
        ? "#AC2646"
        : isShort && showRehabAccent
          ? "#6DBFD9"
          : "#E0B978";
    return {
      pixelSize: isSelectedRemote ? 17 : isShort ? 16 : 13,
      fill: Cesium.Color.fromCssColorString(matchHex).withAlpha(0.98),
      outline: Cesium.Color.fromCssColorString("#FFF0D4"),
    };
  }

  return {
    pixelSize: isSelectedRemote ? 15 : 6,
    fill: Cesium.Color.fromCssColorString("#515D75").withAlpha(0.4),
    outline: Cesium.Color.fromCssColorString(
      isSelectedRemote ? "#FFF0D4" : "#0E0B0A"
    ),
  };
}

function buildSafeTilesetStyle(
  tileset: Cesium.Cesium3DTileset,
  scenario: ScenarioMode,
  toolsmith: ToolsmithFilterState
): Cesium.Cesium3DTileStyle {
  const expr = toolsmith.customQuery?.cesium3dTileStyleExpr?.trim();
  const props = (tileset as unknown as { properties?: Record<string, unknown> })
    .properties;

  if (expr) {
    const referencedProps = Array.from(expr.matchAll(/feature\['([^']+)'\]/g)).map(
      (m) => m[1]
    );
    const missingProp =
      props && referencedProps.length > 0
        ? referencedProps.some((key) => !(key in props))
        : false;

    if (!missingProp) {
      try {
        return new Cesium.Cesium3DTileStyle({
          color: expr,
        });
      } catch {
        // Fall through to safe Scenario A/B constant color
      }
    }
  }

  const fallbackColor =
    toolsmith.watershedThermalStress || toolsmith.customQuery?.showWatershedThermalStress
      ? "color('#E5A16F', 0.92)"
      : scenario === "B" ||
          toolsmith.previewRehabGeometry ||
          toolsmith.customQuery?.showRehabOverlay
        ? "color('#6DBFD9', 0.92)"
        : "color('#AC2646', 0.88)";

  return new Cesium.Cesium3DTileStyle({
    color: {
      conditions: [["true", fallbackColor]],
    },
  });
}

export function CesiumBridgeStage({
  activeBridge,
  poorBridges,
  scenario,
  selectedElementId,
  toolsmith,
  cameraPreset,
  onSelectElement,
  onChangeCameraPreset,
  onSelectRemoteBridge,
  onLoadingChange,
  itwinTilesetUrl,
  worldBuilderLens,
  isMobile = false,
  onOpenInspector,
}: CesiumBridgeStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<Cesium.Viewer | null>(null);
  const hostWidthRef = useRef<number>(
    typeof window !== "undefined" ? window.innerWidth : 1440
  );
  const bridgeEntitiesRef = useRef<TaggedBridgeEntity[]>([]);
  const corridorEntitiesRef = useRef<TaggedCorridorEntity[]>([]);
  const corridorLabelEntityRef = useRef<Cesium.Entity | null>(null);
  const remoteEntitiesRef = useRef<TaggedRemoteEntity[]>([]);
  const tilesetRef = useRef<Cesium.Cesium3DTileset | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [viewerError, setViewerError] = useState<string | null>(null);
  const [tilesetState, setTilesetState] = useState<
    "none" | "loading" | "active" | "fallback"
  >("none");
  const [selectedRemoteBridge, setSelectedRemoteBridge] =
    useState<PoorBridgeFeatureProperties | null>(null);

  const onSelectElementRef = useRef(onSelectElement);
  const onSelectRemoteBridgeRef = useRef(onSelectRemoteBridge);
  const scenarioRef = useRef(scenario);
  const toolsmithRef = useRef(toolsmith);
  const activeBridgeRef = useRef(activeBridge);
  const worldBuilderLensRef = useRef(worldBuilderLens);

  onSelectElementRef.current = onSelectElement;
  onSelectRemoteBridgeRef.current = onSelectRemoteBridge;
  scenarioRef.current = scenario;
  toolsmithRef.current = toolsmith;
  activeBridgeRef.current = activeBridge;
  worldBuilderLensRef.current = worldBuilderLens;

  useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading, onLoadingChange]);

  // Keep Cesium canvas cleanly sized across window resizes and mobile/tab layout switches
  useEffect(() => {
    const hostEl = hostRef.current;
    if (!hostEl) return;

    const syncHostSize = (width: number, height: number) => {
      if (width > 0) {
        hostWidthRef.current = width;
      }
      const viewer = viewerRef.current;
      if (viewer && !viewer.isDestroyed() && width > 0 && height > 0) {
        viewer.resize();
      }
    };

    const initialRect = hostEl.getBoundingClientRect();
    syncHostSize(initialRect.width, initialRect.height);

    if (typeof ResizeObserver === "undefined") {
      const onWinResize = () => {
        const r = hostEl.getBoundingClientRect();
        syncHostSize(r.width, r.height);
      };
      window.addEventListener("resize", onWinResize);
      return () => window.removeEventListener("resize", onWinResize);
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        syncHostSize(entry.contentRect.width, entry.contentRect.height);
      }
    });
    observer.observe(hostEl);
    return () => observer.disconnect();
  }, []);

  // Initialize Cesium Viewer once + PA Poor markers
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let destroyed = false;
    let viewer: Cesium.Viewer | null = null;
    let handler: Cesium.ScreenSpaceEventHandler | null = null;

    const fallbackTimer = window.setTimeout(() => {
      if (!destroyed) setIsLoading(false);
    }, 650);

    try {
      const osmProvider = new Cesium.OpenStreetMapImageryProvider({
        url: "https://tile.openstreetmap.org/",
        maximumLevel: 19,
      });

      viewer = new Cesium.Viewer(el, {
        baseLayer: new Cesium.ImageryLayer(osmProvider),
        terrainProvider: new Cesium.EllipsoidTerrainProvider(),
        animation: false,
        baseLayerPicker: false,
        fullscreenButton: false,
        geocoder: false,
        homeButton: false,
        infoBox: false,
        navigationHelpButton: false,
        sceneModePicker: false,
        selectionIndicator: false,
        timeline: false,
        creditContainer: document.createElement("div"),
      });

      viewer.scene.backgroundColor = Cesium.Color.fromCssColorString("#090D11");
      viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString("#14191F");
      viewer.scene.globe.enableLighting = false;
      viewer.scene.fog.enabled = true;
      viewer.scene.fog.density = 0.00025;

      viewerRef.current = viewer;

      // Add surrounding PA Poor bridges from pa-poor-bridges-sample.geojson
      const remoteList: TaggedRemoteEntity[] = [];
      for (const feat of poorBridges.features) {
        const props = feat.properties;
        const [fLon, fLat] = feat.geometry.coordinates;
        const isShortlisted = props.isShortlisted;
        const isOffSystem = props.offSystem;

        const entity = viewer.entities.add({
          id: `pa-bridge-${props.bridgeId}`,
          name: props.name,
          position: Cesium.Cartesian3.fromDegrees(fLon, fLat, 28),
          properties: {
            kind: "pa-bridge",
            bridgeProps: props,
            lon: fLon,
            lat: fLat,
          },
          point: {
            pixelSize: isShortlisted ? 13 : 8,
            color: Cesium.Color.fromCssColorString(
              isShortlisted ? "#99D8EB" : isOffSystem ? "#E0B978" : "#8A6546"
            ),
            outlineColor: Cesium.Color.fromCssColorString("#0E0B0A"),
            outlineWidth: 2,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          label: isShortlisted
            ? {
                text: `${props.name.split(" over ")[0]} (ADT ${props.adt.toLocaleString()})`,
                font: '600 11px "Inter", sans-serif',
                fillColor: Cesium.Color.fromCssColorString("#FFF0D4"),
                showBackground: true,
                backgroundColor: Cesium.Color.fromCssColorString("#17100E").withAlpha(
                  0.85
                ),
                pixelOffset: new Cesium.Cartesian2(0, -18),
                disableDepthTestDistance: Number.POSITIVE_INFINITY,
              }
            : undefined,
        });
        remoteList.push({ entity, props, lon: fLon, lat: fLat });
      }
      remoteEntitiesRef.current = remoteList;

      // Click & hover picking
      handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
      handler.setInputAction(
        (movement: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
          if (!viewer || viewer.isDestroyed()) return;
          const picked = viewer.scene.pick(movement.position);
          if (Cesium.defined(picked) && picked.id instanceof Cesium.Entity) {
            const props = picked.id.properties;
            const now = Cesium.JulianDate.now();
            const kind = props?.kind?.getValue(now);
            if (kind === "bridge-member") {
              const elId = props?.elementId?.getValue(now) as string;
              setSelectedRemoteBridge(null);
              onSelectElementRef.current(elId);
              return;
            }
            if (kind === "pa-bridge") {
              const bProps = props?.bridgeProps?.getValue(
                now
              ) as PoorBridgeFeatureProperties;
              const fLon = props?.lon?.getValue(now) as number | undefined;
              const fLat = props?.lat?.getValue(now) as number | undefined;
              if (bProps) {
                if (typeof fLon === "number" && typeof fLat === "number") {
                  viewer.camera.flyTo({
                    destination: Cesium.Cartesian3.fromDegrees(
                      fLon - 0.0014,
                      fLat - 0.0017,
                      185
                    ),
                    orientation: {
                      heading: Cesium.Math.toRadians(30),
                      pitch: Cesium.Math.toRadians(-30),
                      roll: 0,
                    },
                    duration: 0.95,
                  });
                }
                setSelectedRemoteBridge(
                  bProps.isShortlisted ? null : bProps
                );
                if (!bProps.isShortlisted) {
                  onSelectElementRef.current(null);
                }
                onSelectRemoteBridgeRef.current(bProps);
              }
            }
          }
        },
        Cesium.ScreenSpaceEventType.LEFT_CLICK
      );

      handler.setInputAction(
        (movement: Cesium.ScreenSpaceEventHandler.MotionEvent) => {
          if (!viewer || viewer.isDestroyed()) return;
          const picked = viewer.scene.pick(movement.endPosition);
          const now = Cesium.JulianDate.now();
          const kind =
            Cesium.defined(picked) && picked.id instanceof Cesium.Entity
              ? picked.id.properties?.kind?.getValue(now)
              : undefined;
          const isPickable = kind === "bridge-member" || kind === "pa-bridge";
          viewer.scene.canvas.style.cursor = isPickable ? "pointer" : "grab";
        },
        Cesium.ScreenSpaceEventType.MOUSE_MOVE
      );

      const removePostRender = viewer.scene.postRender.addEventListener(() => {
        if (!destroyed) {
          setIsLoading(false);
          removePostRender();
        }
      });
    } catch (err) {
      setViewerError(
        err instanceof Error ? err.message : "Failed to initialize CesiumJS viewer."
      );
      setIsLoading(false);
    }

    return () => {
      destroyed = true;
      window.clearTimeout(fallbackTimer);
      handler?.destroy();
      if (viewer && !viewer.isDestroyed()) {
        if (tilesetRef.current && !tilesetRef.current.isDestroyed()) {
          viewer.scene.primitives.remove(tilesetRef.current);
        }
        viewer.destroy();
      }
      tilesetRef.current = null;
      viewerRef.current = null;
      bridgeEntitiesRef.current = [];
      corridorEntitiesRef.current = [];
      corridorLabelEntityRef.current = null;
      remoteEntitiesRef.current = [];
    };
  }, [poorBridges]);

  // Optional iTwin Mesh Export Cesium3DTileset loader with safe procedural fallback
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;

    const url = itwinTilesetUrl?.trim();
    if (!url) {
      if (tilesetRef.current && !tilesetRef.current.isDestroyed()) {
        viewer.scene.primitives.remove(tilesetRef.current);
      }
      tilesetRef.current = null;
      setTilesetState("none");
      return;
    }

    let cancelled = false;
    setTilesetState("loading");

    (async () => {
      try {
        const tileset = await Cesium.Cesium3DTileset.fromUrl(url, {
          maximumScreenSpaceError: 16,
        });
        if (cancelled || viewer.isDestroyed()) {
          if (!tileset.isDestroyed()) {
            tileset.destroy();
          }
          return;
        }
        if (tilesetRef.current && !tilesetRef.current.isDestroyed()) {
          viewer.scene.primitives.remove(tilesetRef.current);
        }
        tileset.style = buildSafeTilesetStyle(
          tileset,
          scenarioRef.current,
          toolsmithRef.current
        );
        tileset.initialTilesLoaded.addEventListener(() => {
          if (!cancelled && !tileset.isDestroyed()) {
            tileset.style = buildSafeTilesetStyle(
              tileset,
              scenarioRef.current,
              toolsmithRef.current
            );
          }
        });
        tileset.tileFailed.addEventListener(() => {
          if (!cancelled) {
            setTilesetState("fallback");
          }
        });
        viewer.scene.primitives.add(tileset);
        tilesetRef.current = tileset;
        setTilesetState("active");
      } catch {
        if (!cancelled) {
          setTilesetState("fallback");
        }
      }
    })();

    return () => {
      cancelled = true;
      if (
        tilesetRef.current &&
        !viewer.isDestroyed() &&
        !tilesetRef.current.isDestroyed()
      ) {
        viewer.scene.primitives.remove(tilesetRef.current);
      }
      tilesetRef.current = null;
    };
  }, [itwinTilesetUrl]);

  // Rebuild tailored 3D procedural bridge geometry + 2026-vs-2045 corridor ribbons when activeBridge changes
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;

    setSelectedRemoteBridge(null);

    for (const prev of bridgeEntitiesRef.current) {
      viewer.entities.remove(prev.entity);
    }
    for (const prevCorridor of corridorEntitiesRef.current) {
      viewer.entities.remove(prevCorridor.entity);
    }
    if (corridorLabelEntityRef.current) {
      viewer.entities.remove(corridorLabelEntityRef.current);
      corridorLabelEntityRef.current = null;
    }
    const pinEntity = viewer.entities.getById("active-bridge-pin");
    if (pinEntity) viewer.entities.remove(pinEntity);
    bridgeEntitiesRef.current = [];
    corridorEntitiesRef.current = [];

    const elementsList: SnbiElement[] =
      activeBridge.elements ?? activeBridge.snbi.elements ?? [];
    const statsById = new Map<string, { cs4: number; cs3: number; hi: number }>();
    for (const el of elementsList) {
      if (el.parentElementId === null) {
        statsById.set(el.elementId, {
          cs4: el.cs4_pct,
          cs3: el.cs3_pct,
          hi: el.healthIndex,
        });
      }
    }

    const { lat, lon } = activeBridge.location;
    const origin = Cesium.Cartesian3.fromDegrees(lon, lat, 0);
    const enuMatrix4 = Cesium.Transforms.eastNorthUpToFixedFrame(origin);
    const enuMatrix3 = Cesium.Matrix4.getMatrix3(enuMatrix4, new Cesium.Matrix3());
    const azimuthMap: Record<string, number> = {
      "000000000026334": 22,
      "000000000002394": 54,
      "000000000022452": 85,
      "000000000009967": 12,
    };
    const bridgeAzimuthRad = Cesium.Math.toRadians(
      azimuthMap[activeBridge.bridgeId] ?? 25
    );
    const cosA = Math.cos(bridgeAzimuthRad);
    const sinA = Math.sin(bridgeAzimuthRad);

    const toLocalEnu = (x: number, y: number, z: number) =>
      new Cesium.Cartesian3(x * cosA - y * sinA, x * sinA + y * cosA, z);

    const toWorld = (x: number, y: number, z: number) =>
      Cesium.Matrix4.multiplyByPoint(
        enuMatrix4,
        toLocalEnu(x, y, z),
        new Cesium.Cartesian3()
      );

    const currentScenario = scenarioRef.current;
    const currentToolsmith = toolsmithRef.current;
    const corridorDesc = resolveCorridorDescriptor(
      activeBridge,
      worldBuilderLensRef.current
    );
    const thermalActive = Boolean(
      currentToolsmith.watershedThermalStress ||
        currentToolsmith.customQuery?.showWatershedThermalStress
    );
    const isTilesetActive = tilesetState === "active";

    const taggedBridge: TaggedBridgeEntity[] = [];
    const taggedCorridor: TaggedCorridorEntity[] = [];

    const addBeam = (
      id: string,
      elementId: string,
      a: [number, number, number],
      b: [number, number, number],
      width: number,
      depth: number,
      isRehabOnly = false
    ) => {
      const placed = computeOrientedBoxPlacement(
        enuMatrix4,
        enuMatrix3,
        toLocalEnu,
        a,
        b
      );
      if (!placed) return;

      const st = statsById.get(elementId) ?? { cs4: 0, cs3: 0, hi: 100 };
      const initStyle = getElementColor(
        {
          elementId,
          cs4Pct: st.cs4,
          cs3Pct: st.cs3,
          healthIndex: st.hi,
          isRehabOnly,
        },
        currentScenario,
        selectedElementId === elementId,
        currentToolsmith,
        isTilesetActive
      );

      const entity = viewer.entities.add({
        id: `m-${activeBridge.bridgeId}-${id}`,
        name: `NBE [${elementId}]`,
        position: placed.position,
        orientation: placed.orientation,
        show: initStyle.visible,
        properties: {
          kind: "bridge-member",
          elementId,
          isRehabOnly,
        },
        box: {
          dimensions: new Cesium.Cartesian3(placed.length, width, depth),
          material: new Cesium.ColorMaterialProperty(initStyle.fill),
          outline: true,
          outlineColor: new Cesium.ConstantProperty(initStyle.outline),
        },
      });

      taggedBridge.push({
        entity,
        elementId,
        cs4Pct: st.cs4,
        cs3Pct: st.cs3,
        healthIndex: st.hi,
        isRehabOnly,
      });
    };

    const addCorridorRibbon = (
      id: string,
      role: CorridorRibbonRole,
      a: [number, number, number],
      b: [number, number, number],
      width: number,
      depth: number
    ) => {
      const placed = computeOrientedBoxPlacement(
        enuMatrix4,
        enuMatrix3,
        toLocalEnu,
        a,
        b
      );
      if (!placed) return;

      const style = getCorridorStyle(
        role,
        corridorDesc.corridorType,
        currentScenario,
        thermalActive
      );

      const entity = viewer.entities.add({
        id: `corridor-${activeBridge.bridgeId}-${id}`,
        name: `${corridorDesc.corridorName} (${role})`,
        position: placed.position,
        orientation: placed.orientation,
        properties: {
          kind: "corridor-ribbon",
          corridorName: corridorDesc.corridorName,
        },
        box: {
          dimensions: new Cesium.Cartesian3(placed.length, width, depth),
          material: new Cesium.ColorMaterialProperty(style.fill),
          outline: true,
          outlineColor: new Cesium.ConstantProperty(style.outline),
        },
      });

      taggedCorridor.push({
        entity,
        role,
        corridorType: corridorDesc.corridorType,
      });
    };

    const arch = activeBridge.structureArchetype;

    if (arch === "thru-truss") {
      // Ohl Street: 2-span Steel Thru Truss (78m) over Shenango River
      const halfLen = 39;
      const trussY = 5.2;
      const deckZ = 4.6;
      const topZ = 11.0;

      addCorridorRibbon("river-main", "primary", [0, -76, 0.22], [0, 76, 0.22], 56, 0.24);
      addCorridorRibbon("river-bank-w", "edge", [-27, -76, 0.34], [-27, 76, 0.34], 3.2, 0.26);
      addCorridorRibbon("river-bank-e", "edge", [27, -76, 0.34], [27, 76, 0.34], 3.2, 0.26);

      addBeam("abut-w", "217", [-halfLen - 1.2, -6.2, 1.8], [-halfLen - 1.2, 6.2, 1.8], 2.6, 5.2);
      addBeam("abut-e", "217", [halfLen + 1.2, -6.2, 1.8], [halfLen + 1.2, 6.2, 1.8], 2.6, 5.2);
      addBeam("pier-c", "213", [0, -6.4, 2.0], [0, 6.4, 2.0], 2.4, 5.4);

      for (const bx of [-halfLen + 0.4, 0, halfLen - 0.4]) {
        for (const by of [-trussY, trussY]) {
          addBeam(`bearing-${bx}-${by}`, "313", [bx - 0.55, by, 4.15], [bx + 0.55, by, 4.15], 0.95, 0.75);
        }
      }

      const panelCount = 12;
      const panelLen = (halfLen * 2) / panelCount;
      for (let i = 0; i <= panelCount; i++) {
        const px = -halfLen + i * panelLen;
        addBeam(`fb-${i}`, "152", [px, -trussY - 0.3, deckZ - 0.35], [px, trussY + 0.3, deckZ - 0.35], 0.48, 0.62);
      }
      for (const sy of [-3.6, -1.8, 0, 1.8, 3.6]) {
        addBeam(`str-1-${sy}`, "113", [-halfLen, sy, deckZ - 0.1], [0, sy, deckZ - 0.1], 0.28, 0.36);
        addBeam(`str-2-${sy}`, "113", [0, sy, deckZ - 0.1], [halfLen, sy, deckZ - 0.1], 0.28, 0.36);
      }
      addBeam("deck-1", "28", [-halfLen, 0, deckZ + 0.18], [-0.2, 0, deckZ + 0.18], 9.4, 0.22);
      addBeam("deck-2", "28", [0.2, 0, deckZ + 0.18], [halfLen, 0, deckZ + 0.18], 9.4, 0.22);

      for (const spanIdx of [0, 1]) {
        const xStart = spanIdx === 0 ? -halfLen : 0;
        const xEnd = spanIdx === 0 ? 0 : halfLen;
        const pLen = (xEnd - xStart) / 6;
        for (const ty of [-trussY, trussY]) {
          addBeam(`cb-${spanIdx}-${ty}`, "120", [xStart, ty, deckZ], [xEnd, ty, deckZ], 0.45, 0.45);
          addBeam(`ct-${spanIdx}-${ty}`, "120", [xStart + pLen, ty, topZ], [xEnd - pLen, ty, topZ], 0.45, 0.45);
          addBeam(`epl-${spanIdx}-${ty}`, "120", [xStart, ty, deckZ], [xStart + pLen, ty, topZ], 0.44, 0.44);
          addBeam(`epr-${spanIdx}-${ty}`, "120", [xEnd, ty, deckZ], [xEnd - pLen, ty, topZ], 0.44, 0.44);
          for (let p = 1; p <= 5; p++) {
            const px = xStart + p * pLen;
            addBeam(`vt-${spanIdx}-${ty}-${p}`, "120", [px, ty, deckZ], [px, ty, topZ], 0.34, 0.34);
            if (p < 5) {
              const nextPx = xStart + (p + 1) * pLen;
              addBeam(
                `dg-${spanIdx}-${ty}-${p}`,
                "120",
                [px, ty, p < 3 ? topZ : deckZ],
                [nextPx, ty, p < 3 ? deckZ : topZ],
                0.28,
                0.28
              );
            }
          }
        }
        for (let p = 1; p <= 5; p++) {
          const px = xStart + p * pLen;
          addBeam(`ps-${spanIdx}-${p}`, "120", [px, -trussY, topZ], [px, trussY, topZ], 0.34, 0.34);
        }
      }
      addBeam("rehab-pier-collar", "213", [0, -6.7, 3.6], [0, 6.7, 3.6], 2.9, 1.35, true);
      for (const ry of [-trussY, trussY]) {
        addBeam(`rehab-g1-${ry}`, "120", [-26, ry, deckZ + 0.5], [-13, ry, deckZ + 0.5], 0.72, 0.72, true);
        addBeam(`rehab-g2-${ry}`, "120", [13, ry, deckZ + 0.5], [26, ry, deckZ + 0.5], 0.72, 0.72, true);
      }
    } else if (arch === "deck-arch") {
      // Blvd of the Allies / Charles Anderson: 3-span Steel Deck Arch over CSX RR & Bike Trail
      const halfLen = 78;
      const deckZ = 18.5;
      const archY = 5.6;

      addCorridorRibbon("csx-rail", "primary", [-10, -96, 0.26], [-10, 96, 0.26], 18, 0.24);
      addCorridorRibbon("bike-trail", "secondary", [16, -96, 0.38], [16, 96, 0.38], 6.5, 0.28);
      addCorridorRibbon("csx-edge", "edge", [-21, -96, 0.34], [-21, 96, 0.34], 1.8, 0.26);

      addBeam("abut-w", "215", [-halfLen - 2, -7.2, 8], [-halfLen - 2, 7.2, 8], 3.8, 16);
      addBeam("abut-e", "215", [halfLen + 2, -7.2, 8], [halfLen + 2, 7.2, 8], 3.8, 16);
      for (const px of [-36, 36]) {
        addBeam(`pier-col-l-${px}`, "234", [px, -5.2, 0], [px, -5.2, 13], 2.2, 2.2);
        addBeam(`pier-col-r-${px}`, "234", [px, 5.2, 0], [px, 5.2, 13], 2.2, 2.2);
        addBeam(`pier-cap-${px}`, "234", [px, -6.8, 13.5], [px, 6.8, 13.5], 2.4, 1.8);
        addBeam(`brg-m-${px}`, "311", [px, -archY, 15], [px, archY, 15], 1.1, 0.9);
      }

      const segments = 12;
      for (let i = 0; i < segments; i++) {
        const x1 = -36 + (72 * i) / segments;
        const x2 = -36 + (72 * (i + 1)) / segments;
        const z1 = 4 + 12.8 * (1 - (x1 / 36) ** 2);
        const z2 = 4 + 12.8 * (1 - (x2 / 36) ** 2);
        for (const ay of [-archY, archY]) {
          addBeam(`arch-rib-${i}-${ay}`, "141", [x1, ay, z1], [x2, ay, z2], 0.72, 0.95);
          addBeam(`spandrel-${i}-${ay}`, "141", [x1, ay, z1], [x1, ay, deckZ - 0.5], 0.42, 0.42);
        }
        addBeam(`arch-fb-${i}`, "152", [x1, -archY, deckZ - 0.4], [x1, archY, deckZ - 0.4], 0.5, 0.65);
      }
      for (const ay of [-archY, archY]) {
        addBeam(`side-w-${ay}`, "141", [-halfLen, ay, deckZ - 0.8], [-36, ay, deckZ - 0.8], 0.7, 1.1);
        addBeam(`side-e-${ay}`, "141", [36, ay, deckZ - 0.8], [halfLen, ay, deckZ - 0.8], 0.7, 1.1);
      }
      addBeam("deck-main", "302", [-halfLen, 0, deckZ + 0.3], [halfLen, 0, deckZ + 0.3], 12.4, 0.5);
      addBeam("brg-fix-w", "313", [-halfLen + 1, -archY, 16.5], [-halfLen + 1, archY, 16.5], 1.1, 0.9);

      for (const ay of [-archY, archY]) {
        addBeam(`rehab-arch-${ay}`, "141", [-18, ay, 14.5], [18, ay, 14.5], 1.0, 1.2, true);
      }
      addBeam("rehab-joint", "302", [-36, -6.5, deckZ + 0.5], [-36, 6.5, deckZ + 0.5], 1.2, 0.6, true);
    } else if (arch === "steel-girder") {
      // West Washington St: 1-span Steel Girder over NCIR / ISS Railroad
      const halfLen = 15;
      const deckZ = 6.2;

      addCorridorRibbon("ncir-bed", "primary", [0, -68, 0.24], [0, 68, 0.24], 20, 0.24);
      addCorridorRibbon("ncir-rail-w", "edge", [-3.2, -68, 0.42], [-3.2, 68, 0.42], 0.95, 0.22);
      addCorridorRibbon("ncir-rail-e", "edge", [3.2, -68, 0.42], [3.2, 68, 0.42], 0.95, 0.22);

      addBeam("abut-w", "107", [-halfLen - 1.2, -6.6, 2.5], [-halfLen - 1.2, 6.6, 2.5], 2.4, 6.2);
      addBeam("abut-e", "107", [halfLen + 1.2, -6.6, 2.5], [halfLen + 1.2, 6.6, 2.5], 2.4, 6.2);
      for (const gy of [-4.5, -1.5, 1.5, 4.5]) {
        addBeam(`girder-${gy}`, "107", [-halfLen, gy, deckZ - 1.1], [halfLen, gy, deckZ - 1.1], 0.45, 1.4);
      }
      for (let i = -3; i <= 3; i++) {
        const fx = i * 4.2;
        addBeam(`fb-${i}`, "152", [fx, -5.2, deckZ - 0.9], [fx, 5.2, deckZ - 0.9], 0.35, 0.7);
      }
      addBeam("joint-w", "306", [-halfLen + 0.4, -5.8, deckZ + 0.15], [-halfLen + 0.4, 5.8, deckZ + 0.15], 0.6, 0.35);
      addBeam("deck-rc", "12", [-halfLen, 0, deckZ + 0.25], [halfLen, 0, deckZ + 0.25], 11.8, 0.38);

      for (const gy of [-4.5, 4.5]) {
        addBeam(`rehab-web-${gy}`, "107", [-halfLen + 2, gy, deckZ - 1.1], [halfLen - 2, gy, deckZ - 1.1], 0.72, 1.65, true);
      }
    } else {
      // Route 30 By-Pass: 4-span Prestressed Concrete Girder over West Br. Brandywine Creek
      const halfLen = 39;
      const deckZ = 10.2;

      addCorridorRibbon("creek-main", "primary", [0, -86, 0.22], [0, 86, 0.22], 32, 0.24);
      addCorridorRibbon("creek-flood-w", "edge", [-24, -86, 0.32], [-24, 86, 0.32], 5.5, 0.24);
      addCorridorRibbon("creek-flood-e", "edge", [24, -86, 0.32], [24, 86, 0.32], 5.5, 0.24);

      for (const px of [-20, 0, 20]) {
        for (const cy of [-4.6, 0, 4.6]) {
          addBeam(`col-${px}-${cy}`, "205", [px, cy, 0], [px, cy, 7.6], 1.25, 1.25);
          addBeam(`rehab-frp-${px}-${cy}`, "205", [px, cy, 0.4], [px, cy, 7.2], 1.65, 1.65, true);
        }
        addBeam(`pcap-${px}`, "234", [px, -6.2, 8.2], [px, 6.2, 8.2], 1.5, 1.3);
        addBeam(`rehab-pcap-${px}`, "234", [px, -6.4, 8.2], [px, 6.4, 8.2], 1.85, 1.6, true);
      }
      for (const gy of [-4.8, -2.4, 0, 2.4, 4.8]) {
        addBeam(`pcg-${gy}`, "109", [-halfLen, gy, deckZ - 0.85], [halfLen, gy, deckZ - 0.85], 0.48, 1.1);
      }
      addBeam("deck-rt30", "12", [-halfLen, 0, deckZ + 0.22], [halfLen, 0, deckZ + 0.22], 12.6, 0.38);
    }

    corridorLabelEntityRef.current = viewer.entities.add({
      id: `corridor-label-${activeBridge.bridgeId}`,
      position: toWorld(0, -34, 1.6),
      label: {
        text: `${corridorDesc.corridorName} • ${
          currentScenario === "A" ? "2026 Deferral" : "2045 Regenerative"
        }`,
        font: '600 10.5px "Inter", sans-serif',
        fillColor: Cesium.Color.fromCssColorString(
          currentScenario === "A" ? "#FDEDF0" : "#E3F6EE"
        ),
        outlineColor: Cesium.Color.fromCssColorString("#0E0B0A"),
        outlineWidth: 2,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        showBackground: true,
        backgroundColor: Cesium.Color.fromCssColorString(
          currentScenario === "A" ? "#AC2646" : "#146147"
        ).withAlpha(0.86),
        backgroundPadding: new Cesium.Cartesian2(6, 4),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
    });

    viewer.entities.add({
      id: "active-bridge-pin",
      position: toWorld(0, 0, arch === "deck-arch" ? 24 : 15),
      label: {
        text: `${activeBridge.name.split(" over ")[0]} (${activeBridge.specs.yearBuilt}) • BC13: ${activeBridge.snbi.BC13_lowestConditionRating}`,
        font: '600 12px "Inter", sans-serif',
        fillColor: Cesium.Color.fromCssColorString("#FFF0D4"),
        outlineColor: Cesium.Color.fromCssColorString("#0E0B0A"),
        outlineWidth: 3,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        showBackground: true,
        backgroundColor: Cesium.Color.fromCssColorString("#17100E").withAlpha(0.86),
        backgroundPadding: new Cesium.Cartesian2(8, 5),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
    });

    bridgeEntitiesRef.current = taggedBridge;
    corridorEntitiesRef.current = taggedCorridor;

    // Fly smoothly to activeBridge coordinates (pull back slightly on narrow/portrait containers)
    const narrowScale = hostWidthRef.current > 0 && hostWidthRef.current < 640 ? 1.18 : 1;
    const camAlt =
      (arch === "deck-arch" ? 135 : arch === "steel-girder" ? 56 : 82) * narrowScale;
    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(
        lon - 0.00095,
        lat - 0.00105,
        camAlt
      ),
      orientation: {
        heading: Cesium.Math.toRadians(activeBridge.cesium?.camera?.headingDeg ?? 35),
        pitch: Cesium.Math.toRadians(activeBridge.cesium?.camera?.pitchDeg ?? -26),
        roll: 0,
      },
      duration: 1.0,
    });
  }, [activeBridge]);

  // Restyle bridge members, corridor ribbons, PA markers, and iTwin 3D Tileset dynamically
  useEffect(() => {
    const isTilesetActive = tilesetState === "active";
    const thermalActive = Boolean(
      toolsmith.watershedThermalStress || toolsmith.customQuery?.showWatershedThermalStress
    );
    const corridorDesc = resolveCorridorDescriptor(activeBridge, worldBuilderLens);

    for (const item of bridgeEntitiesRef.current) {
      const style = getElementColor(
        item,
        scenario,
        selectedElementId === item.elementId,
        toolsmith,
        isTilesetActive
      );
      item.entity.show = style.visible;
      if (item.entity.box) {
        item.entity.box.material = new Cesium.ColorMaterialProperty(style.fill);
        item.entity.box.outlineColor = new Cesium.ConstantProperty(style.outline);
      }
    }

    for (const corridor of corridorEntitiesRef.current) {
      const cStyle = getCorridorStyle(
        corridor.role,
        corridor.corridorType,
        scenario,
        thermalActive
      );
      if (corridor.entity.box) {
        corridor.entity.box.material = new Cesium.ColorMaterialProperty(cStyle.fill);
        corridor.entity.box.outlineColor = new Cesium.ConstantProperty(cStyle.outline);
      }
    }

    if (corridorLabelEntityRef.current?.label) {
      corridorLabelEntityRef.current.label.text = new Cesium.ConstantProperty(
        `${corridorDesc.corridorName} • ${
          scenario === "A" ? "2026 Deferral" : "2045 Regenerative"
        }`
      );
      corridorLabelEntityRef.current.label.fillColor = new Cesium.ConstantProperty(
        Cesium.Color.fromCssColorString(scenario === "A" ? "#FDEDF0" : "#E3F6EE")
      );
      corridorLabelEntityRef.current.label.backgroundColor = new Cesium.ConstantProperty(
        Cesium.Color.fromCssColorString(
          scenario === "A" ? "#AC2646" : "#146147"
        ).withAlpha(0.86)
      );
    }

    for (const remote of remoteEntitiesRef.current) {
      const isSelectedRemote =
        selectedRemoteBridge?.bridgeId === remote.props.bridgeId;
      const mStyle = getRemoteMarkerStyle(
        remote.props,
        scenario,
        toolsmith,
        isSelectedRemote
      );
      if (remote.entity.point) {
        remote.entity.point.pixelSize = new Cesium.ConstantProperty(mStyle.pixelSize);
        remote.entity.point.color = new Cesium.ConstantProperty(mStyle.fill);
        remote.entity.point.outlineColor = new Cesium.ConstantProperty(
          mStyle.outline
        );
      }
    }

    if (tilesetRef.current && !tilesetRef.current.isDestroyed()) {
      tilesetRef.current.style = buildSafeTilesetStyle(
        tilesetRef.current,
        scenario,
        toolsmith
      );
    }
  }, [
    scenario,
    selectedElementId,
    toolsmith,
    tilesetState,
    selectedRemoteBridge,
    activeBridge,
    worldBuilderLens,
  ]);

  // Fly camera when preset changes
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;

    const { lat, lon } = activeBridge.location;
    const narrowScale = hostWidthRef.current > 0 && hostWidthRef.current < 640 ? 1.18 : 1;
    if (cameraPreset === "ohl-truss") {
      const alt =
        (activeBridge.structureArchetype === "deck-arch" ? 135 : 74) * narrowScale;
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(
          lon - 0.00085,
          lat - 0.00095,
          alt
        ),
        orientation: {
          heading: Cesium.Math.toRadians(36),
          pitch: Cesium.Math.toRadians(-24),
          roll: 0,
        },
        duration: 0.9,
      });
    } else if (cameraPreset === "under-deck") {
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lon + 0.00042, lat - 0.00048, 24),
        orientation: {
          heading: Cesium.Math.toRadians(-38),
          pitch: Cesium.Math.toRadians(-10),
          roll: 0,
        },
        duration: 0.9,
      });
    } else if (cameraPreset === "rehab-closeup") {
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lon + 0.00032, lat - 0.0004, 38),
        orientation: {
          heading: Cesium.Math.toRadians(-26),
          pitch: Cesium.Math.toRadians(-22),
          roll: 0,
        },
        duration: 0.9,
      });
    } else if (cameraPreset === "pa-corridor") {
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(-78.5, 40.7, 390000),
        orientation: {
          heading: 0,
          pitch: Cesium.Math.toRadians(-76),
          roll: 0,
        },
        duration: 1.0,
      });
    }
  }, [cameraPreset, activeBridge]);

  const elementsList: SnbiElement[] =
    activeBridge.elements ?? activeBridge.snbi.elements ?? [];
  const activeElement: SnbiElement | undefined = elementsList.find(
    (el) => el.parentElementId === null && el.elementId === selectedElementId
  );

  const corridorDesc = resolveCorridorDescriptor(activeBridge, worldBuilderLens);
  const thermalStressActive = Boolean(
    toolsmith.watershedThermalStress || toolsmith.customQuery?.showWatershedThermalStress
  );
  const activeElementThermalTag =
    activeElement && thermalStressActive
      ? THERMAL_ELEMENT_IDS.has(activeElement.elementId)
        ? "Thermal Locked"
        : SCOUR_ELEMENT_IDS.has(activeElement.elementId)
          ? "Scour Exposed"
          : null
      : null;

  return (
    <section
      className={`cesium-pane ${isMobile ? "is-mobile-stage" : ""}`}
      aria-label="CesiumJS 3D Bridge Stage"
    >
      <div ref={hostRef} className="cesium-host">
        <div ref={containerRef} className="cesium-container" />

        {/* Sibling floating viewer controls inside <main> using StrataKit tokens */}
        <div className="cesium-floating-topbar">
          <div className="cesium-pill-card">
            <div className="cesium-stage-label">
              {scenario === "A" ? "Scenario A • Defer Decay" : "Scenario B • H.R. 8870 Rehab"}
            </div>
            <div className="cesium-stage-title">
              {activeBridge.name.split(" over ")[0]} ({activeBridge.location.lat.toFixed(4)},{" "}
              {activeBridge.location.lon.toFixed(4)})
            </div>
            <div
              className="element-hud-defect"
              title={
                scenario === "A"
                  ? worldBuilderLens?.dayIn2026 ?? corridorDesc.status2026
                  : worldBuilderLens?.dayIn2045 ?? corridorDesc.status2045
              }
            >
              <span
                className={`relay-chip-status ${
                  scenario === "A" ? "relay-status-error" : "relay-status-success"
                }`}
              >
                {scenario === "A" ? "2026 Deferral" : "2045 Regenerative"}
              </span>{" "}
              <span>
                {corridorDesc.corridorName} •{" "}
                {scenario === "A" ? corridorDesc.status2026 : corridorDesc.status2045}
              </span>
            </div>
          </div>

          <div className="cesium-camera-group" role="group" aria-label="3D camera presets">
            <button
              type="button"
              className={`camera-btn ${cameraPreset === "ohl-truss" ? "is-active" : ""}`}
              onClick={() => onChangeCameraPreset("ohl-truss")}
            >
              Span View
            </button>
            <button
              type="button"
              className={`camera-btn ${cameraPreset === "under-deck" ? "is-active" : ""}`}
              onClick={() => onChangeCameraPreset("under-deck")}
            >
              Sub/Bearings
            </button>
            <button
              type="button"
              className={`camera-btn ${cameraPreset === "rehab-closeup" ? "is-active" : ""}`}
              onClick={() => onChangeCameraPreset("rehab-closeup")}
            >
              Rehab View
            </button>
            <button
              type="button"
              className={`camera-btn ${cameraPreset === "pa-corridor" ? "is-active" : ""}`}
              onClick={() => onChangeCameraPreset("pa-corridor")}
            >
              <Icon href={svgReCenter} /> PA 44 Bridges
            </button>
          </div>
        </div>

        <div className="cesium-bottom-hud">
          {activeElement ? (
            <div className="element-hud">
              <div className="element-hud-title">
                <Icon href={scenario === "A" ? svgWarning : svgStatusSuccess} />
                <span>
                  [{activeElement.elementId}] {activeElement.name}
                </span>
                {activeElementThermalTag && (
                  <span className="relay-chip-status relay-status-warning">
                    {activeElementThermalTag}
                  </span>
                )}
              </div>
              <div className="element-hud-meta">
                HI {activeElement.healthIndex} • CS4 {activeElement.cs4_pct}% • CS3{" "}
                {activeElement.cs3_pct}% • {activeElement.totalQuantity} {activeElement.unit}
              </div>
              <div className="element-hud-defect">{activeElement.primaryDefect}</div>
            </div>
          ) : selectedRemoteBridge ? (
            <div className="element-hud">
              <div className="element-hud-title">
                <Icon href={svgWarning} />
                <span>
                  [{selectedRemoteBridge.bridgeId.slice(-5)}] {selectedRemoteBridge.name}
                </span>
              </div>
              <div className="element-hud-meta">
                {selectedRemoteBridge.county} • Rating {selectedRemoteBridge.lowestRating} •{" "}
                {selectedRemoteBridge.adt.toLocaleString()} ADT • Built{" "}
                {selectedRemoteBridge.yearBuilt}
              </div>
              <div className="element-hud-defect">
                {selectedRemoteBridge.offSystem
                  ? "Off-System H.R. 8870 20% Set-Aside Candidate"
                  : "State / NHS Corridor Marker"}{" "}
                • {selectedRemoteBridge.ownerAgency}
              </div>
            </div>
          ) : (
            <div className="element-hud">
              <div className="element-hud-title">
                Click 3D {activeBridge.specs.mainSpanDesign} members or PA markers
              </div>
              <div className="element-hud-defect">
                {toolsmith.customQuery
                  ? toolsmith.customQuery.summary
                  : `${activeBridge.specs.lengthFt} ft • ${activeBridge.specs.spans} span(s) • ${activeBridge.location.county}, PA`}
              </div>
            </div>
          )}

          <div className="cesium-bottom-actions">
            <div className="cesium-legend-hud">
              <span className="legend-swatch">
                <span className="swatch-dot swatch-cs4" />
                CS4 Critical
              </span>
              <span className="legend-swatch">
                <span className="swatch-dot swatch-cs3" />
                CS3 Decay
              </span>
              <span className="legend-swatch">
                <span className="swatch-dot swatch-rehab" />
                {tilesetState === "active" ? "iTwin 3D Tiles" : "Rehab / MCP"}
              </span>
            </div>
            {isMobile && onOpenInspector && (
              <button
                type="button"
                className="cesium-mobile-inspector-btn"
                onClick={onOpenInspector}
              >
                Inspector &amp; KPIs →
              </button>
            )}
          </div>
        </div>

        {viewerError && (
          <div className="element-hud" role="alert">
            <div className="element-hud-title">3D Stage Notice</div>
            <div className="element-hud-defect">{viewerError}</div>
          </div>
        )}
      </div>

      {/* Confined Backdrop over <main> while Cesium initializes */}
      <Backdrop open={isLoading} className="viewer-backdrop">
        <CircularProgress aria-label="Initializing CesiumJS 3D bridge stage" />
        <span className="backdrop-caption">
          Initializing CesiumJS 3D stage for {activeBridge.name}…
        </span>
      </Backdrop>
    </section>
  );
}
