import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormList } from './index';
import type { BlueprintGraph, GraphNode } from '../../types/graph';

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
  name: 'Test Blueprint',
  description: '',
  nodes: [
    makeNode('A', 'Form A', []),
    makeNode('B', 'Form B', ['A']),
    makeNode('C', 'Form C', ['A', 'B']),
  ],
  edges: [],
  forms: [],
};

describe('FormList', () => {
  it('renders the name of each form node', () => {
    render(
      <FormList graph={mockGraph} selectedNodeId={null} onSelectNode={vi.fn()} />,
    );
    expect(screen.getByText('Form A')).toBeInTheDocument();
    expect(screen.getByText('Form B')).toBeInTheDocument();
    expect(screen.getByText('Form C')).toBeInTheDocument();
  });

  it('calls onSelectNode with the node id when a form is clicked', async () => {
    const onSelectNode = vi.fn();
    const user = userEvent.setup();
    render(
      <FormList graph={mockGraph} selectedNodeId={null} onSelectNode={onSelectNode} />,
    );
    await user.click(screen.getByRole('button', { name: /Form B/i }));
    expect(onSelectNode).toHaveBeenCalledWith('B');
  });

  it('shows dependency count for forms that have prerequisites', () => {
    render(
      <FormList graph={mockGraph} selectedNodeId={null} onSelectNode={vi.fn()} />,
    );
    expect(screen.getByText(/2 direct deps/i)).toBeInTheDocument();
  });

  it('shows "No dependencies" for root forms', () => {
    render(
      <FormList graph={mockGraph} selectedNodeId={null} onSelectNode={vi.fn()} />,
    );
    expect(screen.getByText('No dependencies')).toBeInTheDocument();
  });

  it('visually highlights the selected node', () => {
    render(
      <FormList graph={mockGraph} selectedNodeId="B" onSelectNode={vi.fn()} />,
    );
    const selectedButton = screen.getByRole('button', { name: /Form B/i });
    expect(selectedButton.className).toMatch(/blue/);
  });
});
