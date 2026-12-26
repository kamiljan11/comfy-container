// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { offlineList } from "./scripts/books/offline-list.ts";

/**
 * Vercel's Skew Protection pins a browser to one deployment through the `__vdpl` cookie, which the
 * Nitro Vercel preset sets on every page navigation when the project has the feature on. On this
 * site the cookie went stale in a long-lived browser: the page came from the newest deployment, its
 * /assets/ requests were pinned to an older one, and the files answered 404 (measured 2026-12-22 in
 * the owner's browser: 404 with cookies, 200 without; docs/RUNBOOK.md › Okno po deployu).
 * So: no new `__vdpl` cookie, and one route that deletes a cookie left over from earlier builds.
 */
const DROP_SKEW_COOKIE = {
  src: "/.*",
  has: [{ type: "header", key: "Sec-Fetch-Dest", value: "document" }],
  headers: {
    "Set-Cookie": "__vdpl=; Path=/; Max-Age=0; SameSite=Strict; Secure; HttpOnly",
  },
  continue: true,
};

/** What the books need to be read without the net (scripts/books/offline-list.ts): asked for anew every time, so that
 *  a device never saves by the list of an older release. */
const FILE_LIST = {
  src: "/ksiazki-files\\.json",
  headers: { "Cache-Control": "public, max-age=0, must-revalidate" },
  continue: true,
};

// Vercel adds only HSTS by itself: these stop other sites from framing our pages and browsers from
// guessing file types.
const SECURITY_HEADERS = {
  src: "/.*",
  headers: {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  },
  continue: true,
};

// The wrapper's type lists only the Nitro options it sets itself (preset, output, cloudflare), but
// it hands the whole object on to Nitro, which knows `vercel`. Hence the wider type here.
const nitro: { preset?: string } & Record<string, unknown> = {
  vercel: {
    skewProtection: false,
    config: { routes: [DROP_SKEW_COOKIE, SECURITY_HEADERS, FILE_LIST] },
  },
};

export default defineConfig({ nitro, vite: { plugins: [offlineList()] } });
