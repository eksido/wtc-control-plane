import {
  auditEventSchema,
  controlObjectSchema,
  controlPlaneSnapshotSchema,
  connectorManifestSchema,
  createAuditEventSchema,
  createControlObjectSchema,
  createConnectorManifestSchema,
  createDependencyEdgeSchema,
  createEvidenceRefSchema,
  createExternalScannerFindingSchema,
  createPolicyRuleSchema,
  createRiskSignalSchema,
  createWtcResourceSchema,
  dependencyEdgeSchema,
  evidenceRefSchema,
  externalScannerFindingSchema,
  policyEvaluationInputSchema,
  policyRuleSchema,
  riskSignalSchema,
  wtcResourceSchema
} from "./domain/schemas.js";
import type {
  AuditEvent,
  AuditEventFilter,
  ConnectorManifest,
  ControlFilter,
  ControlObject,
  ControlPlaneSnapshot,
  CreateAuditEvent,
  CreateConnectorManifest,
  CreateControlObject,
  CreateDependencyEdge,
  CreateEvidenceRef,
  CreateExternalScannerFinding,
  CreatePolicyRule,
  CreateRiskSignal,
  CreateWtcResource,
  DependencyEdge,
  DependencyGraphFilter,
  EvidenceFilter,
  EvidenceRef,
  ExternalScannerFinding,
  PolicyDecision,
  PolicyEvaluationInput,
  PolicyRule,
  ResourceFilter,
  RiskSignal,
  RiskSignalFilter,
  WtcResource
} from "./domain/types.js";
import { createPolicyEvaluationAuditEvent } from "./audit/audit.js";
import { SimplePolicyEngine, type PolicyEngine } from "./policy/simple-policy-engine.js";
import { FileControlPlaneStore } from "./store/file-store.js";
import { InMemoryControlPlaneStore } from "./store/in-memory-store.js";
import type { ControlPlaneStore } from "./store/types.js";
import { createId } from "./utils/ids.js";
import { nowIso } from "./utils/time.js";

export type CreateControlPlaneOptions = {
  tenantId: string;
  store?: "memory" | "file" | ControlPlaneStore;
  filePath?: string;
  policyEngine?: PolicyEngine;
};

export type ControlPlane = {
  registerResource(resource: CreateWtcResource): Promise<WtcResource>;
  getResource(id: string): Promise<WtcResource | undefined>;
  listResources(filter?: ResourceFilter): Promise<WtcResource[]>;
  registerControl(control: CreateControlObject): Promise<ControlObject>;
  getControl(id: string): Promise<ControlObject | undefined>;
  listControls(filter?: ControlFilter): Promise<ControlObject[]>;
  registerConnector(connector: CreateConnectorManifest): Promise<ConnectorManifest>;
  listConnectors(): Promise<ConnectorManifest[]>;
  addPolicy(policy: CreatePolicyRule): Promise<PolicyRule>;
  evaluatePolicy(input: PolicyEvaluationInput): Promise<PolicyDecision>;
  addEvidence(evidence: CreateEvidenceRef): Promise<EvidenceRef>;
  listEvidence(filter?: EvidenceFilter): Promise<EvidenceRef[]>;
  addRiskSignal(signal: CreateRiskSignal): Promise<RiskSignal>;
  listRiskSignals(filter?: RiskSignalFilter): Promise<RiskSignal[]>;
  addDependencyEdge(edge: CreateDependencyEdge): Promise<DependencyEdge>;
  listDependencyGraph(filter?: DependencyGraphFilter): Promise<DependencyEdge[]>;
  recordAuditEvent(event: CreateAuditEvent): Promise<AuditEvent>;
  listAuditEvents(filter?: AuditEventFilter): Promise<AuditEvent[]>;
  addExternalScannerFinding(finding: CreateExternalScannerFinding): Promise<ExternalScannerFinding>;
  listExternalScannerFindings(): Promise<ExternalScannerFinding[]>;
  exportSnapshot(): Promise<ControlPlaneSnapshot>;
  importSnapshot(snapshot: ControlPlaneSnapshot): Promise<void>;
};

export const createControlPlane = async (
  options: CreateControlPlaneOptions
): Promise<ControlPlane> => {
  const store = await resolveStore(options);
  const policyEngine = options.policyEngine ?? new SimplePolicyEngine();
  const defaultTenantFilter = { tenantId: options.tenantId };

  return {
    async registerResource(resource) {
      const parsed = createWtcResourceSchema.parse(resource);
      const timestamp = nowIso();
      return store.upsertResource(
        wtcResourceSchema.parse({
          ...parsed,
          id: parsed.id ?? createId("resource"),
          createdAt: parsed.createdAt ?? timestamp,
          updatedAt: parsed.updatedAt ?? timestamp
        })
      );
    },

    getResource(id) {
      return store.getResource(id);
    },

    listResources(filter = {}) {
      return store.listResources({ ...defaultTenantFilter, ...filter });
    },

    async registerControl(control) {
      const parsed = createControlObjectSchema.parse(control);
      const timestamp = nowIso();
      return store.upsertControl(
        controlObjectSchema.parse({
          ...parsed,
          id: parsed.id ?? createId("control"),
          createdAt: parsed.createdAt ?? timestamp,
          updatedAt: parsed.updatedAt ?? timestamp
        })
      );
    },

    getControl(id) {
      return store.getControl(id);
    },

    listControls(filter = {}) {
      return store.listControls({ ...defaultTenantFilter, ...filter });
    },

    async registerConnector(connector) {
      const parsed = createConnectorManifestSchema.parse(connector);
      return store.upsertConnector(
        connectorManifestSchema.parse({
          ...parsed,
          id: parsed.id ?? createId("connector")
        })
      );
    },

    listConnectors() {
      return store.listConnectors(defaultTenantFilter);
    },

    async addPolicy(policy) {
      const parsed = createPolicyRuleSchema.parse(policy);
      return store.upsertPolicy(
        policyRuleSchema.parse({
          ...parsed,
          id: parsed.id ?? createId("policy")
        })
      );
    },

    async evaluatePolicy(input) {
      const parsed = policyEvaluationInputSchema.parse(input);
      const policies = await store.listPolicies({ tenantId: parsed.tenantId });
      const decision = policyEngine.evaluate(parsed, policies);
      await store.appendAuditEvent(createPolicyEvaluationAuditEvent(parsed, decision));
      return decision;
    },

    async addEvidence(evidence) {
      const parsed = createEvidenceRefSchema.parse(evidence);
      return store.upsertEvidence(
        evidenceRefSchema.parse({
          ...parsed,
          id: parsed.id ?? createId("evidence"),
          createdAt: parsed.createdAt ?? nowIso()
        })
      );
    },

    listEvidence(filter = {}) {
      return store.listEvidence({ ...defaultTenantFilter, ...filter });
    },

    async addRiskSignal(signal) {
      const parsed = createRiskSignalSchema.parse(signal);
      const timestamp = nowIso();
      return store.upsertRiskSignal(
        riskSignalSchema.parse({
          ...parsed,
          id: parsed.id ?? createId("risk"),
          createdAt: parsed.createdAt ?? timestamp,
          updatedAt: parsed.updatedAt ?? timestamp
        })
      );
    },

    listRiskSignals(filter = {}) {
      return store.listRiskSignals({ ...defaultTenantFilter, ...filter });
    },

    async addDependencyEdge(edge) {
      const parsed = createDependencyEdgeSchema.parse(edge);
      return store.upsertDependencyEdge(
        dependencyEdgeSchema.parse({
          ...parsed,
          id: parsed.id ?? createId("edge"),
          createdAt: parsed.createdAt ?? nowIso()
        })
      );
    },

    listDependencyGraph(filter = {}) {
      return store.listDependencyEdges({ ...defaultTenantFilter, ...filter });
    },

    async recordAuditEvent(event) {
      const parsed = createAuditEventSchema.parse(event);
      return store.appendAuditEvent(
        auditEventSchema.parse({
          ...parsed,
          id: parsed.id ?? createId("audit"),
          createdAt: parsed.createdAt ?? nowIso()
        })
      );
    },

    listAuditEvents(filter = {}) {
      return store.listAuditEvents({ ...defaultTenantFilter, ...filter });
    },

    async addExternalScannerFinding(finding) {
      const parsed = createExternalScannerFindingSchema.parse(finding);
      return store.upsertScannerFinding(
        externalScannerFindingSchema.parse({
          ...parsed,
          id: parsed.id ?? createId("finding"),
          createdAt: parsed.createdAt ?? nowIso()
        })
      );
    },

    listExternalScannerFindings() {
      return store.listScannerFindings(defaultTenantFilter);
    },

    exportSnapshot() {
      return store.exportSnapshot();
    },

    importSnapshot(snapshot) {
      return store.importSnapshot(controlPlaneSnapshotSchema.parse(snapshot));
    }
  };
};

const resolveStore = async (options: CreateControlPlaneOptions): Promise<ControlPlaneStore> => {
  if (typeof options.store === "object") {
    return options.store;
  }

  if (options.store === "file") {
    if (options.filePath === undefined) {
      throw new Error("filePath is required when store is 'file'.");
    }
    const fileStore = new FileControlPlaneStore(options.filePath);
    await fileStore.load();
    return fileStore;
  }

  return new InMemoryControlPlaneStore();
};
