import { useState } from 'react';
import type { BlueprintGraph, FieldMapping, InputMapping } from '../../types/graph';
import type { CandidateGroup } from '../../dataSources/registry';
import { PrefillFieldRow } from './PrefillFieldRow';
import { PrefillSourceModal } from '../PrefillSourceModal';
import type { PrefillCandidate } from '../../dataSources/types';

interface Props {
  nodeId: string;
  graph: BlueprintGraph;
  mapping: InputMapping;
  candidateGroups: CandidateGroup[];
  onSetMapping: (fieldKey: string, mapping: FieldMapping) => void;
  onClearMapping: (fieldKey: string) => void;
}

function resolveSourceLabel(mapping: FieldMapping, graph: BlueprintGraph): string {
  if (mapping.sourceNodeId === 'global') {
    const parts = mapping.sourceFieldKey.split('.');
    const fieldName = parts[parts.length - 1].replace(/_/g, ' ');
    return `Global • ${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)}`;
  }
  const sourceNode = graph.nodes.find((n) => n.id === mapping.sourceNodeId);
  const nodeName = sourceNode?.data.name ?? mapping.sourceNodeId;
  const form = graph.forms.find((f) => f.id === sourceNode?.data.component_id);
  const fieldTitle = form?.field_schema.properties[mapping.sourceFieldKey]?.title;
  const fieldLabel = fieldTitle ?? mapping.sourceFieldKey;
  return `${nodeName} • ${fieldLabel}`;
}

export function PrefillPanel({
  nodeId,
  graph,
  mapping,
  candidateGroups,
  onSetMapping,
  onClearMapping,
}: Props) {
  const [activeFieldKey, setActiveFieldKey] = useState<string | null>(null);

  const node = graph.nodes.find((n) => n.id === nodeId);
  if (!node) return null;

  const form = graph.forms.find((f) => f.id === node.data.component_id);
  if (!form) return null;

  const fields = Object.entries(form.field_schema.properties)
    .filter(([, schema]) => schema.avantos_type !== 'button')
    .map(([key, schema]) => ({ key, label: schema.title ?? key }));

  const activeField = activeFieldKey
    ? fields.find((f) => f.key === activeFieldKey)
    : null;

  function handleSelect(candidate: PrefillCandidate) {
    if (!activeFieldKey) return;
    onSetMapping(activeFieldKey, {
      sourceNodeId: candidate.sourceNodeId,
      sourceFieldKey: candidate.sourceFieldKey,
    });
    setActiveFieldKey(null);
  }

  return (
    <>
      <div>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-gray-900">
            {node.data.name}
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Configure which fields get prefilled from upstream data
          </p>
        </div>

        <div className="space-y-2">
          {fields.map(({ key, label }) => {
            const fieldMapping = mapping[key];
            return (
              <PrefillFieldRow
                key={key}
                fieldKey={key}
                fieldLabel={label}
                mapping={fieldMapping}
                sourceLabel={
                  fieldMapping ? resolveSourceLabel(fieldMapping, graph) : undefined
                }
                onClear={() => onClearMapping(key)}
                onClick={() => setActiveFieldKey(key)}
              />
            );
          })}
        </div>
      </div>

      {activeFieldKey && activeField && (
        <PrefillSourceModal
          fieldLabel={activeField.label}
          candidateGroups={candidateGroups}
          onSelect={handleSelect}
          onClose={() => setActiveFieldKey(null)}
        />
      )}
    </>
  );
}
