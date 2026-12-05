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
- Do not relax `min-release-age` and do not lower the audit threshold. `cross-spawn`
  7.1.1 (published 2026-11-28T23:09Z) is installed by a plain `npm update cross-spawn`
  once it clears the quarantine (2026-12-05T23:09Z). It is inside eslint's `^7.0.6` range,
  so no override is needed.
- Remove the `ws` override once `@cloudflare/vite-plugin` and `miniflare` depend on
  `ws` >= 8.23.0 themselves (check with `npm ls ws`).

## Alternatives considered

- `npm audit fix`: rejected. It moved wrangler 4.131 -> 4.168 and vite-plugin
  1.54 -> 1.70 (+46 packages, new Cloudflare SDK) and still left `ws` vulnerable.
- Bumping `@cloudflare/vite-plugin` to 1.72.1 (the fixed release): rejected. It was
  published 2026-12-04, inside the quarantine, and it is a large build-tool jump.
- Relaxing `min-release-age` or adding an exclude for `cross-spawn`: rejected. That
  would break the supply-chain rule to turn one CI check green a few hours earlier.

## Consequences

- Lockfile change: 3 versions, 1 nested `ws` copy removed. Build, lint, tsc,
  vitest 633/633 and Playwright 92/92 pass locally.
- `miniflare` / vite-plugin run with a `ws` minor they were not tested against
  (dev server and build only; the production bundle does not ship `ws`).
- The audit step stays red because of `cross-spawn` until the quarantine ends.
  This is accepted and written down here, not hidden.
- Recurring cost: none. One override to remove later.
