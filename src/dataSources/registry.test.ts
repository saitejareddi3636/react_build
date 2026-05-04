import { describe, it, expect } from 'vitest';
import { DataSourceRegistry } from './registry';
import type { DataSource, PrefillCandidate } from './types';
import type { BlueprintGraph, FormDefinition, GraphNode } from '../types/graph';

const FORM_DEF: FormDefinition = {
  id: 'f1',
  name: 'test form',
  description: '',
  is_reusable: false,
  field_schema: {
    type: 'object',
    properties: {
      email: { type: 'string', title: 'Email', avantos_type: 'short-text' },
      name: { type: 'string', title: 'Name', avantos_type: 'short-text' },
    },
  },
  ui_schema: { type: 'VerticalLayout', elements: [] },
};

function makeNode(id: string, name: string, prerequisites: string[]): GraphNode {
  return {
    id,
    type: 'form',
    position: { x: 0, y: 0 },
    data: {
      id: `bp_c_${id}`,
      component_key: id,
      component_type: 'form',
      component_id: 'f1',
      name,
      prerequisites,
      input_mapping: {},
      permitted_roles: [],
      sla_duration: { number: 0, unit: 'minutes' },
      approval_required: false,
      approval_roles: [],
    },
  };
}

const mockGraph: BlueprintGraph = {
  id: 'test',
  tenant_id: '1',
  name: 'Test',
  description: '',
  nodes: [makeNode('A', 'Form A', []), makeNode('B', 'Form B', ['A'])],
  edges: [{ source: 'A', target: 'B' }],
  forms: [FORM_DEF],
};

function makeStaticSource(
  id: string,
  groupId: string,
  groupLabel: string,
  candidates: Partial<PrefillCandidate>[],
): DataSource {
  return {
    id,
    label: id,
    getCandidates: () =>
      candidates.map((c, i) => ({
        id: `${id}-${i}`,
        groupId,
        groupLabel,
        fieldKey: `field_${i}`,
        fieldLabel: `Field ${i}`,
        sourceNodeId: 'test',
        sourceFieldKey: `field_${i}`,
        ...c,
      })),
  };
}

describe('DataSourceRegistry', () => {
  it('returns empty groups when no sources are registered', () => {
    const registry = new DataSourceRegistry();
    expect(registry.getAllCandidates('B', mockGraph)).toHaveLength(0);
  });

  it('returns groups from a single registered source', () => {
    const registry = new DataSourceRegistry();
    registry.register(makeStaticSource('src1', 'g1', 'Group 1', [{}]));
    const groups = registry.getAllCandidates('B', mockGraph);
    expect(groups).toHaveLength(1);
    expect(groups[0].label).toBe('Group 1');
    expect(groups[0].candidates).toHaveLength(1);
  });

  it('merges candidates from multiple sources into separate groups', () => {
    const registry = new DataSourceRegistry();
    registry.register(makeStaticSource('src1', 'g1', 'Group 1', [{}, {}]));
    registry.register(makeStaticSource('src2', 'g2', 'Group 2', [{}]));
    const groups = registry.getAllCandidates('B', mockGraph);
    expect(groups).toHaveLength(2);
    expect(groups[0].label).toBe('Group 1');
    expect(groups[1].label).toBe('Group 2');
  });

  it('merges candidates sharing a groupId into one group', () => {
    const registry = new DataSourceRegistry();
    registry.register(makeStaticSource('src1', 'same-group', 'Shared Group', [{}]));
    registry.register(makeStaticSource('src2', 'same-group', 'Shared Group', [{}]));
    const groups = registry.getAllCandidates('B', mockGraph);
    expect(groups).toHaveLength(1);
    expect(groups[0].candidates).toHaveLength(2);
  });

  it('supports chaining .register() calls', () => {
    const registry = new DataSourceRegistry();
    registry
      .register(makeStaticSource('src1', 'g1', 'Group 1', [{}]))
      .register(makeStaticSource('src2', 'g2', 'Group 2', [{}]));
    expect(registry.getAllCandidates('B', mockGraph)).toHaveLength(2);
  });

  it('can add a new custom data source without modifying existing sources', () => {
    const existingRegistry = new DataSourceRegistry();
    existingRegistry.register(makeStaticSource('existing', 'g1', 'Existing', [{}]));

    const customSource = makeStaticSource('custom', 'g-custom', 'Custom Source', [
      { fieldLabel: 'Custom Field' },
    ]);
    existingRegistry.register(customSource);

    const groups = existingRegistry.getAllCandidates('B', mockGraph);
    const groupLabels = groups.map((g) => g.label);
    expect(groupLabels).toContain('Existing');
    expect(groupLabels).toContain('Custom Source');
  });
});
