import { useEffect, useRef } from 'react';
import type { CandidateGroup } from '../../dataSources/registry';
import type { PrefillCandidate } from '../../dataSources/types';

interface Props {
  fieldLabel: string;
  candidateGroups: CandidateGroup[];
  onSelect: (candidate: PrefillCandidate) => void;
  onClose: () => void;
}

export function PrefillSourceModal({ fieldLabel, candidateGroups, onSelect, onClose }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Trap focus within the modal
  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Select prefill source for ${fieldLabel}`}
        tabIndex={-1}
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[75vh] flex flex-col outline-none"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 flex items-start justify-between shrink-0">
          <div>
            <h3 className="font-semibold text-gray-900">Select Prefill Source</h3>
            <p className="text-sm text-gray-500 mt-0.5">
              Prefill for:{' '}
              <span className="font-medium text-gray-700">{fieldLabel}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded ml-4 shrink-0"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Source groups */}
        <div className="overflow-y-auto flex-1 p-4 space-y-5">
          {candidateGroups.length === 0 ? (
            <p className="text-gray-400 text-center py-8 text-sm">
              No prefill sources available for this form.
            </p>
          ) : (
            candidateGroups.map((group) => (
              <div key={group.id}>
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
                  {group.label}
                </h4>
                <div className="space-y-0.5">
                  {group.candidates.map((candidate) => (
                    <button
                      key={candidate.id}
                      onClick={() => onSelect(candidate)}
                      className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-blue-50 hover:text-blue-800 transition-colors group"
                    >
                      <span className="text-sm font-medium text-gray-700 group-hover:text-blue-800">
                        {candidate.fieldLabel}
                      </span>
                      <span className="ml-2 text-xs text-gray-400 font-mono group-hover:text-blue-500">
                        {candidate.fieldKey}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
