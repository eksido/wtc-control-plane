import { describe, expect, test } from "vitest";
import { createControlPlane } from "../src/index.js";

const input = {
  tenantId: "demo",
  subject: "agent:codex",
  action: "pull_request.create",
  resource: "github:repository:eksido/CampaignBuilder",
  context: {},
  requestedAt: "2026-05-30T00:00:00.000Z"
};

describe("policy engine", () => {
  test("defaults to deny", async () => {
    const cp = await createControlPlane({ tenantId: "demo", store: "memory" });
    const decision = await cp.evaluatePolicy(input);

    expect(decision.effect).toBe("deny");
    expect(decision.matchedPolicyIds).toEqual([]);
  });

  test("returns allow policy decisions", async () => {
    const cp = await createControlPlane({ tenantId: "demo", store: "memory" });
    await cp.addPolicy({
      id: "policy_allow",
      tenantId: "demo",
      name: "Allow agent PRs",
      description: "Allow agent PR creation.",
      effect: "allow",
      subjects: ["agent:*"],
      actions: ["pull_request.create"],
      resources: ["github:repository:*"],
      conditions: {},
      priority: 10,
      status: "active"
    });

    const decision = await cp.evaluatePolicy(input);

    expect(decision.effect).toBe("allow");
    expect(decision.matchedPolicyIds).toEqual(["policy_allow"]);
  });

  test("returns require approval policy decisions by priority", async () => {
    const cp = await createControlPlane({ tenantId: "demo", store: "memory" });
    await cp.addPolicy({
      id: "policy_allow",
      tenantId: "demo",
      name: "Allow agent PRs",
      description: "Allow agent PR creation.",
      effect: "allow",
      subjects: ["agent:*"],
      actions: ["pull_request.create"],
      resources: ["github:repository:*"],
      conditions: {},
      priority: 10,
      status: "active"
    });
    await cp.addPolicy({
      id: "policy_approval",
      tenantId: "demo",
      name: "Require approval for agent PRs",
      description: "Require approval for agent PR creation.",
      effect: "require_approval",
      subjects: ["agent:*"],
      actions: ["pull_request.create"],
      resources: ["github:repository:*"],
      conditions: {},
      priority: 100,
      status: "active"
    });

    const decision = await cp.evaluatePolicy(input);

    expect(decision.effect).toBe("require_approval");
    expect(decision.matchedPolicyIds).toEqual(["policy_approval"]);
  });

  test("creates an audit event after policy evaluation", async () => {
    const cp = await createControlPlane({ tenantId: "demo", store: "memory" });

    await cp.evaluatePolicy(input);

    const events = await cp.listAuditEvents();
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      actorId: "agent:codex",
      actorType: "agent",
      action: "policy.evaluate",
      outcome: "blocked"
    });
  });
});
