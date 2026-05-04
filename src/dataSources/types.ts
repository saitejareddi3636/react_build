import type { BlueprintGraph } from '../types/graph';

/** A single selectable option in the prefill source modal. */
export interface PrefillCandidate {
  /** Unique composite ID (e.g. "nodeId::fieldKey" or "global::key"). */
  id: string;
  /** ID of the group this candidate belongs to. */
  groupId: string;
  /** Human-readable group heading (e.g. "Form B (Direct Dependency)"). */
  groupLabel: string;
  /** Field key in the source (e.g. "email"). */
  fieldKey: string;
  /** Human-readable field name (e.g. "Email"). */
  fieldLabel: string;
  /** Node ID of the source form, or "global" for global properties. */
  sourceNodeId: string;
  /** Field key to store in the mapping. */
  sourceFieldKey: string;
}

/**
 * Extensible interface for prefill data sources.
 *
 * To add a new source:
 *   1. Implement this interface.
 *   2. Register it with `defaultRegistry.register(yourSource)` in registry.ts.
 *
 * The source is responsible for:
 *   - Determining which groups and candidates are relevant for a given target form node.
 *   - Returning the `sourceNodeId` and `sourceFieldKey` that will be stored in the mapping.
 */
export interface DataSource {
  readonly id: string;
  readonly label: string;
  getCandidates(targetNodeId: string, graph: BlueprintGraph): PrefillCandidate[];
}
