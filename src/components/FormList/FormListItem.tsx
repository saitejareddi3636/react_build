import type { GraphNode } from '../../types/graph';

interface Props {
  node: GraphNode;
  isSelected: boolean;
  onClick: (nodeId: string) => void;
}

export function FormListItem({ node, isSelected, onClick }: Props) {
  return (
    <button
      onClick={() => onClick(node.id)}
      className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
        isSelected
          ? 'bg-blue-50 border-blue-400 text-blue-900'
          : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-800'
      }`}
    >
      <span className="font-medium block">{node.data.name}</span>
      <span className="text-xs text-gray-400 mt-0.5 block">
        {node.data.prerequisites.length === 0
          ? 'No dependencies'
          : `${node.data.prerequisites.length} direct dep${node.data.prerequisites.length > 1 ? 's' : ''}`}
      </span>
    </button>
  );
}
