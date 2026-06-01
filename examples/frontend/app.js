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

const svgNs = "http://www.w3.org/2000/svg";
const badgeClasses = new Set([
  "active",
  "allow",
  "blocked",
  "critical",
  "deny",
  "deprecated",
  "disabled",
  "draft",
  "high",
  "low",
  "medium",
  "redact",
  "require_approval",
  "requires_approval",
  "success"
]);
const severityClasses = new Set(["critical", "high", "medium", "low"]);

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

const asText = (value) => (value === undefined || value === null ? "" : String(value));

const safeBadgeClass = (value) => {
  const token = asText(value);
  return badgeClasses.has(token) ? token : "disabled";
};

const appendText = (parent, tagName, text, className) => {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  element.textContent = asText(text);
  parent.append(element);
  return element;
};

const appendSvg = (parent, tagName, attributes = {}, text) => {
  const element = document.createElementNS(svgNs, tagName);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, asText(value));
  }
  if (text !== undefined) {
    element.textContent = asText(text);
  }
  parent.append(element);
  return element;
};

const createBadge = (value) => {
  const element = document.createElement("span");
  element.className = `badge ${safeBadgeClass(value)}`;
  element.textContent = asText(value);
  return element;
};

const renderMetric = ([key, label]) => {
  const count = currentSnapshot?.[key]?.length ?? 0;
  const element = document.createElement("div");
  element.className = "metric";
  appendText(element, "strong", count);
  appendText(element, "span", label);
  return element;
};

const renderList = (element, items, renderItem) => {
  element.replaceChildren();
  if (items.length === 0) {
    appendText(element, "p", "No records", "empty");
    return;
  }
  element.append(...items.map(renderItem));
};

const renderRiskBars = () => {
  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const signal of currentSnapshot.riskSignals) {
    if (Object.hasOwn(counts, signal.severity)) {
      counts[signal.severity] += 1;
    }
  }
  const max = Math.max(1, ...Object.values(counts));

  elements.riskBars.replaceChildren();
  for (const [severity, count] of Object.entries(counts)) {
    const width = Math.max(2, Math.round((count / max) * 100));
    const row = document.createElement("div");
    row.className = "barRow";
    appendText(row, "strong", severity);

    const track = document.createElement("div");
    track.className = "barTrack";
    const fill = document.createElement("div");
    fill.className = `barFill severity-${severityClasses.has(severity) ? severity : "low"}`;
    fill.style.width = `${width}%`;
    track.append(fill);
    row.append(track);

    appendText(row, "span", count);
    elements.riskBars.append(row);
  }
};

const renderGraph = () => {
  const svg = elements.dependencyGraph;
  svg.replaceChildren();
  svg.setAttribute("viewBox", "0 0 920 560");

  const resources = currentSnapshot.resources;
  const edges = currentSnapshot.dependencyEdges;
  elements.graphSummary.textContent = `${resources.length} resources, ${edges.length} edges`;

  if (resources.length === 0) {
    appendSvg(svg, "text", { x: 40, y: 64, class: "nodeLabel" }, "No resources in snapshot");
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

    appendSvg(svg, "line", {
      x1: from.x,
      y1: from.y,
      x2: to.x,
      y2: to.y,
      stroke: "#667085",
      "stroke-width": 2,
      "marker-end": "url(#arrow)"
    });

    appendSvg(
      svg,
      "text",
      {
        x: (from.x + to.x) / 2,
        y: (from.y + to.y) / 2 - 8,
        "text-anchor": "middle",
        class: "edgeLabel"
      },
      edge.relationshipType
    );
  }

  const defs = document.createElementNS(svgNs, "defs");
  const marker = appendSvg(defs, "marker", {
    id: "arrow",
    viewBox: "0 0 10 10",
    refX: 9,
    refY: 5,
    markerWidth: 6,
    markerHeight: 6,
    orient: "auto-start-reverse"
  });
  appendSvg(marker, "path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "#667085" });
  svg.prepend(defs);

  for (const resource of resources) {
    const position = positions.get(resource.id);
    const group = document.createElementNS(svgNs, "g");
    const fill = resource.provider === "github" ? "#dbeafe" : resource.provider === "slack" ? "#ede9fe" : "#dcfce7";
    appendSvg(group, "circle", {
      cx: position.x,
      cy: position.y,
      r: 42,
      fill,
      stroke: "#344054",
      "stroke-width": 2
    });
    appendSvg(
      group,
      "text",
      {
        x: position.x,
        y: position.y - 4,
        "text-anchor": "middle",
        class: "nodeLabel"
      },
      resource.provider
    );
    appendSvg(
      group,
      "text",
      {
        x: position.x,
        y: position.y + 14,
        "text-anchor": "middle",
        class: "edgeLabel"
      },
      resourceById.get(resource.id).resourceType
    );
    svg.append(group);
  }
};

const createItem = (className, title, detail, status) => {
  const article = document.createElement("article");
  article.className = className;
  const header = document.createElement("div");
  header.className = "itemHeader";
  appendText(header, "strong", title);
  header.append(createBadge(status));
  article.append(header);
  appendText(article, "span", detail);
  return article;
};

const createRow = (title, detail, status) => {
  const article = document.createElement("article");
  article.className = "row";
  const content = document.createElement("div");
  appendText(content, "strong", title);
  appendText(content, "span", detail);
  article.append(content, createBadge(status));
  return article;
};

const render = () => {
  const tenants = [...new Set(currentSnapshot.resources.map((resource) => resource.tenantId))];
  elements.tenantValue.textContent = tenants.length === 1 ? tenants[0] : `${tenants.length} tenants`;
  elements.exportedValue.textContent = currentSnapshot.exportedAt;
  elements.auditCountValue.textContent = String(currentSnapshot.auditEvents.length);
  elements.inventoryGrid.replaceChildren(...collections.map(renderMetric));
  elements.rawOutput.textContent = JSON.stringify(currentSnapshot, null, 2);

  renderRiskBars();
  renderGraph();

  renderList(
    elements.connectorList,
    currentSnapshot.connectors,
    (connector) =>
      createItem(
        "item",
        connector.name,
        `${connector.provider} ${connector.version} / ${connector.authType}`,
        connector.status
      )
  );

  renderList(
    elements.findingList,
    currentSnapshot.scannerFindings,
    (finding) => createRow(finding.title, `${finding.provider} / ${finding.checkId}`, finding.severity)
  );

  renderList(
    elements.policyList,
    currentSnapshot.policies,
    (policy) => createItem("item", policy.name, `priority ${policy.priority} / ${policy.status}`, policy.effect)
  );

  renderList(
    elements.controlList,
    currentSnapshot.controls,
    (control) =>
      createItem(
        "item",
        `${control.code}: ${control.title}`,
        `${control.category} / ${control.status}`,
        control.severity
      )
  );

  renderList(
    elements.auditTimeline,
    [...currentSnapshot.auditEvents].sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
    (event) =>
      createItem(
        "timelineItem",
        event.action,
        `${event.createdAt} / ${event.actorId} / ${event.targetType}:${event.targetId}`,
        event.outcome
      )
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
