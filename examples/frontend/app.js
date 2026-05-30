const byId = (id) => document.getElementById(id);

const elements = {
  auditCountValue: byId("auditCountValue"),
  auditTimeline: byId("auditTimeline"),
  connectorList: byId("connectorList"),
  controlList: byId("controlList"),
  dependencyGraph: byId("dependencyGraph"),
  exportedValue: byId("exportedValue"),
  findingList: byId("findingList"),
  formatBtn: byId("formatBtn"),
  graphSummary: byId("graphSummary"),
  inventoryGrid: byId("inventoryGrid"),
  loadDemoBtn: byId("loadDemoBtn"),
  policyList: byId("policyList"),
  rawOutput: byId("rawOutput"),
  riskBars: byId("riskBars"),
  snapshotFile: byId("snapshotFile"),
  snapshotJson: byId("snapshotJson"),
  statusValue: byId("statusValue"),
  tenantValue: byId("tenantValue"),
  validateBtn: byId("validateBtn")
};

const collections = [
  ["resources", "Resources"],
  ["controls", "Controls"],
  ["connectors", "Connectors"],
  ["policies", "Policies"],
  ["evidence", "Evidence"],
  ["riskSignals", "Risk Signals"],
  ["dependencyEdges", "Dependencies"],
  ["auditEvents", "Audit Events"],
  ["scannerFindings", "Findings"]
];

const demoSnapshot = {
  version: 1,
  exportedAt: "2026-05-30T12:00:00.000Z",
  resources: [
    {
      id: "resource_github_repo",
      tenantId: "demo",
      provider: "github",
      resourceType: "repository",
      name: "CampaignBuilder",
      externalId: "eksido/CampaignBuilder",
      owner: "platform",
      tags: ["source-code", "critical"],
      metadata: { businessUnit: "growth" },
      createdAt: "2026-05-30T09:00:00.000Z",
      updatedAt: "2026-05-30T09:30:00.000Z"
    },
    {
      id: "resource_slack_workspace",
      tenantId: "demo",
      provider: "slack",
      resourceType: "workspace",
      name: "WTC Operations",
      tags: ["collaboration"],
      metadata: {},
      createdAt: "2026-05-30T09:05:00.000Z",
      updatedAt: "2026-05-30T09:35:00.000Z"
    },
    {
      id: "resource_postgres",
      tenantId: "demo",
      provider: "postgres",
      resourceType: "database",
      name: "control-plane-db",
      tags: ["system-of-record"],
      metadata: {},
      createdAt: "2026-05-30T09:10:00.000Z",
      updatedAt: "2026-05-30T09:40:00.000Z"
    }
  ],
  controls: [
    {
      id: "control_ai_001",
      tenantId: "demo",
      code: "WTC-AI-001",
      title: "Agent writes require approval",
      description: "Agent write actions must require explicit approval.",
      category: "ai-governance",
      frameworkRefs: ["EU AI Act", "WTC"],
      appliesTo: ["repository"],
      severity: "high",
      status: "active",
      createdAt: "2026-05-30T09:15:00.000Z",
      updatedAt: "2026-05-30T09:45:00.000Z"
    }
  ],
  connectors: [
    {
      id: "connector_github",
      tenantId: "demo",
      name: "GitHub Enterprise",
      provider: "github",
      version: "1.0.0",
      capabilities: ["resources", "audit", "pull_requests"],
      authType: "oauth2",
      status: "active",
      metadata: {}
    },
    {
      id: "connector_slack",
      tenantId: "demo",
      name: "Slack",
      provider: "slack",
      version: "1.0.0",
      capabilities: ["audit", "messages"],
      authType: "oauth2",
      status: "draft",
      metadata: {}
    }
  ],
  policies: [
    {
      id: "policy_agent_write_approval",
      tenantId: "demo",
      name: "Require approval for agent writes",
      description: "Agents may read repositories but need approval for write actions.",
      effect: "require_approval",
      subjects: ["agent:*"],
      actions: ["repo.write", "pull_request.create"],
      resources: ["github:repository:*"],
      conditions: {},
      priority: 100,
      status: "active"
    },
    {
      id: "policy_user_repo_read",
      tenantId: "demo",
      name: "Allow governed repository reads",
      description: "Users can read governed repository metadata.",
      effect: "allow",
      subjects: ["user:*"],
      actions: ["repo.read"],
      resources: ["github:repository:*"],
      conditions: {},
      priority: 20,
      status: "active"
    }
  ],
  evidence: [
    {
      id: "evidence_scan_001",
      tenantId: "demo",
      source: "scanner",
      sourceType: "scan",
      title: "Repository branch protection scan",
      description: "Synthetic example evidence.",
      relatedResourceIds: ["resource_github_repo"],
      relatedControlIds: ["control_ai_001"],
      metadata: {},
      createdAt: "2026-05-30T10:00:00.000Z"
    }
  ],
  riskSignals: [
    {
      id: "risk_unreviewed_agent_write",
      tenantId: "demo",
      source: "policy-engine",
      severity: "high",
      score: 82,
      title: "Agent write path needs approval gate",
      description: "Repository write actions are available to agents and require approval workflow enforcement.",
      relatedResourceIds: ["resource_github_repo"],
      relatedControlIds: ["control_ai_001"],
      evidenceIds: ["evidence_scan_001"],
      status: "open",
      createdAt: "2026-05-30T10:05:00.000Z",
      updatedAt: "2026-05-30T10:10:00.000Z"
    },
    {
      id: "risk_connector_draft",
      tenantId: "demo",
      source: "connector-registry",
      severity: "medium",
      score: 48,
      title: "Slack connector still in draft",
      description: "Connector governance review has not completed.",
      relatedResourceIds: ["resource_slack_workspace"],
      relatedControlIds: [],
      evidenceIds: [],
      status: "accepted",
      createdAt: "2026-05-30T10:15:00.000Z",
      updatedAt: "2026-05-30T10:20:00.000Z"
    }
  ],
  dependencyEdges: [
    {
      id: "edge_repo_db",
      tenantId: "demo",
      fromResourceId: "resource_github_repo",
      toResourceId: "resource_postgres",
      relationshipType: "writes_to",
      metadata: {},
      createdAt: "2026-05-30T10:25:00.000Z"
    },
    {
      id: "edge_slack_repo",
      tenantId: "demo",
      fromResourceId: "resource_slack_workspace",
      toResourceId: "resource_github_repo",
      relationshipType: "exposes_to_agent",
      metadata: {},
      createdAt: "2026-05-30T10:30:00.000Z"
    }
  ],
  auditEvents: [
    {
      id: "audit_decision_001",
      tenantId: "demo",
      actorId: "agent:codex",
      actorType: "agent",
      action: "policy.evaluate",
      targetType: "policy_decision",
      targetId: "decision_001",
      outcome: "requires_approval",
      policyDecisionId: "decision_001",
      metadata: {
        requestedAction: "pull_request.create",
        requestedResource: "github:repository:eksido/CampaignBuilder",
        matchedPolicyIds: ["policy_agent_write_approval"]
      },
      createdAt: "2026-05-30T11:00:00.000Z"
    },
    {
      id: "audit_resource_001",
      tenantId: "demo",
      actorId: "service:inventory",
      actorType: "service",
      action: "resource.register",
      targetType: "resource",
      targetId: "resource_github_repo",
      outcome: "success",
      metadata: {},
      createdAt: "2026-05-30T10:45:00.000Z"
    }
  ],
  scannerFindings: [
    {
      id: "finding_branch_protection",
      tenantId: "demo",
      scanner: "synthetic",
      provider: "github",
      externalFindingId: "GH-001",
      resourceExternalId: "eksido/CampaignBuilder",
      checkId: "github.branch_protection",
      title: "Branch protection requires review",
      description: "Protected branch settings should be reviewed before agent write access.",
      severity: "medium",
      status: "open",
      raw: { synthetic: true },
      evidenceIds: ["evidence_scan_001"],
      createdAt: "2026-05-30T10:35:00.000Z"
    }
  ]
};

let currentSnapshot = null;

const requiredArrays = collections.map(([key]) => key);

const parseSnapshot = () => {
  const raw = elements.snapshotJson.value.trim();
  if (!raw) {
    throw new Error("Snapshot JSON is empty.");
  }

  const parsed = JSON.parse(raw);
  if (parsed.version !== 1) {
    throw new Error("Snapshot version must be 1.");
  }

  for (const key of requiredArrays) {
    if (!Array.isArray(parsed[key])) {
      throw new Error(`Snapshot field "${key}" must be an array.`);
    }
  }

  return parsed;
};

const setStatus = (message) => {
  elements.statusValue.textContent = message;
};

const renderMetric = ([key, label]) => {
  const count = currentSnapshot?.[key]?.length ?? 0;
  return `<div class="metric"><strong>${count}</strong><span>${label}</span></div>`;
};

const badge = (value) => `<span class="badge ${String(value)}">${value}</span>`;

const renderList = (element, items, renderItem) => {
  element.innerHTML = items.length === 0 ? `<p class="empty">No records</p>` : items.map(renderItem).join("");
};

const renderRiskBars = () => {
  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const signal of currentSnapshot.riskSignals) {
    counts[signal.severity] += 1;
  }
  const max = Math.max(1, ...Object.values(counts));

  elements.riskBars.innerHTML = Object.entries(counts)
    .map(([severity, count]) => {
      const width = Math.max(2, Math.round((count / max) * 100));
      return `
        <div class="barRow">
          <strong>${severity}</strong>
          <div class="barTrack">
            <div class="barFill severity-${severity}" style="width: ${width}%"></div>
          </div>
          <span>${count}</span>
        </div>
      `;
    })
    .join("");
};

const renderGraph = () => {
  const svg = elements.dependencyGraph;
  svg.innerHTML = "";
  svg.setAttribute("viewBox", "0 0 920 560");

  const resources = currentSnapshot.resources;
  const edges = currentSnapshot.dependencyEdges;
  elements.graphSummary.textContent = `${resources.length} resources, ${edges.length} edges`;

  if (resources.length === 0) {
    svg.innerHTML = `<text x="40" y="64" class="nodeLabel">No resources in snapshot</text>`;
    return;
  }

  const centerX = 460;
  const centerY = 280;
  const radius = Math.min(210, 92 + resources.length * 18);
  const positions = new Map();

  resources.forEach((resource, index) => {
    const angle = (Math.PI * 2 * index) / resources.length - Math.PI / 2;
    positions.set(resource.id, {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius
    });
  });

  const resourceById = new Map(resources.map((resource) => [resource.id, resource]));

  for (const edge of edges) {
    const from = positions.get(edge.fromResourceId);
    const to = positions.get(edge.toResourceId);
    if (!from || !to) {
      continue;
    }

    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", from.x);
    line.setAttribute("y1", from.y);
    line.setAttribute("x2", to.x);
    line.setAttribute("y2", to.y);
    line.setAttribute("stroke", "#667085");
    line.setAttribute("stroke-width", "2");
    line.setAttribute("marker-end", "url(#arrow)");
    svg.append(line);

    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("x", (from.x + to.x) / 2);
    label.setAttribute("y", (from.y + to.y) / 2 - 8);
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("class", "edgeLabel");
    label.textContent = edge.relationshipType;
    svg.append(label);
  }

  const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
  defs.innerHTML = `
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#667085"></path>
    </marker>
  `;
  svg.prepend(defs);

  for (const resource of resources) {
    const position = positions.get(resource.id);
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    const fill = resource.provider === "github" ? "#dbeafe" : resource.provider === "slack" ? "#ede9fe" : "#dcfce7";
    group.innerHTML = `
      <circle cx="${position.x}" cy="${position.y}" r="42" fill="${fill}" stroke="#344054" stroke-width="2"></circle>
      <text x="${position.x}" y="${position.y - 4}" text-anchor="middle" class="nodeLabel">${resource.provider}</text>
      <text x="${position.x}" y="${position.y + 14}" text-anchor="middle" class="edgeLabel">${resourceById.get(resource.id).resourceType}</text>
    `;
    svg.append(group);
  }
};

const render = () => {
  const tenants = [...new Set(currentSnapshot.resources.map((resource) => resource.tenantId))];
  elements.tenantValue.textContent = tenants.length === 1 ? tenants[0] : `${tenants.length} tenants`;
  elements.exportedValue.textContent = currentSnapshot.exportedAt;
  elements.auditCountValue.textContent = String(currentSnapshot.auditEvents.length);
  elements.inventoryGrid.innerHTML = collections.map(renderMetric).join("");
  elements.rawOutput.textContent = JSON.stringify(currentSnapshot, null, 2);

  renderRiskBars();
  renderGraph();

  renderList(
    elements.connectorList,
    currentSnapshot.connectors,
    (connector) => `
      <article class="item">
        <div class="itemHeader">
          <strong>${connector.name}</strong>
          ${badge(connector.status)}
        </div>
        <span>${connector.provider} ${connector.version} / ${connector.authType}</span>
      </article>
    `
  );

  renderList(
    elements.findingList,
    currentSnapshot.scannerFindings,
    (finding) => `
      <article class="row">
        <div>
          <strong>${finding.title}</strong>
          <span>${finding.provider} / ${finding.checkId}</span>
        </div>
        ${badge(finding.severity)}
      </article>
    `
  );

  renderList(
    elements.policyList,
    currentSnapshot.policies,
    (policy) => `
      <article class="item">
        <div class="itemHeader">
          <strong>${policy.name}</strong>
          ${badge(policy.effect)}
        </div>
        <span>priority ${policy.priority} / ${policy.status}</span>
      </article>
    `
  );

  renderList(
    elements.controlList,
    currentSnapshot.controls,
    (control) => `
      <article class="item">
        <div class="itemHeader">
          <strong>${control.code}: ${control.title}</strong>
          ${badge(control.severity)}
        </div>
        <span>${control.category} / ${control.status}</span>
      </article>
    `
  );

  renderList(
    elements.auditTimeline,
    [...currentSnapshot.auditEvents].sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
    (event) => `
      <article class="timelineItem">
        <div class="itemHeader">
          <strong>${event.action}</strong>
          ${badge(event.outcome)}
        </div>
        <span>${event.createdAt} / ${event.actorId} / ${event.targetType}:${event.targetId}</span>
      </article>
    `
  );
};

const validateAndRender = () => {
  try {
    currentSnapshot = parseSnapshot();
    elements.snapshotJson.value = JSON.stringify(currentSnapshot, null, 2);
    render();
    setStatus("Valid snapshot");
  } catch (error) {
    setStatus(error.message);
  }
};

elements.loadDemoBtn.addEventListener("click", () => {
  elements.snapshotJson.value = JSON.stringify(demoSnapshot, null, 2);
  validateAndRender();
});

elements.validateBtn.addEventListener("click", validateAndRender);

elements.formatBtn.addEventListener("click", () => {
  validateAndRender();
});

elements.snapshotFile.addEventListener("change", async () => {
  const file = elements.snapshotFile.files?.[0];
  if (!file) {
    return;
  }
  elements.snapshotJson.value = await file.text();
  validateAndRender();
});

for (const tab of document.querySelectorAll(".tab")) {
  tab.addEventListener("click", () => {
    for (const node of document.querySelectorAll(".tab, .view")) {
      node.classList.remove("active");
    }
    tab.classList.add("active");
    byId(`${tab.dataset.view}View`).classList.add("active");
  });
}

elements.snapshotJson.value = JSON.stringify(demoSnapshot, null, 2);
validateAndRender();
