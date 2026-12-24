/* Service worker of /slowniczek only (ADR 0013), registered with scope "/slowniczek".
 * Pages: network first (fresh when online), cached copy when offline.
 * /assets/*: cache first (file names carry a content hash, so a cached file never goes stale).
 * Google Fonts: stale-while-revalidate. Everything else passes through untouched.
 * Rollback ("kill switch"): replace this file with one that calls self.registration.unregister()
 * and deletes caches starting with "slw-" (docs/RUNBOOK.md › Słowniczek PWA).
 * Bump VERSION when the caching rules change; old caches are deleted on activate. */
const VERSION = "v1";
// the same number as PRECACHE_MAX in src/lib/slowniczek/pwa.ts (pwa.test.ts fails when they differ)
const PRECACHE_MAX = 800;
const PAGES = `slw-pages-${VERSION}`;
const ASSETS = `slw-assets-${VERSION}`;
const FONTS = `slw-fonts-${VERSION}`;
const KEEP = [PAGES, ASSETS, FONTS];
const SCOPE_PATH = "/slowniczek";
const NETWORK_TIMEOUT_MS = 4000;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => n.startsWith("slw-") && !KEEP.includes(n)).map((n) => caches.delete(n)),
      );
      await self.clients.claim();
    })(),
  );
});

const inScope = (url) =>
  url.origin === self.location.origin &&
  (url.pathname === SCOPE_PATH || url.pathname.startsWith(`${SCOPE_PATH}/`));
const pageKey = (url) => `${url.origin}${url.pathname.replace(/\/+$/, "") || "/"}`;

/** Asset URLs (/assets/...) a page's HTML loads, so the page also works offline. */
function assetsIn(html) {
  const out = new Set();
  for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)) out.add(m[1]);
  return [...out];
}

async function cacheAssets(paths) {
  const cache = await caches.open(ASSETS);
  await Promise.all(
    paths.map(async (p) => {
      if (await cache.match(p)) return;
      try {
        const r = await fetch(p);
        if (r.ok) await cache.put(p, r);
      } catch {
        /* offline or gone: the page still works online */
      }
    }),
  );
}

async function precache(urls) {
  const pages = await caches.open(PAGES);
  for (const raw of urls) {
    const url = new URL(raw, self.location.origin);
    if (!inScope(url)) continue;
    // already stored: skip it. A visited page is refreshed by page() (network-first), so a later visit
    // does not download the whole dictionary again (hundreds of pages, about 20 KB each).
    if (await pages.match(pageKey(url))) continue;
    try {
      const r = await fetch(url, { credentials: "same-origin" });
      if (!r.ok) continue;
      await pages.put(pageKey(url), r.clone());
      await cacheAssets(assetsIn(await r.text()));
    } catch (e) {
      // one page failed (offline or a timeout): keep going, the next visit tries the rest again
      console.warn("[slowniczek-sw] precache skipped", url.pathname, String(e));
    }
  }
}

self.addEventListener("message", (event) => {
  const data = event.data;
  if (data && data.type === "precache" && Array.isArray(data.urls)) {
    event.waitUntil(
      // + 3: the list is the start page, the A-Z index and the map plus up to PRECACHE_MAX entry pages
      precache(data.urls.filter((u) => typeof u === "string").slice(0, PRECACHE_MAX + 3)),
    );
  }
});

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}

async function page(request, event) {
  const url = new URL(request.url);
  const key = pageKey(url);
  const cache = await caches.open(PAGES);
  try {
    const r = await withTimeout(fetch(request), NETWORK_TIMEOUT_MS);
    if (r.ok) {
      await cache.put(key, r.clone());
      // the response goes out now; waitUntil keeps the worker alive until its assets are stored
      event.waitUntil(
        r
          .clone()
          .text()
          .then((html) => cacheAssets(assetsIn(html)))
          .catch((e) => console.warn("[slowniczek-sw] assets not cached", String(e))),
      );
    }
    return r;
  } catch {
    // an entry never opened online falls back to the dictionary's start page (its data is in the bundle)
    return (
      (await cache.match(key)) ||
      (await cache.match(pageKey(new URL(SCOPE_PATH, url)))) ||
      Response.error()
    );
  }
}

async function cacheFirst(request, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(request);
  if (hit) return hit;
  const r = await fetch(request);
  if (r.ok) await cache.put(request, r.clone());
  return r;
}

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(FONTS);
  const hit = await cache.match(request);
  const fresh = fetch(request)
    .then(async (r) => {
      if (r.ok || r.type === "opaque") await cache.put(request, r.clone());
      return r;
    })
    .catch(() => hit);
  event.waitUntil(fresh.then(() => undefined));
  return hit || fresh;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (request.mode === "navigate" && inScope(url)) {
    event.respondWith(page(request, event));
  } else if (url.origin === self.location.origin && url.pathname.startsWith("/assets/")) {
    event.respondWith(cacheFirst(request, ASSETS));
  } else if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(staleWhileRevalidate(request, event));
  }
});
