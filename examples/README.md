# Examples

These examples are organized by how a production consumer would use the package.
They do not ship business inventory, policy, evidence, or scanner data. Set the
documented environment variables to point at your own governed JSON files.

## Layout

```text
cli/   Command-line workflows for batch jobs and controlled local state
frontend/  Browser console for snapshot inspection and graph review
node/  Programmatic package usage from Node.js
ops/   Operational checks and package inspection
```

## Required Inputs

The full workflow examples use these environment variables:

```bash
export RESOURCES_JSON=/secure/path/resources.json
export CONTROLS_JSON=/secure/path/controls.json
export POLICIES_JSON=/secure/path/policies.json
export DECISION_INPUT_JSON=/secure/path/policy-evaluation-input.json
```

Optional inputs:

```bash
export CONNECTORS_JSON=/secure/path/connectors.json
export EVIDENCE_JSON=/secure/path/evidence.json
export RISK_SIGNALS_JSON=/secure/path/risk-signals.json
export DEPENDENCY_EDGES_JSON=/secure/path/dependency-edges.json
export SCANNER_FINDINGS_JSON=/secure/path/scanner-findings.json
```

Optional output locations:

```bash
export OUTPUT_DIR=/secure/path/control-plane-output
export STATE_FILE=/secure/path/wtc-control-plane.json
export TENANT_ID=demo
```

Each input file should contain either an array of objects or an object with an
`items` array.

## Useful Examples

Run the full workflow through the Node API:

```bash
RESOURCES_JSON=/secure/path/resources.json \
CONTROLS_JSON=/secure/path/controls.json \
POLICIES_JSON=/secure/path/policies.json \
DECISION_INPUT_JSON=/secure/path/policy-evaluation-input.json \
OUTPUT_DIR=/secure/path/output \
node examples/node/full-pipeline.mjs
```

Validate a snapshot before import or review:

```bash
SNAPSHOT_JSON=/secure/path/wtc-control-plane.json \
node examples/node/validate-snapshot.mjs
```

Run the full workflow through the CLI:

```bash
RESOURCES_JSON=/secure/path/resources.json \
CONTROLS_JSON=/secure/path/controls.json \
POLICIES_JSON=/secure/path/policies.json \
DECISION_INPUT_JSON=/secure/path/policy-evaluation-input.json \
STATE_FILE=/secure/path/wtc-control-plane.json \
./examples/cli/full-pipeline.sh
```

Inspect the npm package contents:

```bash
./examples/ops/inspect-package.sh
```

Run the visual snapshot console:

```bash
npm run dev:frontend
```

Open:

```text
http://localhost:8091
```
