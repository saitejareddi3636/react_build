import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import type { BlueprintGraph, FormDefinition, GraphNode } from './types/graph';

vi.mock('./api/graphApi');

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

const mockGraph: BlueprintGraph = {
  id: 'test-bp',
  tenant_id: '1',
  name: 'Onboard Customer',
  description: '',
  nodes: [makeNode('A', 'Form A', []), makeNode('B', 'Form B', ['A'])],
  edges: [{ source: 'A', target: 'B' }],
  forms: [FORM_DEF],
};

describe('App', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('shows a loading indicator while the graph is being fetched', async () => {
    const { fetchBlueprintGraph } = await import('./api/graphApi');
    vi.mocked(fetchBlueprintGraph).mockReturnValue(new Promise(() => {}));
    render(<App />);
    expect(screen.getByText(/loading blueprint/i)).toBeInTheDocument();
  });

  it('shows an error message when the fetch fails', async () => {
    const { fetchBlueprintGraph } = await import('./api/graphApi');
    vi.mocked(fetchBlueprintGraph).mockRejectedValue(new Error('Network error'));
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText(/could not load/i)).toBeInTheDocument();
    });
  });

  it('renders the blueprint name and form list after a successful fetch', async () => {
    const { fetchBlueprintGraph } = await import('./api/graphApi');
    vi.mocked(fetchBlueprintGraph).mockResolvedValue(mockGraph);
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText('Onboard Customer')).toBeInTheDocument();
    });
    expect(screen.getByText('Form A')).toBeInTheDocument();
    expect(screen.getByText('Form B')).toBeInTheDocument();
  });

  it('shows the prefill panel when a form is selected', async () => {
    const { fetchBlueprintGraph } = await import('./api/graphApi');
    vi.mocked(fetchBlueprintGraph).mockResolvedValue(mockGraph);
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => screen.getByText('Form B'));
    await user.click(screen.getByRole('button', { name: /Form B/i }));

    expect(screen.getByText(/Configure which fields/i)).toBeInTheDocument();
  });

  it('opens the prefill source modal when a field is clicked', async () => {
    const { fetchBlueprintGraph } = await import('./api/graphApi');
    vi.mocked(fetchBlueprintGraph).mockResolvedValue(mockGraph);
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => screen.getByText('Form B'));
    await user.click(screen.getByRole('button', { name: /Form B/i }));
    await user.click(screen.getByRole('button', { name: /Configure prefill for Email/i }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Form A (Direct Dependency)')).toBeInTheDocument();
  });
});
