import type {
  AuditEvent,
  AuditEventFilter,
  ConnectorManifest,
  ControlFilter,
  ControlObject,
  ControlPlaneSnapshot,
  DependencyEdge,
  DependencyGraphFilter,
  EvidenceFilter,
  EvidenceRef,
  ExternalScannerFinding,
  PolicyRule,
  ResourceFilter,
  RiskSignal,
  RiskSignalFilter,
  TenantFilter,
  WtcResource
} from "../domain/types.js";

export type ControlPlaneStore = {
  getResource(id: string): Promise<WtcResource | undefined>;
  listResources(filter?: ResourceFilter): Promise<WtcResource[]>;
  upsertResource(resource: WtcResource): Promise<WtcResource>;

  getControl(id: string): Promise<ControlObject | undefined>;
  listControls(filter?: ControlFilter): Promise<ControlObject[]>;
  upsertControl(control: ControlObject): Promise<ControlObject>;

  listConnectors(filter?: TenantFilter): Promise<ConnectorManifest[]>;
  upsertConnector(connector: ConnectorManifest): Promise<ConnectorManifest>;

  listPolicies(filter?: TenantFilter): Promise<PolicyRule[]>;
  upsertPolicy(policy: PolicyRule): Promise<PolicyRule>;

  listEvidence(filter?: EvidenceFilter): Promise<EvidenceRef[]>;
  upsertEvidence(evidence: EvidenceRef): Promise<EvidenceRef>;

  listRiskSignals(filter?: RiskSignalFilter): Promise<RiskSignal[]>;
  upsertRiskSignal(signal: RiskSignal): Promise<RiskSignal>;

  listDependencyEdges(filter?: DependencyGraphFilter): Promise<DependencyEdge[]>;
  upsertDependencyEdge(edge: DependencyEdge): Promise<DependencyEdge>;

  listAuditEvents(filter?: AuditEventFilter): Promise<AuditEvent[]>;
  appendAuditEvent(event: AuditEvent): Promise<AuditEvent>;

  listScannerFindings(filter?: TenantFilter): Promise<ExternalScannerFinding[]>;
  upsertScannerFinding(finding: ExternalScannerFinding): Promise<ExternalScannerFinding>;

  exportSnapshot(): Promise<ControlPlaneSnapshot>;
  importSnapshot(snapshot: ControlPlaneSnapshot): Promise<void>;
};
