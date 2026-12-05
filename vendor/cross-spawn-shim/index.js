"use strict";
// Temporary stand-in for cross-spawn (docs/adr/0010). Every cross-spawn release
// without the Windows command-injection advisories was published on 2026-11-28 or
// later, so `.npmrc` min-release-age=7 blocks it until 2026-12-05T23:09Z.
// eslint is the only consumer (--init, --mcp, --inspect-config, --env-info); plain
// `eslint .` never spawns. On Linux/macOS cross-spawn itself is a thin wrapper over
// node:child_process, so delegating keeps behaviour. No shell is used, so the
// command string is never parsed by cmd.exe and the advisories do not apply.
// Remove this folder, src/lib/cross-spawn-shim.test.ts, the devDependency and the
// "cross-spawn" override once 7.1.1+ clears quarantine.
const childProcess = require("node:child_process");

function spawn(command, args, options) {
  return childProcess.spawn(command, args, options);
}

function spawnSync(command, args, options) {
  return childProcess.spawnSync(command, args, options);
}

module.exports = spawn;
module.exports.spawn = spawn;
module.exports.sync = spawnSync;
