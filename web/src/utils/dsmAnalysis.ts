import { getBridgeFlowStagnation } from "../data/mockData";
import type {
  BridgeCandidate,
  DragonId,
  DragonNode,
  DsmLink,
  DsmNode,
  DsmNodeId,
} from "../types";

export interface DsmClusterSummary {
  id: string;
  nodeIds: DsmNodeId[];
  isCoupled: boolean;
  crossesOrgBoundary: boolean;
  ownerDragonIds: DragonId[];
  summary: string;
}

export interface DsmNodeImpact {
  upstream: DsmNodeId[];
  downstream: DsmNodeId[];
  ringsOfFire: string[];
}

export interface DmmAlignmentRow {
  nodeId: DsmNodeId;
  nodeName: string;
  ownerDragonId: DragonId;
  ownerLabel: string;
  crossBoundaryCount: number;
  scenarioASiloContradiction: string;
  scenarioBReplacementPod: string;
}

export interface DsmAnalysisResult {
  clusters: DsmClusterSummary[];
  ringOfFireSubclusters: DsmClusterSummary[];
  impactByNode: Record<DsmNodeId, DsmNodeImpact>;
  dmmAlignmentRows: DmmAlignmentRow[];
}

const SILO_CONTRADICTIONS: Record<DsmNodeId, string> = {
  funding:
    "Annual TIP / local-match cycles sit isolated from DEP permits and weather-window cashflow feedback.",
  permits:
    "Waterway, rail, and environmental approvals gate Design and Labor without shared pre-design review.",
  design:
    "Shop drawings and structural detailing iterate separately from permit stipulations and material lead times.",
  materials:
    "Long-lead steel/precast procurement waits on frozen Design packages instead of early spec routing.",
  labor:
    "Field crews and rail/waterway flagging windows absorb upstream permit and weather variance solo.",
  schedule_weather:
    "Site hydrology and seasonal construction windows trigger late risk feedback back into Funding and Labor.",
};

function computeTarjanSccs(
  nodes: DsmNode[],
  edges: Array<{ from: DsmNodeId; to: DsmNodeId }>
): DsmNodeId[][] {
  const nodeOrder = new Map<DsmNodeId, number>();
  nodes.forEach((n, idx) => nodeOrder.set(n.id, idx));

  const adj = new Map<DsmNodeId, DsmNodeId[]>();
  for (const node of nodes) {
    adj.set(node.id, []);
  }
  for (const edge of edges) {
    const list = adj.get(edge.from);
    if (list && !list.includes(edge.to)) {
      list.push(edge.to);
    }
  }

  let index = 0;
  const indices = new Map<DsmNodeId, number>();
  const lowlink = new Map<DsmNodeId, number>();
  const onStack = new Set<DsmNodeId>();
  const stack: DsmNodeId[] = [];
  const components: DsmNodeId[][] = [];

  function strongConnect(v: DsmNodeId) {
    indices.set(v, index);
    lowlink.set(v, index);
    index += 1;
    stack.push(v);
    onStack.add(v);

    for (const w of adj.get(v) ?? []) {
      if (!indices.has(w)) {
        strongConnect(w);
        lowlink.set(v, Math.min(lowlink.get(v)!, lowlink.get(w)!));
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v)!, indices.get(w)!));
      }
    }

    if (lowlink.get(v) === indices.get(v)) {
      const component: DsmNodeId[] = [];
      let w: DsmNodeId;
      do {
        w = stack.pop()!;
        onStack.delete(w);
        component.push(w);
      } while (w !== v);

      component.sort((a, b) => (nodeOrder.get(a) ?? 0) - (nodeOrder.get(b) ?? 0));
      components.push(component);
    }
  }

  for (const node of nodes) {
    if (!indices.has(node.id)) {
      strongConnect(node.id);
    }
  }

  return components;
}

function buildClusterSummaries(
  components: DsmNodeId[][],
  nodes: DsmNode[],
  dragons: DragonNode[],
  idPrefix: string
): DsmClusterSummary[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const dragonMap = new Map(dragons.map((d) => [d.id, d]));

  return components.map((nodeIds, idx) => {
    const ownerSet = new Set<DragonId>();
    const names: string[] = [];
    for (const id of nodeIds) {
      const node = nodeMap.get(id);
      if (node) {
        ownerSet.add(node.atlasDragonId);
        names.push(node.name.replace("Schedule and Weather", "Sched/Wx"));
      }
    }
    const ownerDragonIds = Array.from(ownerSet);
    const ownerNames = ownerDragonIds.map((id) => dragonMap.get(id)?.name ?? id);
    const isCoupled = nodeIds.length > 1;
    const crossesOrgBoundary = ownerDragonIds.length > 1;
    const summary = isCoupled
      ? `${names.join(" ⇄ ")} (${
          crossesOrgBoundary
            ? `crosses ${ownerNames.join(" / ")}`
            : `within ${ownerNames[0] ?? "single owner"}`
        })`
      : `${names[0] ?? "Node"} (independent)`;

    return {
      id: `${idPrefix}-${idx + 1}`,
      nodeIds,
      isCoupled,
      crossesOrgBoundary,
      ownerDragonIds,
      summary,
    };
  });
}

/**
 * Deterministic Tarjan SCC analyzer and Work-vs-Organization DMM alignment engine
 * for the 6-node DSM dependency graph (#12 DSM Dragon).
 */
export function analyzeDsmGraph(
  nodes: DsmNode[],
  links: DsmLink[],
  dragons: DragonNode[],
  activeBridge?: BridgeCandidate
): DsmAnalysisResult {
  const directedEdges: Array<{ from: DsmNodeId; to: DsmNodeId }> = [];
  const rofEdges: Array<{ from: DsmNodeId; to: DsmNodeId }> = [];

  for (const link of links) {
    directedEdges.push({ from: link.from, to: link.to });
    if (link.bidirectional) {
      directedEdges.push({ from: link.to, to: link.from });
    }
    if (link.type === "ring_of_fire") {
      rofEdges.push({ from: link.from, to: link.to });
      if (link.bidirectional) {
        rofEdges.push({ from: link.to, to: link.from });
      }
    }
  }

  const sccComponents = computeTarjanSccs(nodes, directedEdges);
  const clusters = buildClusterSummaries(sccComponents, nodes, dragons, "scc");

  const rofComponents = computeTarjanSccs(nodes, rofEdges).filter((c) => c.length > 1);
  const ringOfFireSubclusters = buildClusterSummaries(rofComponents, nodes, dragons, "rof");

  const impactByNode = {} as Record<DsmNodeId, DsmNodeImpact>;
  for (const node of nodes) {
    const upstreamSet = new Set<DsmNodeId>();
    const downstreamSet = new Set<DsmNodeId>();
    const ringsOfFire: string[] = [];

    for (const link of links) {
      if (link.to === node.id && link.from !== node.id) {
        upstreamSet.add(link.from);
      }
      if (link.from === node.id && link.to !== node.id) {
        downstreamSet.add(link.to);
      }
      if (link.bidirectional) {
        if (link.from === node.id && link.to !== node.id) {
          upstreamSet.add(link.to);
        }
        if (link.to === node.id && link.from !== node.id) {
          downstreamSet.add(link.from);
        }
      }
      if (link.type === "ring_of_fire" && (link.from === node.id || link.to === node.id)) {
        ringsOfFire.push(link.label);
      }
    }

    impactByNode[node.id] = {
      upstream: Array.from(upstreamSet),
      downstream: Array.from(downstreamSet),
      ringsOfFire,
    };
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const dragonMap = new Map(dragons.map((d) => [d.id, d]));
  const flowProfile = activeBridge ? getBridgeFlowStagnation(activeBridge) : null;
  const bridgePodPrefix = flowProfile ? `${flowProfile.replacementPod}: ` : "";

  const replacementPodByNode: Record<DsmNodeId, string> = {
    funding: `${bridgePodPrefix}Joint H.R. 8870 80/20 + STAG Funding & Permit Alignment Pod`,
    permits: `${bridgePodPrefix}Co-located Pre-Design DEP / Rail / Waterway Permit Review Pod`,
    design: `${bridgePodPrefix}Proactive Spec-Routing Pod (Shop DGN #${
      flowProfile?.maskedDecayElementId ?? "primary"
    } <-> Permits & Steel)`,
    materials: `${bridgePodPrefix}Early Long-Lead Procurement & Shop-Drawing Lock Pod`,
    labor: `${bridgePodPrefix}Integrated Field Crew & Flagging / Cofferdam Window Huddle`,
    schedule_weather: `${bridgePodPrefix}Live +2.9°C Hydrology & Critical-Chain Buffer Sync Pod`,
  };

  const dmmAlignmentRows: DmmAlignmentRow[] = nodes.map((node) => {
    const ownerDragon = dragonMap.get(node.atlasDragonId);
    const ownerLabel = ownerDragon
      ? `${ownerDragon.number} ${ownerDragon.name} (${ownerDragon.figmaRoleLabel})`
      : node.atlasDragonId;

    const crossBoundaryCount = links.filter((link) => {
      if (link.from !== node.id && link.to !== node.id) return false;
      const otherId = link.from === node.id ? link.to : link.from;
      const otherNode = nodeMap.get(otherId);
      return Boolean(otherNode && otherNode.atlasDragonId !== node.atlasDragonId);
    }).length;

    return {
      nodeId: node.id,
      nodeName: node.name.replace("Schedule and Weather", "Schedule / Weather"),
      ownerDragonId: node.atlasDragonId,
      ownerLabel,
      crossBoundaryCount,
      scenarioASiloContradiction: SILO_CONTRADICTIONS[node.id],
      scenarioBReplacementPod: replacementPodByNode[node.id],
    };
  });

  return {
    clusters,
    ringOfFireSubclusters,
    impactByNode,
    dmmAlignmentRows,
  };
}
