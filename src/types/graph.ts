export interface FieldSchema {
  type: string;
  avantos_type?: string;
  title?: string;
  format?: string;
  items?: { enum?: string[]; type?: string };
  enum?: unknown[] | null;
  uniqueItems?: boolean;
}

export interface UiSchemaElement {
  type: string;
  scope: string;
  label: string;
  options?: Record<string, unknown>;
}

export interface FormDefinition {
  id: string;
  name: string;
  description: string;
  is_reusable: boolean;
  field_schema: {
    type: 'object';
    properties: Record<string, FieldSchema>;
    required?: string[];
  };
  ui_schema: {
    type: string;
    elements: UiSchemaElement[];
  };
}

/** Stored value when a field has a prefill source configured. */
export interface FieldMapping {
  /** Node ID of the source form, or "global" for global data. */
  sourceNodeId: string;
  /** Field key within the source. */
  sourceFieldKey: string;
}

/** Maps a target form's field keys to their configured prefill source, if any. */
export type InputMapping = Record<string, FieldMapping | undefined>;

export interface NodeData {
  id: string;
  component_key: string;
  component_type: string;
  /** References a FormDefinition.id */
  component_id: string;
  name: string;
  /** IDs of GraphNodes this node depends on (direct parents in the DAG). */
  prerequisites: string[];
  input_mapping: InputMapping;
  permitted_roles: string[];
  sla_duration: { number: number; unit: string };
  approval_required: boolean;
  approval_roles: string[];
}

export interface GraphNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: NodeData;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface BlueprintGraph {
  id: string;
  tenant_id: string;
  name: string;
  description: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  forms: FormDefinition[];
  branches?: unknown[];
  triggers?: unknown[];
}
