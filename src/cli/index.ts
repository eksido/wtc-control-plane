import { Command, InvalidArgumentError } from "commander";
import { ZodError, type ZodType } from "zod";
import {
  createControlPlane,
  createControlObjectSchema,
  createPolicyRuleSchema,
  createWtcResourceSchema,
  policyEvaluationInputSchema
} from "../index.js";
import { controlPlaneSnapshotSchema } from "../domain/schemas.js";
import type { ControlPlane } from "../control-plane.js";
import type { ControlPlaneSnapshot } from "../domain/types.js";
import { nowIso } from "../utils/time.js";

type FileOptions = {
  file: string;
};

type JsonOptions = FileOptions & {
  json: string;
};

export const runCli = async (argv = process.argv): Promise<void> => {
  const program = new Command();

  program
    .name("wtc-control-plane")
    .description("WTC control-plane SDK utilities")
    .version("1.0.0")
    .exitOverride();

  program
    .command("init")
    .requiredOption("--file <path>", "JSON snapshot file")
    .description("Create an empty control-plane snapshot file")
    .action(async (options: FileOptions) => {
      const cp = await loadControlPlane(options.file);
      await cp.importSnapshot(emptySnapshot());
      printJson(await cp.exportSnapshot());
    });

  program
    .command("snapshot")
    .requiredOption("--file <path>", "JSON snapshot file")
    .description("Print the current control-plane snapshot")
    .action(async (options: FileOptions) => {
      const cp = await loadControlPlane(options.file);
      printJson(await cp.exportSnapshot());
    });

  program
    .command("add-resource")
    .requiredOption("--file <path>", "JSON snapshot file")
    .requiredOption("--json <json>", "resource JSON")
    .description("Add or update a resource")
    .action(async (options: JsonOptions) => {
      const cp = await loadControlPlane(options.file);
      printJson(await cp.registerResource(parseJson(options.json, createWtcResourceSchema)));
    });

  program
    .command("add-control")
    .requiredOption("--file <path>", "JSON snapshot file")
    .requiredOption("--json <json>", "control JSON")
    .description("Add or update a control object")
    .action(async (options: JsonOptions) => {
      const cp = await loadControlPlane(options.file);
      printJson(await cp.registerControl(parseJson(options.json, createControlObjectSchema)));
    });

  program
    .command("add-policy")
    .requiredOption("--file <path>", "JSON snapshot file")
    .requiredOption("--json <json>", "policy JSON")
    .description("Add or update a policy")
    .action(async (options: JsonOptions) => {
      const cp = await loadControlPlane(options.file);
      printJson(await cp.addPolicy(parseJson(options.json, createPolicyRuleSchema)));
    });

  program
    .command("evaluate")
    .requiredOption("--file <path>", "JSON snapshot file")
    .requiredOption("--json <json>", "policy evaluation input JSON")
    .description("Evaluate local policies and append an audit event")
    .action(async (options: JsonOptions) => {
      const cp = await loadControlPlane(options.file);
      printJson(await cp.evaluatePolicy(parseJson(options.json, policyEvaluationInputSchema)));
    });

  program
    .command("list-resources")
    .requiredOption("--file <path>", "JSON snapshot file")
    .description("List resources")
    .action(async (options: FileOptions) => {
      const cp = await loadControlPlane(options.file);
      printJson(await cp.listResources({ tenantId: undefined }));
    });

  program
    .command("list-controls")
    .requiredOption("--file <path>", "JSON snapshot file")
    .description("List controls")
    .action(async (options: FileOptions) => {
      const cp = await loadControlPlane(options.file);
      printJson(await cp.listControls({ tenantId: undefined }));
    });

  program
    .command("list-audit-events")
    .requiredOption("--file <path>", "JSON snapshot file")
    .description("List audit events")
    .action(async (options: FileOptions) => {
      const cp = await loadControlPlane(options.file);
      printJson(await cp.listAuditEvents({ tenantId: undefined }));
    });

  try {
    await program.parseAsync(argv);
  } catch (error) {
    handleCliError(error);
  }
};

const loadControlPlane = async (filePath: string): Promise<ControlPlane> =>
  createControlPlane({
    tenantId: "*",
    store: "file",
    filePath
  });

const parseJson = <T>(raw: string, schema: ZodType<T>): T => {
  try {
    return schema.parse(JSON.parse(raw));
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new InvalidArgumentError(`Invalid JSON: ${error.message}`);
    }
    throw error;
  }
};

const printJson = (value: unknown): void => {
  console.log(JSON.stringify(value, null, 2));
};

const emptySnapshot = (): ControlPlaneSnapshot =>
  controlPlaneSnapshotSchema.parse({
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

const handleCliError = (error: unknown): never => {
  if (error instanceof ZodError) {
    console.error(`Validation failed: ${error.issues.map((issue) => issue.message).join("; ")}`);
    process.exitCode = 1;
    return undefined as never;
  }

  if (error instanceof InvalidArgumentError || error instanceof Error) {
    console.error(error.message);
    process.exitCode = 1;
    return undefined as never;
  }

  console.error("Unknown CLI error.");
  process.exitCode = 1;
  return undefined as never;
};

if (import.meta.url === `file://${process.argv[1]}`) {
  await runCli(process.argv);
}
