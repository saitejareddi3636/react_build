import type { BlueprintGraph } from '../types/graph';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';
const TENANT_ID = import.meta.env.VITE_TENANT_ID ?? '1';
const BLUEPRINT_ID =
  import.meta.env.VITE_BLUEPRINT_ID ?? 'bp_01jk766tckfwx84xjcxazggzyc';

export async function fetchBlueprintGraph(): Promise<BlueprintGraph> {
  const url = `${API_BASE_URL}/api/v1/${TENANT_ID}/actions/blueprints/${BLUEPRINT_ID}/graph`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch graph: ${response.status} ${response.statusText}`);
  }
  return response.json() as Promise<BlueprintGraph>;
}
