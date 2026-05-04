import { describe, it, expect } from 'vitest';
import { getNodeById, getDirectParents, getAncestors } from './dagTraversal';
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

// Graph: A -> B -> D, A -> C -> D
const graph: BlueprintGraph = {
  id: 'test',
  tenant_id: '1',
  name: 'Test',
  description: '',
  nodes: [
    makeNode('A', 'Form A', []),
    makeNode('B', 'Form B', ['A']),
    makeNode('C', 'Form C', ['A']),
    makeNode('D', 'Form D', ['B', 'C']),
  ],
  edges: [
    { source: 'A', target: 'B' },
    { source: 'A', target: 'C' },
    { source: 'B', target: 'D' },
    { source: 'C', target: 'D' },
  ],
  forms: [FORM_DEF],
};

describe('getNodeById', () => {
  it('returns the node with the given id', () => {
    expect(getNodeById('A', graph)?.data.name).toBe('Form A');
  });

  it('returns undefined for unknown id', () => {
    expect(getNodeById('Z', graph)).toBeUndefined();
  });
});

describe('getDirectParents', () => {
  it('returns empty array for a root node', () => {
    expect(getDirectParents('A', graph)).toHaveLength(0);
  });

  it('returns single parent', () => {
    const parents = getDirectParents('B', graph);
    expect(parents).toHaveLength(1);
    expect(parents[0].id).toBe('A');
  });

  it('returns all direct parents', () => {
    const parents = getDirectParents('D', graph);
    const ids = parents.map((n) => n.id).sort();
    expect(ids).toEqual(['B', 'C']);
  });

  it('returns empty array for unknown node', () => {
    expect(getDirectParents('Z', graph)).toHaveLength(0);
  });
});

describe('getAncestors', () => {
  it('returns empty direct and transitive for a root node', () => {
    const { direct, transitive } = getAncestors('A', graph);
    expect(direct).toHaveLength(0);
    expect(transitive).toHaveLength(0);
  });

  it('returns single direct parent and no transitive for a depth-1 node', () => {
    const { direct, transitive } = getAncestors('B', graph);
    expect(direct.map((n) => n.id)).toEqual(['A']);
    expect(transitive).toHaveLength(0);
  });

  it('returns direct and transitive ancestors for a deep node', () => {
    const { direct, transitive } = getAncestors('D', graph);
    expect(direct.map((n) => n.id).sort()).toEqual(['B', 'C']);
    expect(transitive.map((n) => n.id)).toEqual(['A']);
  });

  it('does not include the target node itself', () => {
    const { direct, transitive } = getAncestors('D', graph);
    const allIds = [...direct, ...transitive].map((n) => n.id);
    expect(allIds).not.toContain('D');
  });

  it('does not include a node twice even with diamond dependencies', () => {
    // A appears in both B's and C's chains but should only appear once in transitive
    const { direct, transitive } = getAncestors('D', graph);
    const transitiveIds = transitive.map((n) => n.id);
    expect(transitiveIds.filter((id) => id === 'A')).toHaveLength(1);
  });
});
