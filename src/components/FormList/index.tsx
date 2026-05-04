import type { BlueprintGraph } from '../../types/graph';
import { FormListItem } from './FormListItem';

interface Props {
  graph: BlueprintGraph;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

export function FormList({ graph, selectedNodeId, onSelectNode }: Props) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Forms
      </h2>
      <div className="space-y-2">
        {graph.nodes.map((node) => (
          <FormListItem
            key={node.id}
            node={node}
            isSelected={node.id === selectedNodeId}
            onClick={onSelectNode}
          />
        ))}
      </div>
    </div>
  );
}
