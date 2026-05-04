# Journey Builder — Prefill Configuration UI

A React + TypeScript application that renders an action blueprint DAG as a list of forms and lets users configure field-level prefill mappings.

## Prerequisites

- Node.js 18+
- The [Avantos mock server](https://github.com/mosaic-avantos/frontendchallengeserver) running locally

## Running locally

```bash
# 1. Start the mock API server (port 3000)
git clone https://github.com/mosaic-avantos/frontendchallengeserver
cd frontendchallengeserver && npm install && node index.js

# 2. In a separate terminal, install and start the UI
cd journey-builder
npm install
npm run dev        # http://localhost:5173
```

## Running tests

```bash
npm test              # single run
npm run test:watch    # watch mode
npm run test:coverage # with coverage report
```

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:3000` | Mock server base URL |
| `VITE_TENANT_ID` | `1` | Tenant ID path segment |
| `VITE_BLUEPRINT_ID` | `bp_01jk766tckfwx84xjcxazggzyc` | Blueprint ID path segment |

Create a `.env.local` file to override defaults.

## Architecture

```
src/
├── api/               # Fetch layer (single fetchBlueprintGraph function)
├── types/graph.ts     # All shared TypeScript types
├── lib/
│   └── dagTraversal   # Pure DAG utilities: getDirectParents, getAncestors
├── dataSources/       # Pluggable prefill data source system
│   ├── types.ts           # DataSource interface + PrefillCandidate type
│   ├── formFieldsSource   # Upstream form fields (direct + transitive)
│   ├── globalDataSource   # Static global properties (org, action)
│   └── registry           # Aggregates all sources; produces CandidateGroups
├── hooks/
│   ├── useGraph           # Fetch + cache the blueprint graph
│   └── usePrefillMapping  # Manage per-node input_mapping state
└── components/
    ├── FormList/          # Sidebar list of form nodes
    ├── PrefillPanel/      # Field-level mapping rows for a selected form
    └── PrefillSourceModal/# Modal for picking a prefill source
```

## How to add a new prefill data source

The system is designed around the `DataSource` interface in `src/dataSources/types.ts`:

```ts
interface DataSource {
  readonly id: string;
  readonly label: string;
  getCandidates(targetNodeId: string, graph: BlueprintGraph): PrefillCandidate[];
}
```

### Step-by-step

1. **Create the source file** in `src/dataSources/`:

```ts
// src/dataSources/userProfileSource.ts
import type { DataSource, PrefillCandidate } from './types';
import type { BlueprintGraph } from '../types/graph';

export const userProfileSource: DataSource = {
  id: 'user-profile',
  label: 'User Profile',

  getCandidates(_targetNodeId: string, _graph: BlueprintGraph): PrefillCandidate[] {
    return [
      {
        id: 'user::first_name',
        groupId: 'global-user',
        groupLabel: 'Current User',
        fieldKey: 'user.first_name',
        fieldLabel: 'First Name',
        sourceNodeId: 'global',
        sourceFieldKey: 'user.first_name',
      },
      // ... more fields
    ];
  },
};
```

2. **Register it** in `src/dataSources/registry.ts`:

```ts
import { userProfileSource } from './userProfileSource';

export const defaultRegistry = new DataSourceRegistry()
  .register(formFieldsSource)
  .register(globalDataSource)
  .register(userProfileSource); // ← add here
```

The new source's candidates will appear automatically in the prefill modal under a new group, ordered after existing groups. No component changes required.

## Key design decisions

- **`DataSource` interface as the extension point** — each source is independent and only knows how to produce candidates. The registry handles aggregation and grouping.
- **Prefill state is local** — `usePrefillMapping` manages a copy of `input_mapping` per node. In a real app, mutations would be sent to an API.
- **DAG traversal is pure** — `dagTraversal.ts` has no side effects and is fully unit-tested. Direct vs. transitive ancestors are distinguished so the modal can label them clearly.
- **`formFieldsSource` depends on `dagTraversal`** — but `globalDataSource` does not. New sources can be completely independent of the graph structure.
