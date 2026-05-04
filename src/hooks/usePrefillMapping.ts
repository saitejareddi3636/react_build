import { useState, useCallback } from 'react';
import type { BlueprintGraph, FieldMapping, InputMapping } from '../types/graph';

type AllMappings = Record<string, InputMapping>;

function buildInitialMappings(graph: BlueprintGraph): AllMappings {
  const result: AllMappings = {};
  for (const node of graph.nodes) {
    result[node.id] = { ...node.data.input_mapping };
  }
  return result;
}

export interface UsePrefillMappingResult {
  getMappingForNode: (nodeId: string) => InputMapping;
  setFieldMapping: (nodeId: string, fieldKey: string, mapping: FieldMapping) => void;
  clearFieldMapping: (nodeId: string, fieldKey: string) => void;
}

export function usePrefillMapping(graph: BlueprintGraph): UsePrefillMappingResult {
  const [allMappings, setAllMappings] = useState<AllMappings>(() =>
    buildInitialMappings(graph),
  );

  const getMappingForNode = useCallback(
    (nodeId: string): InputMapping => allMappings[nodeId] ?? {},
    [allMappings],
  );

  const setFieldMapping = useCallback(
    (nodeId: string, fieldKey: string, mapping: FieldMapping) => {
      setAllMappings((prev) => ({
        ...prev,
        [nodeId]: { ...prev[nodeId], [fieldKey]: mapping },
      }));
    },
    [],
  );

  const clearFieldMapping = useCallback((nodeId: string, fieldKey: string) => {
    setAllMappings((prev) => {
      const nodeMapping = { ...prev[nodeId] };
      delete nodeMapping[fieldKey];
      return { ...prev, [nodeId]: nodeMapping };
    });
  }, []);

  return { getMappingForNode, setFieldMapping, clearFieldMapping };
}
