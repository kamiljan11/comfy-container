# 0010 - Security fixes by a narrow override, under the 7-day release quarantine

- Status: accepted
- Date: 2026-12-05

## Context

CI step "Dependency audit (high+)" (`npm audit --audit-level=high` in
`.github/workflows/quality.yml`) went red on PR #123 with 13 advisories (4 high,
1 critical). The high ones all came from `ws` 8.21.0 (GHSA-37g9-w4hg-h9qr, DoS via
unbounded pong replies): `@cloudflare/vite-plugin` and `miniflare` pin `ws` to exactly
8.21.0, so no normal update reaches them. `seroval` 1.6.8 (TanStack SSR serializer,
runtime) had two moderate injection advisories. The critical one is `cross-spawn`
7.0.6 (via eslint, dev only, Windows command injection). `.npmrc` has
`min-release-age=7`: packages younger than 7 days are not installed (supply-chain rule).

## Decision

- Add `"ws": "^8.23.0"` to `overrides` in `package.json`. 8.23.x is a semver-minor
  step from the pinned 8.21.0, and it is old enough for the quarantine.
- Update `seroval` / `seroval-plugins` inside the `^1.6.7` range TanStack already
  declares (no override needed).
- Do not relax `min-release-age` and do not lower the audit threshold.
- `cross-spawn` (amended 2026-12-05 08:05Z, temporary, removed 23:15Z, see below): every release without the Windows advisories
  (7.1.1, 6.0.8 and later) was published 2026-11-28 or later, so all are still in the
  quarantine. Instead of waiting, `cross-spawn` is replaced by a local stand-in,
  `vendor/cross-spawn-shim` (devDependency `file:vendor/cross-spawn-shim`, override
  `"cross-spawn": "$cross-spawn"`). It delegates to `node:child_process.spawn/spawnSync`
  without a shell, so a command string is never parsed by `cmd.exe` and the advisories do
  not apply. eslint is the only consumer and spawns only for `--init`, `--mcp`,
  `--inspect-config` and `--env-info`; on Linux/macOS cross-spawn is itself a thin wrapper over
  `child_process`, so behaviour is unchanged. Tests: `src/lib/cross-spawn-shim.test.ts`.
- The stand-in's version `7.0.6-shim.0` is a prerelease, so it does not satisfy eslint's
  `^7.0.6` on its own; only the override selects it.
- After 2026-12-05T23:09Z: remove the folder, its test `src/lib/cross-spawn-shim.test.ts`,
  the devDependency and the override, install
  `cross-spawn` 7.1.1 (inside eslint's `^7.0.6` range), re-run the audit and the tests.
  While it existed, a dated test in `src/lib/cross-spawn-shim.test.ts` would have failed
  CI after 2026-12-06T23:09Z, so the stand-in could not stay by accident.
- Done 2026-12-05 23:15Z: stand-in, its test, the devDependency and the override removed;
  eslint now gets `cross-spawn` 7.1.1 (same publisher `satazor`, same dependencies, tarball
  diff = Windows escaping fix + fd close in readShebang; integrity matches the registry).
- Remove the `ws` override once `@cloudflare/vite-plugin` and `miniflare` depend on
  `ws` >= 8.23.0 themselves (check with `npm ls ws`).

## Alternatives considered

- `npm audit fix`: rejected. It moved wrangler 4.131 -> 4.168 and vite-plugin
  1.54 -> 1.70 (+46 packages, new Cloudflare SDK) and still left `ws` vulnerable.
- Bumping `@cloudflare/vite-plugin` to 1.72.1 (the fixed release): rejected. It was
  published 2026-12-04, inside the quarantine, and it is a large build-tool jump.
- Relaxing `min-release-age` or adding an exclude for `cross-spawn`: rejected. That
  would break the supply-chain rule to turn one CI check green a few hours earlier.
- Downgrading `cross-spawn` to 6.0.6 (outside the quarantine): rejected. It carries the
  same family of Windows advisories (GHSA-m6qr-m48x-3xhh `=6.0.6`, GHSA-w3gc `<6.0.8`).

## Consequences

- Lockfile change, net: 4 versions (`ws`, `seroval`, `seroval-plugins`, `cross-spawn`),
  1 nested `ws` copy removed. Build, lint, tsc, vitest and Playwright pass locally.
- `miniflare` / vite-plugin run with a `ws` minor they were not tested against
  (dev server and build only; the production bundle does not ship `ws`).
- The audit step is green (`npm audit --audit-level=high` exit 0, with the stand-in and after it;
  7 moderate advisories in typescript-eslint's `minimatch` remain, below the threshold).
- On Windows, eslint's `--init`, `--inspect-config` and `--mcp` could no longer start
  `npm`/`npx` (`.cmd` launchers need a shell) through the stand-in.
  Nobody runs it here (Linux laptop, Ubuntu CI); the stand-in lived about 15 hours.
- Recurring cost: none. One override (`ws`) to remove later.
