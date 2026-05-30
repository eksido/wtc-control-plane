import { z } from "zod";

const metadataSchema = z.record(z.string(), z.unknown());
const stringArraySchema = z.array(z.string());
const isoDateSchema = z.string().datetime({ offset: true });

export const actorTypeSchema = z.enum(["user", "service", "agent", "scanner"]);
export const environmentSchema = z.enum(["dev", "test", "prod"]);
export const severitySchema = z.enum(["low", "medium", "high", "critical"]);
export const controlStatusSchema = z.enum(["draft", "active", "deprecated"]);
export const connectorAuthTypeSchema = z.enum([
  "none",
  "api_key",
  "oauth2",
  "oidc",
  "service_account"
]);
export const connectorStatusSchema = z.enum(["draft", "active", "disabled"]);
export const policyEffectSchema = z.enum(["allow", "deny", "require_approval", "redact"]);
export const policyStatusSchema = z.enum(["draft", "active", "disabled"]);
export const evidenceSourceTypeSchema = z.enum([
  "document",
  "scan",
  "audit_log",
  "screenshot",
  "api_response",
  "manual"
]);
export const riskStatusSchema = z.enum(["open", "accepted", "mitigated", "false_positive"]);
export const dependencyRelationshipTypeSchema = z.enum([
  "depends_on",
  "sends_data_to",
  "reads_from",
  "writes_to",
  "owned_by",
  "exposes_to_agent"
]);
export const auditOutcomeSchema = z.enum(["success", "failure", "blocked", "requires_approval"]);

export const tenantContextSchema = z.object({
  tenantId: z.string().min(1),
  environment: environmentSchema,
  actorId: z.string().min(1).optional(),
  actorType: actorTypeSchema.optional()
});

export const wtcResourceSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  provider: z.string().min(1),
  resourceType: z.string().min(1),
  name: z.string().min(1),
  externalId: z.string().min(1).optional(),
  owner: z.string().min(1).optional(),
  tags: stringArraySchema,
  metadata: metadataSchema,
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema
});

export const createWtcResourceSchema = wtcResourceSchema
  .omit({ id: true, createdAt: true, updatedAt: true })
  .extend({
    id: z.string().min(1).optional(),
    createdAt: isoDateSchema.optional(),
    updatedAt: isoDateSchema.optional(),
    tags: stringArraySchema.default([]),
    metadata: metadataSchema.default({})
  });

export const controlObjectSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  code: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  frameworkRefs: stringArraySchema,
  appliesTo: stringArraySchema,
  severity: severitySchema,
  status: controlStatusSchema,
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema
});

export const createControlObjectSchema = controlObjectSchema
  .omit({ id: true, createdAt: true, updatedAt: true })
  .extend({
    id: z.string().min(1).optional(),
    createdAt: isoDateSchema.optional(),
    updatedAt: isoDateSchema.optional(),
    frameworkRefs: stringArraySchema.default([]),
    appliesTo: stringArraySchema.default([])
  });

export const connectorManifestSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  name: z.string().min(1),
  provider: z.string().min(1),
  version: z.string().min(1),
  capabilities: stringArraySchema,
  authType: connectorAuthTypeSchema,
  status: connectorStatusSchema,
  metadata: metadataSchema
});

export const createConnectorManifestSchema = connectorManifestSchema.extend({
  id: z.string().min(1).optional(),
  capabilities: stringArraySchema.default([]),
  metadata: metadataSchema.default({})
});

export const policyRuleSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  effect: policyEffectSchema,
  subjects: stringArraySchema,
  actions: stringArraySchema,
  resources: stringArraySchema,
  conditions: metadataSchema,
  priority: z.number().int(),
  status: policyStatusSchema
});

export const createPolicyRuleSchema = policyRuleSchema.extend({
  id: z.string().min(1).optional(),
  subjects: stringArraySchema.default(["*"]),
  actions: stringArraySchema.default(["*"]),
  resources: stringArraySchema.default(["*"]),
  conditions: metadataSchema.default({})
});

export const policyEvaluationInputSchema = z.object({
  tenantId: z.string().min(1),
  subject: z.string().min(1),
  action: z.string().min(1),
  resource: z.string().min(1),
  context: metadataSchema,
  requestedAt: isoDateSchema
});

export const policyDecisionSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  input: policyEvaluationInputSchema,
  effect: policyEffectSchema,
  matchedPolicyIds: stringArraySchema,
  reason: z.string().min(1),
  evaluatedAt: isoDateSchema
});

export const evidenceRefSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  source: z.string().min(1),
  sourceType: evidenceSourceTypeSchema,
  uri: z.string().min(1).optional(),
  hash: z.string().min(1).optional(),
  title: z.string().min(1),
  description: z.string().min(1).optional(),
  relatedResourceIds: stringArraySchema,
  relatedControlIds: stringArraySchema,
  metadata: metadataSchema,
  createdAt: isoDateSchema
});

export const createEvidenceRefSchema = evidenceRefSchema
  .omit({ id: true, createdAt: true })
  .extend({
    id: z.string().min(1).optional(),
    createdAt: isoDateSchema.optional(),
    relatedResourceIds: stringArraySchema.default([]),
    relatedControlIds: stringArraySchema.default([]),
    metadata: metadataSchema.default({})
  });

export const riskSignalSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  source: z.string().min(1),
  severity: severitySchema,
  score: z.number().min(0),
  title: z.string().min(1),
  description: z.string().min(1),
  relatedResourceIds: stringArraySchema,
  relatedControlIds: stringArraySchema,
  evidenceIds: stringArraySchema,
  status: riskStatusSchema,
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema
});

export const createRiskSignalSchema = riskSignalSchema
  .omit({ id: true, createdAt: true, updatedAt: true })
  .extend({
    id: z.string().min(1).optional(),
    createdAt: isoDateSchema.optional(),
    updatedAt: isoDateSchema.optional(),
    relatedResourceIds: stringArraySchema.default([]),
    relatedControlIds: stringArraySchema.default([]),
    evidenceIds: stringArraySchema.default([])
  });

export const dependencyEdgeSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  fromResourceId: z.string().min(1),
  toResourceId: z.string().min(1),
  relationshipType: dependencyRelationshipTypeSchema,
  metadata: metadataSchema,
  createdAt: isoDateSchema
});

export const createDependencyEdgeSchema = dependencyEdgeSchema
  .omit({ id: true, createdAt: true })
  .extend({
    id: z.string().min(1).optional(),
    createdAt: isoDateSchema.optional(),
    metadata: metadataSchema.default({})
  });

export const auditEventSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  actorId: z.string().min(1),
  actorType: actorTypeSchema,
  action: z.string().min(1),
  targetType: z.string().min(1),
  targetId: z.string().min(1),
  outcome: auditOutcomeSchema,
  policyDecisionId: z.string().min(1).optional(),
  metadata: metadataSchema,
  createdAt: isoDateSchema
});

export const createAuditEventSchema = auditEventSchema
  .omit({ id: true, createdAt: true })
  .extend({
    id: z.string().min(1).optional(),
    createdAt: isoDateSchema.optional(),
    metadata: metadataSchema.default({})
  });

export const externalScannerFindingSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  scanner: z.string().min(1),
  provider: z.string().min(1),
  externalFindingId: z.string().min(1),
  resourceExternalId: z.string().min(1).optional(),
  checkId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  severity: severitySchema,
  status: z.string().min(1),
  raw: z.unknown(),
  evidenceIds: stringArraySchema,
  createdAt: isoDateSchema
});

export const createExternalScannerFindingSchema = externalScannerFindingSchema
  .omit({ id: true, createdAt: true })
  .extend({
    id: z.string().min(1).optional(),
    createdAt: isoDateSchema.optional(),
    evidenceIds: stringArraySchema.default([])
  });

export const controlPlaneSnapshotSchema = z.object({
  version: z.literal(1),
  exportedAt: isoDateSchema,
  resources: z.array(wtcResourceSchema),
  controls: z.array(controlObjectSchema),
  connectors: z.array(connectorManifestSchema),
  policies: z.array(policyRuleSchema),
  evidence: z.array(evidenceRefSchema),
  riskSignals: z.array(riskSignalSchema),
  dependencyEdges: z.array(dependencyEdgeSchema),
  auditEvents: z.array(auditEventSchema),
  scannerFindings: z.array(externalScannerFindingSchema)
});
