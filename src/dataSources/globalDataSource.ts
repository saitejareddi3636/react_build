import type { BlueprintGraph } from '../types/graph';
import type { DataSource, PrefillCandidate } from './types';

interface GlobalField {
  key: string;
  label: string;
  groupId: string;
  groupLabel: string;
}

const GLOBAL_FIELDS: GlobalField[] = [
  {
    key: 'org.id',
    label: 'Organization ID',
    groupId: 'global-org',
    groupLabel: 'Client Organization Properties',
  },
  {
    key: 'org.name',
    label: 'Organization Name',
    groupId: 'global-org',
    groupLabel: 'Client Organization Properties',
  },
  {
    key: 'org.email',
    label: 'Organization Email',
    groupId: 'global-org',
    groupLabel: 'Client Organization Properties',
  },
  {
    key: 'action.id',
    label: 'Action ID',
    groupId: 'global-action',
    groupLabel: 'Action Properties',
  },
  {
    key: 'action.name',
    label: 'Action Name',
    groupId: 'global-action',
    groupLabel: 'Action Properties',
  },
  {
    key: 'action.created_at',
    label: 'Action Created At',
    groupId: 'global-action',
    groupLabel: 'Action Properties',
  },
];

/**
 * Provides candidates from static global properties (org and action).
 * These are available as prefill sources for any form regardless of DAG position.
 */
export const globalDataSource: DataSource = {
  id: 'global',
  label: 'Global Data',

  // targetNodeId and graph unused — global fields are always available
  getCandidates(_targetNodeId: string, _graph: BlueprintGraph): PrefillCandidate[] {
    return GLOBAL_FIELDS.map((field) => ({
      id: `global::${field.key}`,
      groupId: field.groupId,
      groupLabel: field.groupLabel,
      fieldKey: field.key,
      fieldLabel: field.label,
      sourceNodeId: 'global',
      sourceFieldKey: field.key,
    }));
  },
};
