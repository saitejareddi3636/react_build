import type { FieldMapping } from '../../types/graph';

interface Props {
  fieldKey: string;
  fieldLabel: string;
  mapping: FieldMapping | undefined;
  /** Resolved human-readable source string, e.g. "Form A • Email" */
  sourceLabel: string | undefined;
  onClear: () => void;
  onClick: () => void;
}

export function PrefillFieldRow({
  fieldKey,
  fieldLabel,
  mapping,
  sourceLabel,
  onClear,
  onClick,
}: Props) {
  const isMapped = mapping !== undefined;

  return (
    <div
      className={`flex items-center justify-between px-4 py-3 rounded-lg border transition-colors ${
        isMapped
          ? 'bg-white border-gray-200'
          : 'bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer'
      }`}
      onClick={isMapped ? undefined : onClick}
      role={isMapped ? undefined : 'button'}
      tabIndex={isMapped ? undefined : 0}
      onKeyDown={isMapped ? undefined : (e) => e.key === 'Enter' && onClick()}
      aria-label={isMapped ? undefined : `Configure prefill for ${fieldLabel}`}
    >
      <div className="flex-1 min-w-0">
        <span className="font-medium text-gray-800 block">{fieldLabel}</span>
        <span className="text-xs text-gray-400 font-mono">{fieldKey}</span>
      </div>

      <div className="ml-4 flex items-center gap-2 shrink-0">
        {isMapped && sourceLabel ? (
          <>
            <span className="text-sm text-blue-700 bg-blue-50 border border-blue-200 px-2 py-1 rounded max-w-[200px] truncate">
              {sourceLabel}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50"
              aria-label={`Clear prefill for ${fieldLabel}`}
              title="Clear prefill"
            >
              ✕
            </button>
          </>
        ) : (
          <span className="text-sm text-gray-400 italic">Click to configure</span>
        )}
      </div>
    </div>
  );
}
