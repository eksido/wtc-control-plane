import { controlPlaneSnapshotSchema } from "../domain/schemas.js";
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
import { nowIso } from "../utils/time.js";
import type { ControlPlaneStore } from "./types.js";

const sortById = <T extends { id: string }>(items: T[]): T[] =>
  [...items].sort((left, right) => left.id.localeCompare(right.id));

const matchesTenant = <T extends { tenantId: string }>(item: T, filter?: TenantFilter): boolean =>
  filter?.tenantId === undefined || item.tenantId === filter.tenantId;

const clone = <T>(value: T): T => structuredClone(value);

export class InMemoryControlPlaneStore implements ControlPlaneStore {
  private resources = new Map<string, WtcResource>();
  private controls = new Map<string, ControlObject>();
  private connectors = new Map<string, ConnectorManifest>();
  private policies = new Map<string, PolicyRule>();
  private evidence = new Map<string, EvidenceRef>();
  private riskSignals = new Map<string, RiskSignal>();
  private dependencyEdges = new Map<string, DependencyEdge>();
  private auditEvents = new Map<string, AuditEvent>();
  private scannerFindings = new Map<string, ExternalScannerFinding>();

  async getResource(id: string): Promise<WtcResource | undefined> {
    const resource = this.resources.get(id);
    return resource === undefined ? undefined : clone(resource);
  }

  async listResources(filter: ResourceFilter = {}): Promise<WtcResource[]> {
    return sortById([...this.resources.values()])
      .filter(
        (resource) =>
          matchesTenant(resource, filter) &&
          (filter.provider === undefined || resource.provider === filter.provider) &&
          (filter.resourceType === undefined || resource.resourceType === filter.resourceType) &&
          (filter.tags === undefined || filter.tags.every((tag) => resource.tags.includes(tag)))
      )
      .map(clone);
  }

  async upsertResource(resource: WtcResource): Promise<WtcResource> {
    this.resources.set(resource.id, clone(resource));
    return clone(resource);
  }

  async getControl(id: string): Promise<ControlObject | undefined> {
    const control = this.controls.get(id);
    return control === undefined ? undefined : clone(control);
  }

  async listControls(filter: ControlFilter = {}): Promise<ControlObject[]> {
    return sortById([...this.controls.values()])
      .filter(
        (control) =>
          matchesTenant(control, filter) &&
          (filter.category === undefined || control.category === filter.category) &&
          (filter.severity === undefined || control.severity === filter.severity) &&
          (filter.status === undefined || control.status === filter.status)
      )
      .map(clone);
  }

  async upsertControl(control: ControlObject): Promise<ControlObject> {
    this.controls.set(control.id, clone(control));
    return clone(control);
  }

  async listConnectors(filter: TenantFilter = {}): Promise<ConnectorManifest[]> {
    return sortById([...this.connectors.values()]).filter((connector) =>
      matchesTenant(connector, filter)
    );
  }

  async upsertConnector(connector: ConnectorManifest): Promise<ConnectorManifest> {
    this.connectors.set(connector.id, clone(connector));
    return clone(connector);
  }

  async listPolicies(filter: TenantFilter = {}): Promise<PolicyRule[]> {
    return sortById([...this.policies.values()])
      .filter((policy) => matchesTenant(policy, filter))
      .map(clone);
  }

  async upsertPolicy(policy: PolicyRule): Promise<PolicyRule> {
    this.policies.set(policy.id, clone(policy));
    return clone(policy);
  }

  async listEvidence(filter: EvidenceFilter = {}): Promise<EvidenceRef[]> {
    return sortById([...this.evidence.values()])
      .filter(
        (evidence) =>
          matchesTenant(evidence, filter) &&
          (filter.source === undefined || evidence.source === filter.source) &&
          (filter.sourceType === undefined || evidence.sourceType === filter.sourceType) &&
          (filter.relatedResourceId === undefined ||
            evidence.relatedResourceIds.includes(filter.relatedResourceId)) &&
          (filter.relatedControlId === undefined ||
            evidence.relatedControlIds.includes(filter.relatedControlId))
      )
      .map(clone);
  }

  async upsertEvidence(evidence: EvidenceRef): Promise<EvidenceRef> {
    this.evidence.set(evidence.id, clone(evidence));
    return clone(evidence);
  }

  async listRiskSignals(filter: RiskSignalFilter = {}): Promise<RiskSignal[]> {
    return sortById([...this.riskSignals.values()])
      .filter(
        (signal) =>
          matchesTenant(signal, filter) &&
          (filter.severity === undefined || signal.severity === filter.severity) &&
          (filter.status === undefined || signal.status === filter.status) &&
          (filter.relatedResourceId === undefined ||
            signal.relatedResourceIds.includes(filter.relatedResourceId)) &&
          (filter.relatedControlId === undefined ||
            signal.relatedControlIds.includes(filter.relatedControlId))
      )
      .map(clone);
  }

  async upsertRiskSignal(signal: RiskSignal): Promise<RiskSignal> {
    this.riskSignals.set(signal.id, clone(signal));
    return clone(signal);
  }

  async listDependencyEdges(filter: DependencyGraphFilter = {}): Promise<DependencyEdge[]> {
    return sortById([...this.dependencyEdges.values()])
      .filter(
        (edge) =>
          matchesTenant(edge, filter) &&
          (filter.relationshipType === undefined ||
            edge.relationshipType === filter.relationshipType) &&
          (filter.resourceId === undefined ||
            edge.fromResourceId === filter.resourceId ||
            edge.toResourceId === filter.resourceId)
      )
      .map(clone);
  }

  async upsertDependencyEdge(edge: DependencyEdge): Promise<DependencyEdge> {
    this.dependencyEdges.set(edge.id, clone(edge));
    return clone(edge);
  }

  async listAuditEvents(filter: AuditEventFilter = {}): Promise<AuditEvent[]> {
    return sortById([...this.auditEvents.values()])
      .filter(
        (event) =>
          matchesTenant(event, filter) &&
          (filter.actorId === undefined || event.actorId === filter.actorId) &&
          (filter.actorType === undefined || event.actorType === filter.actorType) &&
          (filter.action === undefined || event.action === filter.action) &&
          (filter.targetType === undefined || event.targetType === filter.targetType) &&
          (filter.outcome === undefined || event.outcome === filter.outcome)
      )
      .map(clone);
  }

  async appendAuditEvent(event: AuditEvent): Promise<AuditEvent> {
    this.auditEvents.set(event.id, clone(event));
    return clone(event);
  }

  async listScannerFindings(filter: TenantFilter = {}): Promise<ExternalScannerFinding[]> {
    return sortById([...this.scannerFindings.values()])
      .filter((finding) => matchesTenant(finding, filter))
      .map(clone);
  }

  async upsertScannerFinding(
    finding: ExternalScannerFinding
  ): Promise<ExternalScannerFinding> {
    this.scannerFindings.set(finding.id, clone(finding));
    return clone(finding);
  }

  async exportSnapshot(): Promise<ControlPlaneSnapshot> {
    return controlPlaneSnapshotSchema.parse({
      version: 1,
      exportedAt: nowIso(),
      resources: sortById([...this.resources.values()]),
      controls: sortById([...this.controls.values()]),
      connectors: sortById([...this.connectors.values()]),
      policies: sortById([...this.policies.values()]),
      evidence: sortById([...this.evidence.values()]),
      riskSignals: sortById([...this.riskSignals.values()]),
      dependencyEdges: sortById([...this.dependencyEdges.values()]),
      auditEvents: sortById([...this.auditEvents.values()]),
      scannerFindings: sortById([...this.scannerFindings.values()])
    });
  }

  async importSnapshot(snapshot: ControlPlaneSnapshot): Promise<void> {
    const parsed = controlPlaneSnapshotSchema.parse(snapshot);
    this.resources = new Map(parsed.resources.map((resource) => [resource.id, resource]));
    this.controls = new Map(parsed.controls.map((control) => [control.id, control]));
    this.connectors = new Map(parsed.connectors.map((connector) => [connector.id, connector]));
    this.policies = new Map(parsed.policies.map((policy) => [policy.id, policy]));
    this.evidence = new Map(parsed.evidence.map((evidence) => [evidence.id, evidence]));
    this.riskSignals = new Map(parsed.riskSignals.map((signal) => [signal.id, signal]));
    this.dependencyEdges = new Map(parsed.dependencyEdges.map((edge) => [edge.id, edge]));
    this.auditEvents = new Map(parsed.auditEvents.map((event) => [event.id, event]));
    this.scannerFindings = new Map(parsed.scannerFindings.map((finding) => [finding.id, finding]));
  }
}
