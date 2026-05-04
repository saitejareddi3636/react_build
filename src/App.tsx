import { useState } from 'react';
import { useGraph } from './hooks/useGraph';
import { usePrefillMapping } from './hooks/usePrefillMapping';
import { FormList } from './components/FormList';
import { PrefillPanel } from './components/PrefillPanel';
import { defaultRegistry } from './dataSources/registry';
import type { BlueprintGraph } from './types/graph';

export default function App() {
  const { graph, loading, error } = useGraph();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 text-sm">Loading blueprint…</p>
      </div>
    );
  }

  if (error || !graph) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-sm">
          <p className="font-semibold text-red-500">Could not load blueprint graph</p>
          <p className="text-gray-400 text-sm mt-1">{error ?? 'Unknown error'}</p>
          <p className="text-gray-400 text-sm mt-3">
            Make sure the mock server is running:
          </p>
          <code className="text-xs bg-gray-100 rounded px-2 py-1 block mt-1 text-gray-600">
            npx @avantos/frontendchallengeserver
          </code>
        </div>
      </div>
    );
  }

  return <JourneyBuilder graph={graph} />;
}

function JourneyBuilder({ graph }: { graph: BlueprintGraph }) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const { getMappingForNode, setFieldMapping, clearFieldMapping } =
    usePrefillMapping(graph);

  const selectedNode = selectedNodeId
    ? graph.nodes.find((n) => n.id === selectedNodeId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4 shrink-0">
        <h1 className="text-lg font-bold text-gray-900">{graph.name}</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Select a form to view and configure its prefill mappings
        </p>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar — form list */}
        <aside className="w-64 border-r border-gray-200 bg-white overflow-y-auto p-4 shrink-0">
          <FormList
            graph={graph}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
          />
        </aside>

        {/* Main panel — prefill config */}
        <main className="flex-1 overflow-y-auto p-6">
          {selectedNode ? (
            <div className="max-w-2xl mx-auto bg-white rounded-xl border border-gray-200 p-6">
              <PrefillPanel
                nodeId={selectedNode.id}
                graph={graph}
                mapping={getMappingForNode(selectedNode.id)}
                candidateGroups={defaultRegistry.getAllCandidates(
                  selectedNode.id,
                  graph,
                )}
                onSetMapping={(fieldKey, mapping) =>
                  setFieldMapping(selectedNode.id, fieldKey, mapping)
                }
                onClearMapping={(fieldKey) =>
                  clearFieldMapping(selectedNode.id, fieldKey)
                }
              />
            </div>
          ) : (
            <div className="max-w-2xl mx-auto flex items-center justify-center h-64 rounded-xl border-2 border-dashed border-gray-200">
              <div className="text-center text-gray-400">
                <p className="text-base font-medium">No form selected</p>
                <p className="text-sm mt-1">
                  Choose a form from the sidebar to configure its prefill
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
