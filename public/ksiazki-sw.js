/* Service worker of the books only (ADR 0019, 0027), registered with scope "/ksiazki" by a page of the reader. It is
 * for a start without the net; moving inside an open book does not need it (src/lib/reader/held.ts).
 *
 * A device with the whole set (src/lib/reader/pack.ts): pages, pictures and typefaces come from the net, and from the
 *   set when the net is gone or silent. Nothing else is kept beside it.
 * A device without one: opened pages are kept as they are read. Pages: the net first, else the kept copy. Pictures and
 *   typefaces: the kept copy at once, refreshed behind it.
 * /assets/*: kept copy first (file names carry a content hash).
 * fetch() called by a script of the page passes through untouched: a set is filled that way.
 * An answer of the net goes to the page first. Keeping it comes behind and may fail: a full device harms nobody.
 *
 * To switch the sets off: KEEP_BOOKS in src/lib/reader/offline.ts. To end the worker altogether: replace this file
 * by one that calls self.registration.unregister() and deletes the caches starting with "kjb-" (docs/RUNBOOK.md).
 * Bump VERSION only when the FORM of what is kept changes: old caches are deleted on activate, and readers lose the
 * chapters they had. */
const VERSION = "v1";
/** Each cache and how many files it holds; the oldest go first. */
const PAGES = { name: `kjb-pages-${VERSION}`, max: 50 };
const ASSETS = { name: `kjb-assets-${VERSION}`, max: 80 };
const PICTURES = { name: `kjb-pictures-${VERSION}`, max: 80 };
const FONTS = { name: `kjb-fonts-${VERSION}`, max: 40 };
/** The books themselves, written by src/lib/reader/held.ts. */
const BOOKS = "kjb-books-v1";
/** The same names as in src/lib/reader/pack.ts. */
const SET_CACHE = "kjb-set-v1";
const SET = "/ksiazki/-/set.json";
const KEEP = [PAGES.name, ASSETS.name, PICTURES.name, FONTS.name, BOOKS, SET_CACHE];
const SCOPE_PATH = "/ksiazki";
const NETWORK_TIMEOUT_MS = 4000;
/** After one silence the device answers by itself for this long, without waiting for every single picture. */
const QUIET_MS = 60_000;
/** Small things of ours outside the folders of the books that a set holds. */
const SMALL = /^\/(signature\.webp|favicon\.svg|ksiazki\.webmanifest|ksiazki-icons\/[\w-]+\.png)$/;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      const old = names.filter((n) => n.startsWith("kjb-") && !KEEP.includes(n));
      await Promise.all(old.map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

const inScope = (url) =>
  url.origin === self.location.origin &&
  (url.pathname === SCOPE_PATH || url.pathname.startsWith(`${SCOPE_PATH}/`));

/** The language is part of a page: its buttons are in it. Nothing else in the address is. */
function pageKey(url, lang = url.searchParams.get("lang")) {
  const query = lang === "pl" || lang === "en" ? `?lang=${lang}` : "";
  return `${url.pathname.replace(/\/+$/, "")}${query}`;
}

/** A copy out of a cache, or out of any (""); does not make the cache when it is not there. A storage that fails is as
 *  good as empty: a reader with the net must not notice. */
async function from(name, key) {
  try {
    return await caches.match(key, { ...(name ? { cacheName: name } : {}), ignoreVary: true });
  } catch (e) {
    console.warn("[ksiazki-sw] cannot read what is kept", String(e));
    return undefined;
  }
}

/* ── the whole set ── */

const theSet = async () => (await from(SET_CACHE, SET))?.json().catch(() => undefined);

async function inSet(set, address) {
  // "before": the code an app still runs that was open when the set was renewed
  const key = set.files[address] ?? set.before?.[address];
  return key && from(SET_CACHE, key);
}

let quietUntil = 0;
/** The net, and what the device has when the net is gone or says nothing for four seconds. `news` gets a good answer of
 *  the net, behind the one the page has. */
async function netElse(request, event, kept, news = async () => {}) {
  if (!navigator.onLine || Date.now() < quietUntil) {
    const hit = await kept();
    if (hit) return hit;
  }
  const net = fetch(request).then((r) => {
    quietUntil = 0;
    if (r.ok) event.waitUntil(news(r.clone()));
    return r;
  });
  event.waitUntil(net.catch(() => undefined));
  const silent = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT_MS)).then(
    async () => {
      const hit = await kept();
      if (!hit) return net; // what this device has never seen is worth any wait
      quietUntil = Date.now() + QUIET_MS;
      return hit;
    },
  );
  const gone = async (e) => (await kept()) || Promise.reject(e);
  return Promise.race([net.catch(gone), silent]);
}

/** A page out of the set. The set is in one language: another form of the address is sent to that one, so that the page
 *  and its address speak the same. */
async function pageInSet(set, url) {
  const own = pageKey(url, set.lang);
  const hit = await inSet(set, own);
  return hit && (pageKey(url) === own ? hit : Response.redirect(url.origin + own));
}

/* ── page by page ── */

async function store(where, key, response) {
  try {
    const cache = await caches.open(where.name);
    await cache.put(key, response);
    const keys = await cache.keys();
    const over = keys.slice(0, Math.max(0, keys.length - where.max));
    await Promise.all(over.map((k) => cache.delete(k)));
  } catch (e) {
    console.warn("[ksiazki-sw] not kept", String(e));
  }
}

/** What a page needs to look like itself: its scripts and styles, and the pictures of the books. False when one of its
 *  scripts or styles did not come. */
async function storeFilesOf(html) {
  const named = html.matchAll(/(?:src|href)="(\/(?:assets|books\/web|books\/plates)\/[^"?#]+)"/g);
  const here = await Promise.all(
    [...new Set([...named].map((m) => m[1]))].map(async (path) => {
      if (await from("", path)) return true;
      const code = path.startsWith("/assets/");
      const r = await fetch(path).catch(() => undefined); // the net went away: the next visit tries again
      if (r?.ok) await store(code ? ASSETS : PICTURES, path, r);
      return !code || !!r?.ok;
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
  if (await theSet()) return;
  for (const raw of urls) {
    const url = new URL(raw, self.location.origin);
    // a kept page is refreshed when somebody opens it with the net
    if (!inScope(url) || (await from(PAGES.name, pageKey(url)))) continue;
    try {
      const r = await fetch(url, { credentials: "same-origin" });
      if (r.ok) await storePage(url, r);
    } catch (e) {
      console.warn("[ksiazki-sw] not kept", url.pathname, String(e));
    }
  }
}

self.addEventListener("message", (event) => {
  const data = event.data ?? {};
  if (data.type === "keep" && Array.isArray(data.urls))
    event.waitUntil(keep(data.urls.filter((u) => typeof u === "string").slice(0, 5)));
  // "which set can you open?": the page says "readable without the net" only after this answer
  if (data.type === "set")
    event.waitUntil(theSet().then((set) => event.ports[0].postMessage(set?.rev ?? "")));
});

/** A kept page, in the language that was asked for or in the other one. */
async function keptPage(url) {
  const own = pageKey(url);
  const hit = await from(PAGES.name, own);
  if (hit) return hit;
  for (const lang of ["", "pl", "en"]) {
    const key = pageKey(url, lang);
    if (key !== own && (await from(PAGES.name, key))) return Response.redirect(url.origin + key);
  }
  return undefined;
}

/* ── answers ── */

async function page(request, event) {
  const url = new URL(request.url);
  const set = await theSet();
  if (set) return netElse(request, event, () => pageInSet(set, url));
  return netElse(
    request,
    event,
    () => keptPage(url),
    (r) => storePage(url, r),
  );
}

async function code(request, event) {
  const set = await theSet();
  const hit =
    (set && (await inSet(set, new URL(request.url).pathname))) || (await from("", request));
  if (hit) return hit;
  const r = await fetch(request);
  if (r.ok && !set) event.waitUntil(store(ASSETS, request, r.clone()));
  return r;
}

async function picture(request, where, event) {
  const url = new URL(request.url);
  const set = await theSet();
  if (set)
    return netElse(request, event, () => inSet(set, where === FONTS ? url.href : url.pathname));
  const hit = await from(where.name, request);
  const fresh = fetch(request).then((r) => {
    if (r.ok || r.type === "opaque") event.waitUntil(store(where, request, r.clone()));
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
    event.respondWith(code(request, event));
  } else if (ours && (/^\/books\/(web|plates)\//.test(url.pathname) || SMALL.test(url.pathname))) {
    event.respondWith(picture(request, PICTURES, event));
  } else if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(picture(request, FONTS, event));
  }
});
