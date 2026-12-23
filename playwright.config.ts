/// <reference types="node" />
// E2E tests (e2e/*.spec.ts) against a production build of the site.
//
// Why a node-server build: the default build targets Cloudflare Workers
// (nitro output in .output/), and `vite preview` cannot serve it — TanStack's
// preview plugin looks for dist/server/server.js. NITRO_PRESET=node-server
// builds the same app into .output/server/index.mjs, which plain node serves.
// The chat bot only calls its server function when a visitor sends a message,
// so no API keys are needed for these tests.
import { defineConfig, devices } from "@playwright/test";

// 4173 by default, overridable because Windows with Hyper-V reserves whole
// port ranges (here 4122-4221, see `netsh interface ipv4 show excludedportrange
// protocol=tcp`). A server that cannot bind exits silently and Playwright only
// reports "webServer exited early", so: E2E_PORT=4183 npx playwright test.
const PORT = Number(process.env.E2E_PORT ?? 4173);
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  retries: 0,
  // One browser at a time: the home page renders a Three.js scene, and with
  // parallel workers the home-page tests hit 30 s teardown timeouts (6 of 12 runs
  // locally); on one worker 12 of 12 passed. The suite is small, so this costs little.
  workers: 1,
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, testIgnore: /mobile\.spec\.ts/ },
    // phone emulation (412 px, touch) for the checks that pin the mobile pass (PR #42)
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /mobile\.spec\.ts/ },
  ],
  webServer: {
    command: "npx vite build && node .output/server/index.mjs",
    url: baseURL,
    // no key for the server started here, even when the shell has one, so that no test asks the paid
    // model; a server that already runs on the port is used as it is
    env: { NITRO_PRESET: "node-server", PORT: String(PORT), ANTHROPIC_API_KEY: "" },
    // the build takes ~40 s locally and longer on a cold CI runner
    timeout: 240_000,
    reuseExistingServer: !process.env.CI,
    stdout: "ignore",
    stderr: "pipe",
  },
});
