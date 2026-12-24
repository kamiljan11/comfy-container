/* Service worker of the books only (ADR 0019), registered with scope "/ksiazki" by a page of the reader.
 * It is for a start without the net: a reload, or a phone that closed the page in its pocket. Moving
 * inside an open book does not need it (src/lib/reader/held.ts).
 * Pages of the books: network first, the kept copy when the net is gone or silent.
 * /assets/*: kept copy first (file names carry a content hash).
 * Pictures of the books and Google Fonts: kept copy at once, refreshed behind it.
 * Everything else (PDF, EPUB, other pages, server functions) passes through untouched.
 * Kill switch: replace this file with one that calls self.registration.unregister() and deletes the
 * caches starting with "kjb-" (ADR 0019 › Consequences).
 * Bump VERSION when these rules change; old caches are deleted on activate. */
const VERSION = "v1";
/** Each cache and how many files it holds; the oldest go first. */
const PAGES = { name: `kjb-pages-${VERSION}`, max: 50 };
const ASSETS = { name: `kjb-assets-${VERSION}`, max: 80 };
const PICTURES = { name: `kjb-pictures-${VERSION}`, max: 80 };
const FONTS = { name: `kjb-fonts-${VERSION}`, max: 40 };
/** The books themselves, written by src/lib/reader/held.ts. */
const BOOKS = "kjb-books-v1";
const KEEP = [PAGES.name, ASSETS.name, PICTURES.name, FONTS.name, BOOKS];
const SCOPE_PATH = "/ksiazki";
const NETWORK_TIMEOUT_MS = 4000;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => n.startsWith("kjb-") && !KEEP.includes(n)).map((n) => caches.delete(n)),
      );
      await self.clients.claim();
    })(),
  );
});

const inScope = (url) =>
  url.origin === self.location.origin &&
  (url.pathname === SCOPE_PATH || url.pathname.startsWith(`${SCOPE_PATH}/`));

/** The language is part of a page: its buttons are in it. Nothing else in the address is. */
function pageKey(url) {
  const lang = url.searchParams.get("lang");
  const query = lang === "pl" || lang === "en" ? `?lang=${lang}` : "";
  return `${url.origin}${url.pathname.replace(/\/+$/, "")}${query}`;
}

async function store(where, key, response) {
  const cache = await caches.open(where.name);
  await cache.put(key, response);
  const keys = await cache.keys();
  await Promise.all(
    keys.slice(0, Math.max(0, keys.length - where.max)).map((k) => cache.delete(k)),
  );
}

/** What a page needs to look like itself: its scripts and styles, and the pictures of the books. */
async function storeFilesOf(html) {
  const files = new Set();
  for (const m of html.matchAll(/(?:src|href)="(\/(?:assets|books\/web|books\/plates)\/[^"?#]+)"/g))
    files.add(m[1]);
  await Promise.all(
    [...files].map(async (path) => {
      if (await caches.match(path)) return;
      try {
        const r = await fetch(path);
        if (r.ok) await store(path.startsWith("/assets/") ? ASSETS : PICTURES, path, r);
      } catch {
        /* the net went away: the next visit tries again */
      }
    }),
  );
}

async function storePage(url, response) {
  const html = await response.clone().text();
  await store(PAGES, pageKey(url), response);
  await storeFilesOf(html);
}

async function keep(urls) {
  for (const raw of urls) {
    const url = new URL(raw, self.location.origin);
    if (!inScope(url)) continue;
    // a kept page is refreshed when somebody opens it with the net, see page()
    if (await caches.match(pageKey(url), { cacheName: PAGES.name })) continue;
    try {
      const r = await fetch(url, { credentials: "same-origin" });
      if (r.ok) await storePage(url, r);
    } catch (e) {
      console.warn("[ksiazki-sw] not kept", url.pathname, String(e));
    }
  }
}

self.addEventListener("message", (event) => {
  const data = event.data;
  if (data && data.type === "keep" && Array.isArray(data.urls)) {
    event.waitUntil(keep(data.urls.filter((u) => typeof u === "string").slice(0, 5)));
  }
});

async function page(request, event) {
  const url = new URL(request.url);
  const fromNet = fetch(request).then((r) => {
    if (r.ok) {
      const copy = r.clone();
      event.waitUntil(
        storePage(url, copy).catch((e) => console.warn("[ksiazki-sw] not kept", String(e))),
      );
    }
    return r;
  });
  const kept =
    (await caches.match(pageKey(url), { cacheName: PAGES.name })) ||
    (await caches.match(pageKey(url), { cacheName: PAGES.name, ignoreSearch: true }));
  // a page this device has never seen is worth any wait
  if (!kept) return fromNet;
  const silent = new Promise((resolve) => setTimeout(() => resolve(kept), NETWORK_TIMEOUT_MS));
  return Promise.race([fromNet.catch(() => kept), silent]);
}

async function keptFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const r = await fetch(request);
  if (r.ok) await store(ASSETS, request, r.clone());
  return r;
}

async function keptThenFresh(request, where, event) {
  const hit = await caches.match(request, { cacheName: where.name });
  const fresh = fetch(request).then(async (r) => {
    if (r.ok || r.type === "opaque") await store(where, request, r.clone());
    return r;
  });
  if (!hit) return fresh;
  event.waitUntil(fresh.catch(() => undefined));
  return hit;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const ours = url.origin === self.location.origin;
  if (request.mode === "navigate") {
    if (inScope(url)) event.respondWith(page(request, event));
  } else if (ours && url.pathname.startsWith("/assets/")) {
    event.respondWith(keptFirst(request));
  } else if (ours && /^\/books\/(web|plates)\//.test(url.pathname)) {
    event.respondWith(keptThenFresh(request, PICTURES, event));
  } else if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(keptThenFresh(request, FONTS, event));
  }
});
