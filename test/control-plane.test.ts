import { describe, expect, test } from "vitest";
import { createControlPlane } from "../src/index.js";

describe("control plane", () => {
  test("creates a control plane and registers resources and controls", async () => {
    const cp = await createControlPlane({ tenantId: "demo", store: "memory" });

    const resource = await cp.registerResource({
      tenantId: "demo",
      provider: "github",
      resourceType: "repository",
      name: "CampaignBuilder",
      tags: ["critical"],
      metadata: {}
    });

    const control = await cp.registerControl({
      tenantId: "demo",
      code: "WTC-AI-001",
      title: "Agent writes require approval",
      description: "Agent write actions must require explicit approval.",
      category: "ai-governance",
      frameworkRefs: ["WTC"],
      appliesTo: ["repository"],
      severity: "high",
      status: "active"
    });

    expect(await cp.getResource(resource.id)).toEqual(resource);
    expect(await cp.getControl(control.id)).toEqual(control);
    expect(await cp.listResources()).toHaveLength(1);
    expect(await cp.listControls()).toHaveLength(1);
  });

  test("exports and imports snapshots", async () => {
    const source = await createControlPlane({ tenantId: "demo", store: "memory" });
    await source.registerResource({
      id: "resource_demo",
      tenantId: "demo",
      provider: "github",
      resourceType: "repository",
      name: "CampaignBuilder",
      tags: [],
      metadata: {}
    });

    const target = await createControlPlane({ tenantId: "demo", store: "memory" });
    await target.importSnapshot(await source.exportSnapshot());

    expect(await target.getResource("resource_demo")).toMatchObject({
      id: "resource_demo",
      tenantId: "demo"
    });
  });
});
