import type { z } from "zod";
import type {
  auditEventSchema,
  controlObjectSchema,
  controlPlaneSnapshotSchema,
  connectorManifestSchema,
  dependencyEdgeSchema,
  evidenceRefSchema,
  externalScannerFindingSchema,
  policyDecisionSchema,
  policyEvaluationInputSchema,
  policyRuleSchema,
  riskSignalSchema,
  tenantContextSchema,
  wtcResourceSchema,
  createAuditEventSchema,
  createControlObjectSchema,
  createConnectorManifestSchema,
  createDependencyEdgeSchema,
  createEvidenceRefSchema,
  createExternalScannerFindingSchema,
  createPolicyRuleSchema,
  createRiskSignalSchema,
  createWtcResourceSchema
} from "./schemas.js";

export type TenantContext = z.infer<typeof tenantContextSchema>;
export type WtcResource = z.infer<typeof wtcResourceSchema>;
export type CreateWtcResource = z.input<typeof createWtcResourceSchema>;
export type ControlObject = z.infer<typeof controlObjectSchema>;
export type CreateControlObject = z.input<typeof createControlObjectSchema>;
export type ConnectorManifest = z.infer<typeof connectorManifestSchema>;
export type CreateConnectorManifest = z.input<typeof createConnectorManifestSchema>;
export type PolicyRule = z.infer<typeof policyRuleSchema>;
export type CreatePolicyRule = z.input<typeof createPolicyRuleSchema>;
export type PolicyEvaluationInput = z.infer<typeof policyEvaluationInputSchema>;
export type PolicyDecision = z.infer<typeof policyDecisionSchema>;
export type EvidenceRef = z.infer<typeof evidenceRefSchema>;
export type CreateEvidenceRef = z.input<typeof createEvidenceRefSchema>;
export type RiskSignal = z.infer<typeof riskSignalSchema>;
export type CreateRiskSignal = z.input<typeof createRiskSignalSchema>;
export type DependencyEdge = z.infer<typeof dependencyEdgeSchema>;
export type CreateDependencyEdge = z.input<typeof createDependencyEdgeSchema>;
export type AuditEvent = z.infer<typeof auditEventSchema>;
export type CreateAuditEvent = z.input<typeof createAuditEventSchema>;
export type ExternalScannerFinding = z.infer<typeof externalScannerFindingSchema>;
export type CreateExternalScannerFinding = z.input<typeof createExternalScannerFindingSchema>;
export type ControlPlaneSnapshot = z.infer<typeof controlPlaneSnapshotSchema>;

export type TenantFilter = {
  tenantId?: string;
};

export type ResourceFilter = TenantFilter & {
  provider?: string;
  resourceType?: string;
  tags?: string[];
};

export type ControlFilter = TenantFilter & {
  category?: string;
  severity?: ControlObject["severity"];
  status?: ControlObject["status"];
};

export type EvidenceFilter = TenantFilter & {
  source?: string;
  sourceType?: EvidenceRef["sourceType"];
  relatedResourceId?: string;
  relatedControlId?: string;
};

export type RiskSignalFilter = TenantFilter & {
  severity?: RiskSignal["severity"];
  status?: RiskSignal["status"];
  relatedResourceId?: string;
  relatedControlId?: string;
};

export type DependencyGraphFilter = TenantFilter & {
  resourceId?: string;
  relationshipType?: DependencyEdge["relationshipType"];
};

export type AuditEventFilter = TenantFilter & {
  actorId?: string;
  actorType?: AuditEvent["actorType"];
  action?: string;
  targetType?: string;
  outcome?: AuditEvent["outcome"];
};
