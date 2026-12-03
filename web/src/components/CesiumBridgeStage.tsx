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
}

interface TaggedBridgeEntity {
  entity: Cesium.Entity;
  elementId: string;
  cs4Pct: number;
  cs3Pct: number;
  isRehabOnly?: boolean;
}

interface TaggedRemoteEntity {
  entity: Cesium.Entity;
  props: PoorBridgeFeatureProperties;
}

function getElementColor(
  item: { elementId: string; cs4Pct: number; cs3Pct: number; isRehabOnly?: boolean },
  scenario: ScenarioMode,
  isSelected: boolean,
  toolsmith: ToolsmithFilterState
): { fill: Cesium.Color; outline: Cesium.Color; visible: boolean } {
  if (item.isRehabOnly) {
    const showRehab = scenario === "B" || toolsmith.previewRehabGeometry;
    return {
      fill: Cesium.Color.fromCssColorString("#6DBFD9").withAlpha(0.92),
      outline: Cesium.Color.fromCssColorString("#FFF0D4"),
      visible: showRehab,
    };
  }

  const isCriticalCs4 = item.cs4Pct >= 20 || (item.cs4Pct === 0 && item.cs3Pct >= 95 && item.elementId === "313");
  const dimmedByFilter = toolsmith.isolateCs4Critical && item.cs4Pct < 20;

  let baseHex = "#8A6546";
  if (scenario === "B") {
    baseHex = item.cs4Pct >= 10 || item.cs3Pct >= 50 ? "#6DBFD9" : "#ACC88C";
  } else {
    if (item.cs4Pct >= 20) {
      baseHex = "#AC2646";
    } else if (item.cs4Pct > 0 || item.cs3Pct >= 40) {
      baseHex = "#E5A16F";
    } else if (item.cs3Pct > 0) {
      baseHex = "#E0B978";
    } else {
      baseHex = "#8CA884"; // Healthy CS1/CS2 surface (e.g. Wash St / Rt 30 deck)
    }
  }

  if (isSelected) {
    baseHex = "#A7E2F4";
  }

  const alpha = dimmedByFilter ? 0.14 : isSelected ? 0.98 : 0.9;
  const outlineHex = isSelected
    ? "#FFF0D4"
    : dimmedByFilter
      ? "#392819"
      : scenario === "B"
        ? "#146147"
        : isCriticalCs4
          ? "#211813"
          : "#17100E";

  return {
    fill: Cesium.Color.fromCssColorString(baseHex).withAlpha(alpha),
    outline: Cesium.Color.fromCssColorString(outlineHex).withAlpha(dimmedByFilter ? 0.2 : 0.9),
    visible: true,
  };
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
}: CesiumBridgeStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<Cesium.Viewer | null>(null);
  const bridgeEntitiesRef = useRef<TaggedBridgeEntity[]>([]);
  const remoteEntitiesRef = useRef<TaggedRemoteEntity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewerError, setViewerError] = useState<string | null>(null);

  const onSelectElementRef = useRef(onSelectElement);
  const onSelectRemoteBridgeRef = useRef(onSelectRemoteBridge);
  onSelectElementRef.current = onSelectElement;
  onSelectRemoteBridgeRef.current = onSelectRemoteBridge;

  useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading, onLoadingChange]);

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
                backgroundColor: Cesium.Color.fromCssColorString("#17100E").withAlpha(0.85),
                pixelOffset: new Cesium.Cartesian2(0, -18),
                disableDepthTestDistance: Number.POSITIVE_INFINITY,
              }
            : undefined,
        });
        remoteList.push({ entity, props });
      }
      remoteEntitiesRef.current = remoteList;

      // Click & hover picking
      handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
      handler.setInputAction((movement: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
        if (!viewer) return;
        const picked = viewer.scene.pick(movement.position);
        if (Cesium.defined(picked) && picked.id instanceof Cesium.Entity) {
          const props = picked.id.properties;
          const kind = props?.kind?.getValue(Cesium.JulianDate.now());
          if (kind === "bridge-member") {
            const elId = props?.elementId?.getValue(Cesium.JulianDate.now()) as string;
            onSelectElementRef.current(elId);
            return;
          }
          if (kind === "pa-bridge") {
            const bProps = props?.bridgeProps?.getValue(
              Cesium.JulianDate.now()
            ) as PoorBridgeFeatureProperties;
            if (bProps) {
              onSelectRemoteBridgeRef.current(bProps);
            }
          }
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

      handler.setInputAction((movement: Cesium.ScreenSpaceEventHandler.MotionEvent) => {
        if (!viewer) return;
        const picked = viewer.scene.pick(movement.endPosition);
        const isPickable =
          Cesium.defined(picked) &&
          picked.id instanceof Cesium.Entity &&
          Boolean(picked.id.properties?.kind);
        viewer.scene.canvas.style.cursor = isPickable ? "pointer" : "grab";
      }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

      const removePostRender = viewer.scene.postRender.addEventListener(() => {
        if (!destroyed) {
          setIsLoading(false);
          removePostRender();
        }
      });
    } catch (err) {
      setViewerError(err instanceof Error ? err.message : "Failed to initialize CesiumJS viewer.");
      setIsLoading(false);
    }

    return () => {
      destroyed = true;
      window.clearTimeout(fallbackTimer);
      handler?.destroy();
      if (viewer && !viewer.isDestroyed()) {
        viewer.destroy();
      }
      viewerRef.current = null;
      bridgeEntitiesRef.current = [];
      remoteEntitiesRef.current = [];
    };
  }, [poorBridges]);

  // Rebuild tailored 3D procedural bridge geometry whenever activeBridge changes
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;

    // Remove previous bridge member entities
    for (const prev of bridgeEntitiesRef.current) {
      viewer.entities.remove(prev.entity);
    }
    const pinEntity = viewer.entities.getById("active-bridge-pin");
    if (pinEntity) viewer.entities.remove(pinEntity);
    bridgeEntitiesRef.current = [];

    const elementsList: SnbiElement[] =
      activeBridge.elements ?? activeBridge.snbi.elements ?? [];
    const statsById = new Map<string, { cs4: number; cs3: number }>();
    for (const el of elementsList) {
      if (el.parentElementId === null) {
        statsById.set(el.elementId, { cs4: el.cs4_pct, cs3: el.cs3_pct });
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
    const bridgeAzimuthRad = Cesium.Math.toRadians(azimuthMap[activeBridge.bridgeId] ?? 25);
    const cosA = Math.cos(bridgeAzimuthRad);
    const sinA = Math.sin(bridgeAzimuthRad);

    const toLocalEnu = (x: number, y: number, z: number) =>
      new Cesium.Cartesian3(x * cosA - y * sinA, x * sinA + y * cosA, z);

    const toWorld = (x: number, y: number, z: number) =>
      Cesium.Matrix4.multiplyByPoint(enuMatrix4, toLocalEnu(x, y, z), new Cesium.Cartesian3());

    const taggedBridge: TaggedBridgeEntity[] = [];

    const addBeam = (
      id: string,
      elementId: string,
      a: [number, number, number],
      b: [number, number, number],
      width: number,
      depth: number,
      isRehabOnly = false
    ) => {
      const p1 = toLocalEnu(a[0], a[1], a[2]);
      const p2 = toLocalEnu(b[0], b[1], b[2]);
      const diff = Cesium.Cartesian3.subtract(p2, p1, new Cesium.Cartesian3());
      const length = Cesium.Cartesian3.magnitude(diff);
      if (length < 0.01) return;

      const midLocal = Cesium.Cartesian3.midpoint(p1, p2, new Cesium.Cartesian3());
      const midWorld = Cesium.Matrix4.multiplyByPoint(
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

      const st = statsById.get(elementId) ?? { cs4: 0, cs3: 0 };
      const initStyle = getElementColor(
        { elementId, cs4Pct: st.cs4, cs3Pct: st.cs3, isRehabOnly },
        scenario,
        selectedElementId === elementId,
        toolsmith
      );

      const entity = viewer.entities.add({
        id: `m-${activeBridge.bridgeId}-${id}`,
        name: `NBE [${elementId}]`,
        position: midWorld,
        orientation,
        show: initStyle.visible,
        properties: {
          kind: "bridge-member",
          elementId,
          isRehabOnly,
        },
        box: {
          dimensions: new Cesium.Cartesian3(length, width, depth),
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
        isRehabOnly,
      });
    };

    const arch = activeBridge.structureArchetype;

    if (arch === "thru-truss") {
      // Ohl Street: 2-span Steel Thru Truss (78m)
      const halfLen = 39;
      const trussY = 5.2;
      const deckZ = 4.6;
      const topZ = 11.0;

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
      // Blvd of the Allies / Charles Anderson: 3-span Steel Deck Arch (156m visual span)
      const halfLen = 78;
      const deckZ = 18.5;
      const archY = 5.6;

      addBeam("abut-w", "215", [-halfLen - 2, -7.2, 8], [-halfLen - 2, 7.2, 8], 3.8, 16);
      addBeam("abut-e", "215", [halfLen + 2, -7.2, 8], [halfLen + 2, 7.2, 8], 3.8, 16);
      for (const px of [-36, 36]) {
        addBeam(`pier-col-l-${px}`, "234", [px, -5.2, 0], [px, -5.2, 13], 2.2, 2.2);
        addBeam(`pier-col-r-${px}`, "234", [px, 5.2, 0], [px, 5.2, 13], 2.2, 2.2);
        addBeam(`pier-cap-${px}`, "234", [px, -6.8, 13.5], [px, 6.8, 13.5], 2.4, 1.8);
        addBeam(`brg-m-${px}`, "311", [px, -archY, 15], [px, archY, 15], 1.1, 0.9);
      }

      // Parabolic main center arch span (-36 to +36) + side arches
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
      // Side approach girder spans
      for (const ay of [-archY, archY]) {
        addBeam(`side-w-${ay}`, "141", [-halfLen, ay, deckZ - 0.8], [-36, ay, deckZ - 0.8], 0.7, 1.1);
        addBeam(`side-e-${ay}`, "141", [36, ay, deckZ - 0.8], [halfLen, ay, deckZ - 0.8], 0.7, 1.1);
      }
      addBeam("deck-main", "302", [-halfLen, 0, deckZ + 0.3], [halfLen, 0, deckZ + 0.3], 12.4, 0.5);
      addBeam("brg-fix-w", "313", [-halfLen + 1, -archY, 16.5], [-halfLen + 1, archY, 16.5], 1.1, 0.9);

      // Conceptual Rehab: Arch rib strengthening collars & new bearing blocks
      for (const ay of [-archY, archY]) {
        addBeam(`rehab-arch-${ay}`, "141", [-18, ay, 14.5], [18, ay, 14.5], 1.0, 1.2, true);
      }
      addBeam("rehab-joint", "302", [-36, -6.5, deckZ + 0.5], [-36, 6.5, deckZ + 0.5], 1.2, 0.6, true);
    } else if (arch === "steel-girder") {
      // West Washington St: 1-span Steel Girder & Floorbeam over Railroad (26m)
      const halfLen = 15;
      const deckZ = 6.2;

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

      // Conceptual Rehab: Sistered web plates on Steel Girders [107]
      for (const gy of [-4.5, 4.5]) {
        addBeam(`rehab-web-${gy}`, "107", [-halfLen + 2, gy, deckZ - 1.1], [halfLen - 2, gy, deckZ - 1.1], 0.72, 1.65, true);
      }
    } else {
      // Route 30 By-Pass: 4-span Prestressed Concrete Girder on Failing Columns & Pier Caps (77.4m)
      const halfLen = 39;
      const deckZ = 10.2;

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

    // Fly smoothly to activeBridge coordinates
    const camAlt = arch === "deck-arch" ? 135 : arch === "steel-girder" ? 56 : 82;
    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(lon - 0.00095, lat - 0.00105, camAlt),
      orientation: {
        heading: Cesium.Math.toRadians(activeBridge.cesium?.camera?.headingDeg ?? 35),
        pitch: Cesium.Math.toRadians(activeBridge.cesium?.camera?.pitchDeg ?? -26),
        roll: 0,
      },
      duration: 1.0,
    });
  }, [activeBridge]);

  // Restyle bridge members & PA markers dynamically on Scenario / Toolsmith / Element Selection changes
  useEffect(() => {
    for (const item of bridgeEntitiesRef.current) {
      const style = getElementColor(item, scenario, selectedElementId === item.elementId, toolsmith);
      item.entity.show = style.visible;
      if (item.entity.box) {
        item.entity.box.material = new Cesium.ColorMaterialProperty(style.fill);
        item.entity.box.outlineColor = new Cesium.ConstantProperty(style.outline);
      }
    }

    for (const remote of remoteEntitiesRef.current) {
      const isOff = remote.props.offSystem;
      const isShort = remote.props.isShortlisted;
      if (remote.entity.point) {
        if (toolsmith.highlightOffSystemPa) {
          remote.entity.point.pixelSize = new Cesium.ConstantProperty(
            isOff ? (isShort ? 17 : 13) : 6
          );
          remote.entity.point.color = new Cesium.ConstantProperty(
            Cesium.Color.fromCssColorString(isOff ? "#E0B978" : "#515D75").withAlpha(
              isOff ? 0.98 : 0.45
            )
          );
          remote.entity.point.outlineColor = new Cesium.ConstantProperty(
            Cesium.Color.fromCssColorString(isOff ? "#FFF0D4" : "#0E0B0A")
          );
        } else {
          remote.entity.point.pixelSize = new Cesium.ConstantProperty(isShort ? 13 : 8);
          remote.entity.point.color = new Cesium.ConstantProperty(
            Cesium.Color.fromCssColorString(
              isShort ? "#99D8EB" : isOff ? "#E0B978" : "#8A6546"
            )
          );
        }
      }
    }
  }, [scenario, selectedElementId, toolsmith]);

  // Fly camera when preset changes
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;

    const { lat, lon } = activeBridge.location;
    if (cameraPreset === "ohl-truss") {
      const alt = activeBridge.structureArchetype === "deck-arch" ? 135 : 74;
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lon - 0.00085, lat - 0.00095, alt),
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

  return (
    <section className="cesium-pane" aria-label="CesiumJS 3D Bridge Stage">
      <div className="cesium-host">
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
              </div>
              <div className="element-hud-meta">
                HI {activeElement.healthIndex} • CS4 {activeElement.cs4_pct}% • CS3{" "}
                {activeElement.cs3_pct}% • {activeElement.totalQuantity} {activeElement.unit}
              </div>
              <div className="element-hud-defect">{activeElement.primaryDefect}</div>
            </div>
          ) : (
            <div className="element-hud">
              <div className="element-hud-title">
                Click 3D {activeBridge.specs.mainSpanDesign} members or PA markers
              </div>
              <div className="element-hud-defect">
                {activeBridge.specs.lengthFt} ft • {activeBridge.specs.spans} span(s) •{" "}
                {activeBridge.location.county}, PA
              </div>
            </div>
          )}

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
              Rehab / MCP
            </span>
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
