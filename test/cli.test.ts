import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterEach, describe, expect, test } from "vitest";

const execFileAsync = promisify(execFile);

let tempDir: string | undefined;

const runCli = (args: string[]) =>
  execFileAsync(process.execPath, ["--import", "tsx", join(process.cwd(), "src/cli/index.ts"), ...args]);

afterEach(async () => {
  if (tempDir !== undefined) {
    await rm(tempDir, { force: true, recursive: true });
    tempDir = undefined;
  }
});

describe("CLI", () => {
  test("initializes and evaluates a file store", async () => {
    tempDir = await mkdtemp(join(tmpdir(), "wtc-control-plane-cli-"));
    const filePath = join(tempDir, "state.json");

    await runCli(["init", "--file", filePath]);
    await runCli([
      "add-policy",
      "--file",
      filePath,
      "--json",
      JSON.stringify({
        tenantId: "demo",
        name: "Allow reads",
        description: "Allow repository reads.",
        effect: "allow",
        subjects: ["user:*"],
        actions: ["repo.read"],
        resources: ["github:repository:*"],
        conditions: {},
        priority: 10,
        status: "active"
      })
    ]);

    const { stdout } = await runCli([
      "evaluate",
      "--file",
      filePath,
      "--json",
      JSON.stringify({
        tenantId: "demo",
        subject: "user:franz",
        action: "repo.read",
        resource: "github:repository:eksido/CampaignBuilder",
        context: {},
        requestedAt: "2026-05-30T00:00:00.000Z"
      })
    ]);

    expect(JSON.parse(stdout).effect).toBe("allow");
  });
});
