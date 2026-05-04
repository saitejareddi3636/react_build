import type { BlueprintGraph, GraphNode } from '../types/graph';

export function getNodeById(id: string, graph: BlueprintGraph): GraphNode | undefined {
  return graph.nodes.find((n) => n.id === id);
}

export function getDirectParents(nodeId: string, graph: BlueprintGraph): GraphNode[] {
  const node = getNodeById(nodeId, graph);
  if (!node) return [];
  return node.data.prerequisites
    .map((prereqId) => getNodeById(prereqId, graph))
    .filter((n): n is GraphNode => n !== undefined);
}

function collectAllAncestorIds(
  nodeId: string,
  graph: BlueprintGraph,
  visited: Set<string>,
): void {
  const node = getNodeById(nodeId, graph);
  if (!node) return;
  for (const prereqId of node.data.prerequisites) {
    if (!visited.has(prereqId)) {
      visited.add(prereqId);
      collectAllAncestorIds(prereqId, graph, visited);
    }
  }
}

export interface AncestorResult {
  /** Nodes that are direct prerequisites of the target. */
  direct: GraphNode[];
  /** Nodes reachable via prerequisites-of-prerequisites (not direct). */
  transitive: GraphNode[];
}

/**
 * Returns all ancestor nodes split into direct and transitive.
 * Transitive ancestors are those not in the direct prerequisites list.
 */
export function getAncestors(nodeId: string, graph: BlueprintGraph): AncestorResult {
  const direct = getDirectParents(nodeId, graph);
  const directIds = new Set(direct.map((n) => n.id));

  const allAncestorIds = new Set<string>(directIds);
  for (const parent of direct) {
    collectAllAncestorIds(parent.id, graph, allAncestorIds);
  }

  const transitiveIds = [...allAncestorIds].filter((id) => !directIds.has(id));
  const transitive = transitiveIds
    .map((id) => getNodeById(id, graph))
    .filter((n): n is GraphNode => n !== undefined);

  return { direct, transitive };
}
