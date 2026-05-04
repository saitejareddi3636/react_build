import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PrefillSourceModal } from './index';
import type { CandidateGroup } from '../../dataSources/registry';

const groups: CandidateGroup[] = [
  {
    id: 'g1',
    label: 'Form A (Direct Dependency)',
    candidates: [
      {
        id: 'A::email',
        groupId: 'g1',
        groupLabel: 'Form A (Direct Dependency)',
        fieldKey: 'email',
        fieldLabel: 'Email',
        sourceNodeId: 'A',
        sourceFieldKey: 'email',
      },
      {
        id: 'A::name',
        groupId: 'g1',
        groupLabel: 'Form A (Direct Dependency)',
        fieldKey: 'name',
        fieldLabel: 'Name',
        sourceNodeId: 'A',
        sourceFieldKey: 'name',
      },
    ],
  },
  {
    id: 'g2',
    label: 'Client Organization Properties',
    candidates: [
      {
        id: 'global::org.id',
        groupId: 'g2',
        groupLabel: 'Client Organization Properties',
        fieldKey: 'org.id',
        fieldLabel: 'Organization ID',
        sourceNodeId: 'global',
        sourceFieldKey: 'org.id',
      },
    ],
  },
];

describe('PrefillSourceModal', () => {
  it('displays the target field label', () => {
    render(
      <PrefillSourceModal
        fieldLabel="Email"
        candidateGroups={groups}
        onSelect={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    // The dialog aria-label includes the field label; also appears in the header subtitle
    expect(screen.getByRole('dialog')).toHaveAccessibleName(/Email/);
  });

  it('renders all group headings', () => {
    render(
      <PrefillSourceModal
        fieldLabel="Email"
        candidateGroups={groups}
        onSelect={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(
      screen.getByText('Form A (Direct Dependency)'),
    ).toBeInTheDocument();
    expect(screen.getByText('Client Organization Properties')).toBeInTheDocument();
  });

  it('renders all candidate options', () => {
    render(
      <PrefillSourceModal
        fieldLabel="Email"
        candidateGroups={groups}
        onSelect={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: /Email/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Name/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Organization ID/i })).toBeInTheDocument();
  });

  it('calls onSelect with the candidate when an option is clicked', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(
      <PrefillSourceModal
        fieldLabel="Email"
        candidateGroups={groups}
        onSelect={onSelect}
        onClose={vi.fn()}
      />,
    );
    await user.click(screen.getByRole('button', { name: /Organization ID/i }));
    expect(onSelect).toHaveBeenCalledWith(groups[1].candidates[0]);
  });

  it('calls onClose when the close button is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <PrefillSourceModal
        fieldLabel="Email"
        candidateGroups={groups}
        onSelect={vi.fn()}
        onClose={onClose}
      />,
    );
    await user.click(screen.getByRole('button', { name: /close modal/i }));
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when Escape is pressed', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <PrefillSourceModal
        fieldLabel="Email"
        candidateGroups={groups}
        onSelect={vi.fn()}
        onClose={onClose}
      />,
    );
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('shows an empty state message when no candidate groups are provided', () => {
    render(
      <PrefillSourceModal
        fieldLabel="Email"
        candidateGroups={[]}
        onSelect={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getByText(/No prefill sources available/i)).toBeInTheDocument();
  });
});
