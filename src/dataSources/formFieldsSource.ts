import type { BlueprintGraph, GraphNode } from '../types/graph';
import type { DataSource, PrefillCandidate } from './types';
import { getAncestors } from '../lib/dagTraversal';

function getDisplayFields(
  node: GraphNode,
  graph: BlueprintGraph,
): Array<{ key: string; label: string }> {
  const form = graph.forms.find((f) => f.id === node.data.component_id);
  if (!form) return [];
  return Object.entries(form.field_schema.properties)
    .filter(([, schema]) => schema.avantos_type !== 'button')
    .map(([key, schema]) => ({ key, label: schema.title ?? key }));
}

function nodeToCandidates(
  node: GraphNode,
  graph: BlueprintGraph,
  groupId: string,
  groupLabel: string,
): PrefillCandidate[] {
  return getDisplayFields(node, graph).map((field) => ({
    id: `${node.id}::${field.key}`,
    groupId,
    groupLabel,
    fieldKey: field.key,
    fieldLabel: field.label,
    sourceNodeId: node.id,
    sourceFieldKey: field.key,
  }));
}

/**
 * Provides candidates from ancestor form nodes (direct and transitive).
 * Direct ancestors appear first, each in their own labelled group.
 */
export const formFieldsSource: DataSource = {
  id: 'form-fields',
  label: 'Form Fields',

  getCandidates(targetNodeId: string, graph: BlueprintGraph): PrefillCandidate[] {
    const { direct, transitive } = getAncestors(targetNodeId, graph);
    return [
      ...direct.flatMap((node) =>
        nodeToCandidates(
          node,
          graph,
          `direct-${node.id}`,
          `${node.data.name} (Direct Dependency)`,
        ),
      ),
      ...transitive.flatMap((node) =>
        nodeToCandidates(
          node,
          graph,
          `transitive-${node.id}`,
          `${node.data.name} (Transitive)`,
        ),
      ),
    ];
  },
};
