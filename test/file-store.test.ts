import { mkdtemp, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, describe, expect, test } from "vitest";
import { createControlPlane } from "../src/index.js";

let tempDir: string | undefined;

afterEach(async () => {
  if (tempDir !== undefined) {
    await rm(tempDir, { force: true, recursive: true });
    tempDir = undefined;
  }
});

describe("file store", () => {
  test("persists a JSON snapshot to disk", async () => {
    tempDir = await mkdtemp(join(tmpdir(), "wtc-control-plane-"));
    const filePath = join(tempDir, "state.json");

    const cp = await createControlPlane({ tenantId: "demo", store: "file", filePath });
    await cp.registerResource({
      id: "resource_demo",
      tenantId: "demo",
      provider: "github",
      resourceType: "repository",
      name: "CampaignBuilder",
      tags: [],
      metadata: {}
    });

    const persisted = JSON.parse(await readFile(filePath, "utf8"));
    expect(persisted.resources).toHaveLength(1);

    const reloaded = await createControlPlane({ tenantId: "demo", store: "file", filePath });
    expect(await reloaded.getResource("resource_demo")).toMatchObject({
      id: "resource_demo",
      tenantId: "demo"
    });
  });
});
