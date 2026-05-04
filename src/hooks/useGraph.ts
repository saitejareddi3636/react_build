import { useState, useEffect } from 'react';
import type { BlueprintGraph } from '../types/graph';
import { fetchBlueprintGraph } from '../api/graphApi';

export interface UseGraphResult {
  graph: BlueprintGraph | null;
  loading: boolean;
  error: string | null;
}

export function useGraph(): UseGraphResult {
  const [graph, setGraph] = useState<BlueprintGraph | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchBlueprintGraph()
      .then((data) => {
        if (!cancelled) {
          setGraph(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'An unknown error occurred');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { graph, loading, error };
}
