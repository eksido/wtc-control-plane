import type { AuditEvent, PolicyDecision, PolicyEvaluationInput } from "../domain/types.js";
import { createId } from "../utils/ids.js";
import { nowIso } from "../utils/time.js";

const actorTypeFromSubject = (subject: string): AuditEvent["actorType"] => {
  if (subject.startsWith("agent:")) {
    return "agent";
  }
  if (subject.startsWith("scanner:")) {
    return "scanner";
  }
  if (subject.startsWith("service:")) {
    return "service";
  }
  return "user";
};

const outcomeFromDecision = (decision: PolicyDecision): AuditEvent["outcome"] => {
  if (decision.effect === "deny") {
    return "blocked";
  }
  if (decision.effect === "require_approval") {
    return "requires_approval";
  }
  return "success";
};

export const createPolicyEvaluationAuditEvent = (
  input: PolicyEvaluationInput,
  decision: PolicyDecision
): AuditEvent => ({
  id: createId("audit"),
  tenantId: input.tenantId,
  actorId: input.subject,
  actorType: actorTypeFromSubject(input.subject),
  action: "policy.evaluate",
  targetType: "policy_decision",
  targetId: decision.id,
  outcome: outcomeFromDecision(decision),
  policyDecisionId: decision.id,
  metadata: {
    requestedAction: input.action,
    requestedResource: input.resource,
    matchedPolicyIds: decision.matchedPolicyIds
  },
  createdAt: nowIso()
});
