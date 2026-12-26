/* Service worker of the books only (ADR 0019), registered with scope "/ksiazki" by a page of the reader.
 * It is for a start without the net: a reload, or a phone that closed the page in its pocket. Moving
 * inside an open book does not need it (src/lib/reader/held.ts).
 * Pages of the books: network first, the kept copy when the net is gone or silent.
 * /assets/*: kept copy first (file names carry a content hash).
 * Pictures of the books and Google Fonts: kept copy at once, refreshed behind it.
 * The whole set (ADR 0027): both books with everything they need, in a cache "kjb-pack-<version>" that the page
 * itself fills and renews (src/lib/reader/pack.ts). A new set empties the caches of pages and pictures, so what
 * lies in them is always newer than the set and is asked first; the set is never trimmed here.
 * fetch() called by a script of the page passes through untouched: the set is filled that way and must get what the
 * site has now.
 * Everything else (PDF, EPUB, other pages, server functions) passes through untouched.
 * Kill switch: replace this file with one that calls self.registration.unregister() and deletes the
 * caches starting with "kjb-" (ADR 0019 › Consequences).
 * Bump VERSION only when the FORM of what is kept changes: old caches are deleted on activate, and readers lose the
 * chapters they had. New rules alone need no new version. */
const VERSION = "v1";
/** Each cache and how many files it holds; the oldest go first. */
const PAGES = { name: `kjb-pages-${VERSION}`, max: 50 };
const ASSETS = { name: `kjb-assets-${VERSION}`, max: 80 };
const PICTURES = { name: `kjb-pictures-${VERSION}`, max: 80 };
const FONTS = { name: `kjb-fonts-${VERSION}`, max: 40 };
/** The books themselves, written by src/lib/reader/held.ts. */
const BOOKS = "kjb-books-v1";
/** The same names as in src/lib/reader/pack.ts. */
const PACK = "kjb-pack-";
const PACK_META = "/ksiazki/-/pack.json";
/** Small things of ours outside the folders above that the set holds. */
const SMALL = /^\/(signature\.webp|favicon\.svg|ksiazki\.webmanifest|ksiazki-icons\/[\w-]+\.png)$/;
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
        names
          .filter((n) => n.startsWith("kjb-") && !n.startsWith(PACK) && !KEEP.includes(n))
          .map((n) => caches.delete(n)),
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

/** A copy out of a cache, without making the cache when another tab has just deleted it. */
const from = (name, key) => caches.match(key, { cacheName: name, ignoreVary: true });

/** The sets, complete ones first and the newest of them first of all. */
async function sets() {
  const names = (await caches.keys()).filter((n) => n.startsWith(PACK));
  const all = await Promise.all(
    names.map(async (name) => {
      const meta = await from(name, PACK_META);
      return { name, at: meta ? ((await meta.json()).at ?? 0) : -1 };
    }),
  );
  return all.sort((a, b) => b.at - a.at).map((s) => s.name);
}

/** A copy out of the set. */
async function packed(key) {
  for (const name of await sets()) {
    const hit = await from(name, key);
    if (hit) return hit;
  }
  return undefined;
}

/** Whether the scripts and styles of a kept page are here: without them it opens and does nothing. */
async function works(html) {
  const code = [...html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)].map((m) => m[1]);
  const here = await Promise.all(code.map((path) => caches.match(path, { ignoreVary: true })));
  return here.every(Boolean);
}

/** The kept page for an address: the newest one that works, else any, whose text can at least be read. */
async function keptPage(url) {
  let lame;
  for (const name of [PAGES.name, ...(await sets())]) {
    const hit = await from(name, pageKey(url));
    if (!hit) continue;
    if (await works(await hit.clone().text())) return hit;
    lame ??= hit;
  }
  return lame || otherForm(url);
}

/** The kept page in the other form of its address, with or without a language: the browser is sent there, so
 *  that the page and its address speak the same language. */
async function otherForm(url) {
  const bare = `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
  for (const key of [bare, `${bare}?lang=pl`, `${bare}?lang=en`]) {
    if (key === pageKey(url)) continue;
    if ((await from(PAGES.name, key)) || (await packed(key))) return Response.redirect(key);
  }
  return undefined;
}

async function store(where, key, response) {
  const cache = await caches.open(where.name);
  await cache.put(key, response);
  const keys = await cache.keys();
  await Promise.all(
    keys.slice(0, Math.max(0, keys.length - where.max)).map((k) => cache.delete(k)),
  );
}

/** What a page needs to look like itself: its scripts and styles, and the pictures of the books. False when
 *  one of its scripts or styles did not come. */
async function storeFilesOf(html) {
  const files = new Set();
  for (const m of html.matchAll(/(?:src|href)="(\/(?:assets|books\/web|books\/plates)\/[^"?#]+)"/g))
    files.add(m[1]);
  const here = await Promise.all(
    [...files].map(async (path) => {
      if (await caches.match(path)) return true;
      const code = path.startsWith("/assets/");
      try {
        const r = await fetch(path);
        if (r.ok) await store(code ? ASSETS : PICTURES, path, r);
        return r.ok || !code;
      } catch {
        return !code; // the net went away: the next visit tries again
      }
    }),
  );
  return here.every(Boolean);
}

async function storePage(url, response) {
  const html = await response.clone().text();
  // the page last: one that is kept without its scripts opens and does nothing
  if (await storeFilesOf(html)) await store(PAGES, pageKey(url), response);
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
  const silent = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT_MS));
  // a page this device has never seen is worth any wait
  const patient = silent.then(async () => (await keptPage(url)) || fromNet);
  const offline = async (e) => (await keptPage(url)) || Promise.reject(e);
  return Promise.race([fromNet.catch(offline), patient]);
}

async function keptFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const r = await fetch(request);
  if (r.ok) await store(ASSETS, request, r.clone());
  return r;
}

async function same(a, b) {
  const [x, y] = await Promise.all([a.arrayBuffer(), b.arrayBuffer()]);
  if (x.byteLength !== y.byteLength) return false;
  const [p, q] = [new Uint8Array(x), new Uint8Array(y)];
  return p.every((v, i) => v === q[i]);
}

/** The kept picture at once, and the one the site has now behind it, for the next time. */
async function picture(request, event) {
  const own = await packed(request.url);
  const hit = (await from(PICTURES.name, request)) || own;
  const fresh = fetch(request).then(async (r) => {
    if (!r.ok) return r;
    // what the set has already is not kept a second time, and a copy between the two is out of date
    if (own && (await same(r.clone(), own.clone())))
      await (await caches.open(PICTURES.name)).delete(request);
    else await store(PICTURES, request, r.clone());
    return r;
  });
  if (!hit) return fresh;
  event.waitUntil(fresh.catch(() => undefined));
  return hit.clone();
}

/** Typefaces: a file of Google never changes under its name, and a stylesheet of any age names files that are
 *  there. The set has the two together, so it goes first. */
async function font(request, event) {
  const own = await packed(request.url);
  if (own) return own;
  const hit = await from(FONTS.name, request);
  const fresh = fetch(request).then(async (r) => {
    if (r.ok || r.type === "opaque") await store(FONTS, request, r.clone());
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
  } else if (request.destination === "") {
    return; // fetch() of a script, see above
  } else if (ours && url.pathname.startsWith("/assets/")) {
    event.respondWith(keptFirst(request));
  } else if (ours && /^\/books\/(web|plates)\//.test(url.pathname)) {
    event.respondWith(picture(request, event));
  } else if (ours && SMALL.test(url.pathname)) {
    event.respondWith(
      fetch(request).catch(async (e) => (await packed(url.pathname)) || Promise.reject(e)),
    );
  } else if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(font(request, event));
  }
});
