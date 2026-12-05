import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

// Temporary shim for cross-spawn (docs/adr/0010). eslint resolves it through the
// "cross-spawn" override; these tests pin the API eslint calls.
const require = createRequire(import.meta.url);
type SpawnSync = (
  cmd: string,
  args?: string[],
  opts?: object,
) => { status: number | null; stdout: Buffer; error?: Error };
const shim = require("../../vendor/cross-spawn-shim") as {
  (cmd: string, args?: string[], opts?: object): unknown;
  spawn: unknown;
  sync: SpawnSync;
};

describe("cross-spawn shim", () => {
  it("is what eslint resolves for cross-spawn", () => {
    const fromEslint = createRequire(require.resolve("eslint/package.json"))("cross-spawn");
    expect(fromEslint).toBe(shim);
  });

  it("exposes the call, spawn and sync shapes", () => {
    expect(typeof shim).toBe("function");
    expect(shim.spawn).toBe(shim);
    expect(typeof shim.sync).toBe("function");
  });

  it("sync runs a program and returns its output", () => {
    const r = shim.sync(process.execPath, ["-e", "process.stdout.write('ok')"]);
    expect(r.status).toBe(0);
    expect(r.stdout.toString()).toBe("ok");
  });

  it("never runs the command through a shell", () => {
    const r = shim.sync(process.execPath, [
      "-e",
      "process.stdout.write(process.argv[1])",
      "a && echo pwned",
    ]);
    expect(r.stdout.toString()).toBe("a && echo pwned");
  });

  it("reports a missing program as an error, not a throw", () => {
    const r = shim.sync("definitely-not-a-real-program-xyz", []);
    expect(r.error).toBeInstanceOf(Error);
  });

  it("is removed soon after the quarantine ends (docs/adr/0010)", () => {
    // cross-spawn 7.1.1 clears min-release-age=7 at 2026-12-05T23:09Z; one day of grace.
    // When this fails: delete vendor/cross-spawn-shim, this file, the devDependency and
    // the "cross-spawn" override, then `npm install` so eslint gets cross-spawn 7.1.1.
    expect(Date.now()).toBeLessThan(Date.parse("2026-12-06T23:09:00Z"));
  });
});
