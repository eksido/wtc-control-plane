import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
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
import { InMemoryControlPlaneStore } from "./in-memory-store.js";

const emptySnapshot = (): ControlPlaneSnapshot => ({
  version: 1,
  exportedAt: nowIso(),
  resources: [],
  controls: [],
  connectors: [],
  policies: [],
  evidence: [],
  riskSignals: [],
  dependencyEdges: [],
  auditEvents: [],
  scannerFindings: []
});

export class FileControlPlaneStore extends InMemoryControlPlaneStore {
  private loaded = false;

  constructor(private readonly filePath: string) {
    super();
  }

  async load(): Promise<void> {
    if (this.loaded) {
      return;
    }

    try {
      const raw = await readFile(this.filePath, "utf8");
      await super.importSnapshot(controlPlaneSnapshotSchema.parse(JSON.parse(raw)));
    } catch (error) {
      if (isNodeError(error) && error.code === "ENOENT") {
        await super.importSnapshot(emptySnapshot());
      } else {
        throw error;
      }
    }

    this.loaded = true;
  }

  async save(): Promise<void> {
    await this.load();
    const snapshot = await super.exportSnapshot();
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
  }

  override async exportSnapshot(): Promise<ControlPlaneSnapshot> {
    await this.load();
    return super.exportSnapshot();
  }

  override async importSnapshot(snapshot: ControlPlaneSnapshot): Promise<void> {
    await super.importSnapshot(snapshot);
    this.loaded = true;
    await this.save();
  }

  override async getResource(id: string): Promise<WtcResource | undefined> {
    await this.load();
    return super.getResource(id);
  }

  override async listResources(filter?: ResourceFilter): Promise<WtcResource[]> {
    await this.load();
    return super.listResources(filter);
  }

  override async upsertResource(
    ...args: Parameters<InMemoryControlPlaneStore["upsertResource"]>
  ): ReturnType<InMemoryControlPlaneStore["upsertResource"]> {
    await this.load();
    const value = await super.upsertResource(...args);
    await this.save();
    return value;
  }

  override async getControl(id: string): Promise<ControlObject | undefined> {
    await this.load();
    return super.getControl(id);
  }

  override async listControls(filter?: ControlFilter): Promise<ControlObject[]> {
    await this.load();
    return super.listControls(filter);
  }

  override async upsertControl(
    ...args: Parameters<InMemoryControlPlaneStore["upsertControl"]>
  ): ReturnType<InMemoryControlPlaneStore["upsertControl"]> {
    await this.load();
    const value = await super.upsertControl(...args);
    await this.save();
    return value;
  }

  override async listConnectors(filter?: TenantFilter): Promise<ConnectorManifest[]> {
    await this.load();
    return super.listConnectors(filter);
  }

  override async upsertConnector(
    ...args: Parameters<InMemoryControlPlaneStore["upsertConnector"]>
  ): ReturnType<InMemoryControlPlaneStore["upsertConnector"]> {
    await this.load();
    const value = await super.upsertConnector(...args);
    await this.save();
    return value;
  }

  override async listPolicies(filter?: TenantFilter): Promise<PolicyRule[]> {
    await this.load();
    return super.listPolicies(filter);
  }

  override async upsertPolicy(
    ...args: Parameters<InMemoryControlPlaneStore["upsertPolicy"]>
  ): ReturnType<InMemoryControlPlaneStore["upsertPolicy"]> {
    await this.load();
    const value = await super.upsertPolicy(...args);
    await this.save();
    return value;
  }

  override async listEvidence(filter?: EvidenceFilter): Promise<EvidenceRef[]> {
    await this.load();
    return super.listEvidence(filter);
  }

  override async upsertEvidence(
    ...args: Parameters<InMemoryControlPlaneStore["upsertEvidence"]>
  ): ReturnType<InMemoryControlPlaneStore["upsertEvidence"]> {
    await this.load();
    const value = await super.upsertEvidence(...args);
    await this.save();
    return value;
  }

  override async listRiskSignals(filter?: RiskSignalFilter): Promise<RiskSignal[]> {
    await this.load();
    return super.listRiskSignals(filter);
  }

  override async upsertRiskSignal(
    ...args: Parameters<InMemoryControlPlaneStore["upsertRiskSignal"]>
  ): ReturnType<InMemoryControlPlaneStore["upsertRiskSignal"]> {
    await this.load();
    const value = await super.upsertRiskSignal(...args);
    await this.save();
    return value;
  }

  override async listDependencyEdges(
    filter?: DependencyGraphFilter
  ): Promise<DependencyEdge[]> {
    await this.load();
    return super.listDependencyEdges(filter);
  }

  override async upsertDependencyEdge(
    ...args: Parameters<InMemoryControlPlaneStore["upsertDependencyEdge"]>
  ): ReturnType<InMemoryControlPlaneStore["upsertDependencyEdge"]> {
    await this.load();
    const value = await super.upsertDependencyEdge(...args);
    await this.save();
    return value;
  }

  override async listAuditEvents(filter?: AuditEventFilter): Promise<AuditEvent[]> {
    await this.load();
    return super.listAuditEvents(filter);
  }

  override async appendAuditEvent(
    ...args: Parameters<InMemoryControlPlaneStore["appendAuditEvent"]>
  ): ReturnType<InMemoryControlPlaneStore["appendAuditEvent"]> {
    await this.load();
    const value = await super.appendAuditEvent(...args);
    await this.save();
    return value;
  }

  override async listScannerFindings(
    filter?: TenantFilter
  ): Promise<ExternalScannerFinding[]> {
    await this.load();
    return super.listScannerFindings(filter);
  }

  override async upsertScannerFinding(
    ...args: Parameters<InMemoryControlPlaneStore["upsertScannerFinding"]>
  ): ReturnType<InMemoryControlPlaneStore["upsertScannerFinding"]> {
    await this.load();
    const value = await super.upsertScannerFinding(...args);
    await this.save();
    return value;
  }
}

const isNodeError = (error: unknown): error is NodeJS.ErrnoException =>
  error instanceof Error && "code" in error;
