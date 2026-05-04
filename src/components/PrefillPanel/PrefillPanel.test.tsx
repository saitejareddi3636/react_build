import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { PrefillPanel } from './index';
import { defaultRegistry } from '../../dataSources/registry';
import type {
  BlueprintGraph,
  FieldMapping,
  FormDefinition,
  GraphNode,
  InputMapping,
} from '../../types/graph';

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
      button_field: { type: 'object', avantos_type: 'button', title: 'Submit' },
    },
  },
  ui_schema: { type: 'VerticalLayout', elements: [] },
};

function makeNode(id: string, nodeName: string, prerequisites: string[]): GraphNode {
  return {
    id,
    type: 'form',
    position: { x: 0, y: 0 },
    data: {
      id: `bp_c_${id}`,
      component_key: id,
      component_type: 'form',
      component_id: 'f1',
      name: nodeName,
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

function ControlledPanel({ nodeId }: { nodeId: string }) {
  const [mapping, setMapping] = useState<InputMapping>({});
  return (
    <PrefillPanel
      nodeId={nodeId}
      graph={mockGraph}
      mapping={mapping}
      candidateGroups={defaultRegistry.getAllCandidates(nodeId, mockGraph)}
      onSetMapping={(key, m: FieldMapping) =>
        setMapping((prev) => ({ ...prev, [key]: m }))
      }
      onClearMapping={(key) =>
        setMapping((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        })
      }
    />
  );
}

describe('PrefillPanel', () => {
  it('renders all non-button fields for the selected form', () => {
    render(<ControlledPanel nodeId="B" />);
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.queryByText('Submit')).not.toBeInTheDocument();
  });

  it('shows "Click to configure" for unmapped fields', () => {
    render(<ControlledPanel nodeId="B" />);
    expect(screen.getAllByText('Click to configure')).toHaveLength(2);
  });

  it('opens the modal when an unmapped field is clicked', async () => {
    const user = userEvent.setup();
    render(<ControlledPanel nodeId="B" />);
    await user.click(screen.getByRole('button', { name: /Configure prefill for Email/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('closes the modal after selecting a source', async () => {
    const user = userEvent.setup();
    render(<ControlledPanel nodeId="B" />);
    await user.click(screen.getByRole('button', { name: /Configure prefill for Email/i }));

    const dialog = screen.getByRole('dialog');
    const emailOption = within(dialog).getAllByRole('button').find((btn) =>
      btn.textContent?.includes('Email') && !btn.textContent?.includes('Close'),
    );
    await user.click(emailOption!);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the source label after a mapping is configured', async () => {
    const user = userEvent.setup();
    render(<ControlledPanel nodeId="B" />);
    await user.click(screen.getByRole('button', { name: /Configure prefill for Email/i }));

    const dialog = screen.getByRole('dialog');
    // Click "Email" in the "Form A (Direct Dependency)" group
    const emailOptions = within(dialog).getAllByRole('button');
    const formAEmail = emailOptions.find((btn) => btn.textContent?.includes('email'));
    await user.click(formAEmail!);

    expect(screen.getByText(/Form A/)).toBeInTheDocument();
  });

  it('removes the mapping and shows "Click to configure" after clearing', async () => {
    const user = userEvent.setup();
    render(<ControlledPanel nodeId="B" />);

    // Configure a mapping first
    await user.click(screen.getByRole('button', { name: /Configure prefill for Email/i }));
    const dialog = screen.getByRole('dialog');
    // Skip the Close button (index 0) and pick the first candidate option
    const firstOption = within(dialog).getAllByRole('button').find(
      (btn) => btn.getAttribute('aria-label') !== 'Close modal',
    )!;
    await user.click(firstOption);

    // Clear it
    const clearButton = screen.getByRole('button', { name: /Clear prefill for Email/i });
    await user.click(clearButton);

    expect(screen.getAllByText('Click to configure')).toHaveLength(2);
  });

  it('shows the node name in the panel heading', () => {
    render(<ControlledPanel nodeId="B" />);
    expect(screen.getByText('Form B')).toBeInTheDocument();
  });

  it('displays global data source options in the modal', async () => {
    const user = userEvent.setup();
    render(<ControlledPanel nodeId="B" />);
    await user.click(screen.getByRole('button', { name: /Configure prefill for Email/i }));
    expect(screen.getByText('Client Organization Properties')).toBeInTheDocument();
    expect(screen.getByText('Action Properties')).toBeInTheDocument();
  });
});
