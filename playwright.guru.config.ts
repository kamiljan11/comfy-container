/// <reference types="node" />
// The guru in a real browser, against stand-ins for the model and the two stores (scripts/guru/local.mjs):
//   npx playwright test -c playwright.guru.config.ts
// Apart from the main suite, because there the guru has to stay switched off, as it is without a store.
// No key and no paid call: the address of the model points at this computer.
import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 4174);
const LOCAL = Number(process.env.GURU_LOCAL_PORT ?? 4311);
const local = `http://127.0.0.1:${LOCAL}`;

export default defineConfig({
  testDir: "e2e-guru",
  forbidOnly: !!process.env.CI,
  workers: 1,
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    { command: `node scripts/guru/local.mjs ${LOCAL}`, url: `${local}/seen` },
    {
      command: process.env.GURU_BUILT
        ? "node .output/server/index.mjs"
        : "npx vite build && node .output/server/index.mjs",
      url: `http://localhost:${PORT}`,
      env: {
        NITRO_PRESET: "node-server",
        PORT: String(PORT),
        ANTHROPIC_API_KEY: "not-a-key",
        ANTHROPIC_BASE_URL: `${local}/v1`,
        GLOBAL_CONFIG: `${local}/config?token=local`,
        KV_REST_API_URL: `${local}/kv`,
        KV_REST_API_TOKEN: "local",
      },
      timeout: 240_000,
      stdout: "ignore",
      stderr: "pipe",
    },
  ],
});
