#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { controlPlaneSnapshotSchema } from "@eksido/wtc-control-plane";

if (!process.env.SNAPSHOT_JSON) {
  throw new Error("Set SNAPSHOT_JSON to a control-plane snapshot JSON file");
}

const snapshot = controlPlaneSnapshotSchema.parse(
  JSON.parse(await readFile(process.env.SNAPSHOT_JSON, "utf8"))
);

console.log(
  JSON.stringify(
    {
      status: "valid",
      version: snapshot.version,
      exportedAt: snapshot.exportedAt,
      counts: {
        resources: snapshot.resources.length,
        controls: snapshot.controls.length,
        connectors: snapshot.connectors.length,
        policies: snapshot.policies.length,
        evidence: snapshot.evidence.length,
        riskSignals: snapshot.riskSignals.length,
        dependencyEdges: snapshot.dependencyEdges.length,
        auditEvents: snapshot.auditEvents.length,
        scannerFindings: snapshot.scannerFindings.length
      }
    },
    null,
    2
  )
);
