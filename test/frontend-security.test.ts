import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe("frontend example security", () => {
  test("does not use HTML injection APIs for snapshot rendering", async () => {
    const source = await readFile(join(process.cwd(), "examples/frontend/app.js"), "utf8");

    expect(source).not.toMatch(/\binnerHTML\b/u);
    expect(source).not.toMatch(/\bouterHTML\b/u);
    expect(source).not.toMatch(/\binsertAdjacentHTML\b/u);
    expect(source).not.toMatch(/\bdocument\.write\b/u);
  });
});
