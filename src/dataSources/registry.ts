import type { BlueprintGraph } from '../types/graph';
import type { DataSource, PrefillCandidate } from './types';
import { formFieldsSource } from './formFieldsSource';
import { globalDataSource } from './globalDataSource';

export interface CandidateGroup {
  id: string;
  label: string;
  candidates: PrefillCandidate[];
}

/**
 * Holds all registered data sources and aggregates their candidates.
 *
 * Usage — add a new source at startup:
 *   defaultRegistry.register(myCustomSource);
 */
export class DataSourceRegistry {
  private readonly sources: DataSource[] = [];

  register(source: DataSource): this {
    this.sources.push(source);
    return this;
  }

  /**
   * Collects candidates from every registered source and groups them.
   * Group order mirrors the order sources were registered.
   */
  getAllCandidates(targetNodeId: string, graph: BlueprintGraph): CandidateGroup[] {
    const allCandidates = this.sources.flatMap((s) =>
      s.getCandidates(targetNodeId, graph),
    );

    const groupMap = new Map<string, CandidateGroup>();
    for (const candidate of allCandidates) {
      if (!groupMap.has(candidate.groupId)) {
        groupMap.set(candidate.groupId, {
          id: candidate.groupId,
          label: candidate.groupLabel,
          candidates: [],
        });
      }
      groupMap.get(candidate.groupId)!.candidates.push(candidate);
    }

    return [...groupMap.values()];
  }
}

export const defaultRegistry = new DataSourceRegistry()
  .register(formFieldsSource)
  .register(globalDataSource);
