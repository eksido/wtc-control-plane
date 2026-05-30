import type { PolicyDecision, PolicyEvaluationInput, PolicyRule } from "../domain/types.js";
import { createId } from "../utils/ids.js";
import { nowIso } from "../utils/time.js";

export type PolicyEngine = {
  evaluate(input: PolicyEvaluationInput, policies: PolicyRule[]): PolicyDecision;
};

export class SimplePolicyEngine implements PolicyEngine {
  evaluate(input: PolicyEvaluationInput, policies: PolicyRule[]): PolicyDecision {
    const matchingPolicies = policies
      .filter((policy) => policy.tenantId === input.tenantId)
      .filter((policy) => policy.status === "active")
      .filter((policy) => matchesAny(policy.subjects, input.subject))
      .filter((policy) => matchesAny(policy.actions, input.action))
      .filter((policy) => matchesAny(policy.resources, input.resource))
      .filter((policy) => conditionsMatch(policy.conditions, input.context))
      .sort((left, right) => {
        const priorityDiff = right.priority - left.priority;
        return priorityDiff === 0 ? left.id.localeCompare(right.id) : priorityDiff;
      });

    const policy = matchingPolicies[0];
    if (policy === undefined) {
      return {
        id: createId("decision"),
        tenantId: input.tenantId,
        input,
        effect: "deny",
        matchedPolicyIds: [],
        reason: "No active policy matched. Default deny.",
        evaluatedAt: nowIso()
      };
    }

    return {
      id: createId("decision"),
      tenantId: input.tenantId,
      input,
      effect: policy.effect,
      matchedPolicyIds: [policy.id],
      reason: `Matched policy ${policy.name}.`,
      evaluatedAt: nowIso()
    };
  }
}

const matchesAny = (patterns: string[], value: string): boolean =>
  patterns.some((pattern) => wildcardMatch(pattern, value));

const wildcardMatch = (pattern: string, value: string): boolean => {
  if (pattern === "*") {
    return true;
  }

  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${escaped}$`, "u").test(value);
};

const conditionsMatch = (
  conditions: Record<string, unknown>,
  context: Record<string, unknown>
): boolean =>
  Object.entries(conditions).every(([key, expectedValue]) => context[key] === expectedValue);
