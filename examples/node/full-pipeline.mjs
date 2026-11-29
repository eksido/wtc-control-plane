#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createControlPlane } from "@eksido/wtc-control-plane";

const required = ["RESOURCES_JSON", "CONTROLS_JSON", "POLICIES_JSON", "DECISION_INPUT_JSON"];
for (const name of required) {
  if (!process.env[name]) {
    throw new Error(`Set ${name} to a governed control-plane JSON file`);
  }
}

const optionalCollections = [
  ["CONNECTORS_JSON", "registerConnector", "connectors"],
  ["EVIDENCE_JSON", "addEvidence", "evidence"],
  ["RISK_SIGNALS_JSON", "addRiskSignal", "riskSignals"],
  ["DEPENDENCY_EDGES_JSON", "addDependencyEdge", "dependencyEdges"],
  ["SCANNER_FINDINGS_JSON", "addExternalScannerFinding", "scannerFindings"]
];

const tenantId = process.env.TENANT_ID || "demo";
const outputDir = process.env.OUTPUT_DIR || "control-plane-output";

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

async function readItems(path) {
  const payload = await readJson(path);
  if (Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload.items)) {
    return payload.items;
  }
  throw new Error(`${path} must contain an array or an object with an items array`);
}

async function writeJson(path, payload) {
  await writeFile(path, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

async function addItems(cp, path, methodName) {
  const items = await readItems(path);
  for (const item of items) {
    await cp[methodName](item);
  }
  return items.length;
}

await mkdir(outputDir, { recursive: true });

const cp = await createControlPlane({
  tenantId,
  store: "memory"
});

const counts = {
  resources: await addItems(cp, process.env.RESOURCES_JSON, "registerResource"),
  controls: await addItems(cp, process.env.CONTROLS_JSON, "registerControl"),
  policies: await addItems(cp, process.env.POLICIES_JSON, "addPolicy"),
  connectors: 0,
  evidence: 0,
  riskSignals: 0,
  dependencyEdges: 0,
  scannerFindings: 0
};

for (const [envName, methodName, countKey] of optionalCollections) {
  if (process.env[envName]) {
    counts[countKey] = await addItems(cp, process.env[envName], methodName);
  }
}

const decisionInput = await readJson(process.env.DECISION_INPUT_JSON);
const decision = await cp.evaluatePolicy(decisionInput);
const snapshot = await cp.exportSnapshot();

await writeJson(join(outputDir, "policy-decision.json"), decision);
await writeJson(join(outputDir, "control-plane-snapshot.json"), snapshot);
await writeJson(join(outputDir, "audit-events.json"), await cp.listAuditEvents());

console.log(
  JSON.stringify(
    {
      outputDir,
      tenantId,
      counts,
      decision: {
        effect: decision.effect,
        matchedPolicyIds: decision.matchedPolicyIds,
        reason: decision.reason
      },
      auditEvents: snapshot.auditEvents.length
    },
    null,
    2
  )
);
