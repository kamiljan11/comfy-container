import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

/** For tests only: a browser and a site for the books kept on a device. Caches that can be full, or stop in the middle;
 *  a site with releases, a deploy window, a browser cache that keeps a 404, a net that goes, is silent or breaks; and
 *  a real worker between them. After the harness of the review of 26.12.2026. */
export const HERE = "https://x.test";
type Key = string | URL | { url: string };
const full = (k: Key): string =>
  new URL(typeof k === "string" ? k : "url" in k ? k.url : k.href, HERE).href;
const shaOf = (text: string) => createHash("sha256").update(text).digest("hex").slice(0, 16);
export const PAGE = "/ksiazki/short/x";
export const COVER = "/books/web/cover-short.webp";
export const WORKER = readFileSync(
  new URL("../../../public/ksiazki-sw.js", import.meta.url),
  "utf8",
);

export function fakeCaches() {
  const all = new Map<string, Map<string, { r: Response; size: number }>>();
  const st = { quota: Infinity, ops: 0, dieAt: Infinity, dead: false };
  /** The browser is closed at the n-th change: nothing after it happens. */
  const change = async () => {
    if (st.dead || ++st.ops > st.dieAt) {
      st.dead = true;
      await new Promise(() => {});
    }
  };
  const used = () =>
    [...all.values()].flatMap((m) => [...m.values()]).reduce((sum, f) => sum + f.size, 0);
  const cacheOf = (files: Map<string, { r: Response; size: number }>) => ({
    match: async (k: Key) => files.get(full(k))?.r.clone(),
    put: async (k: Key, r: Response) => {
      await change();
      const size = (await r.clone().arrayBuffer()).byteLength;
      if (used() - (files.get(full(k))?.size ?? 0) + size > st.quota)
        throw new DOMException("full", "QuotaExceededError");
      files.delete(full(k));
      files.set(full(k), { r, size });
    },
    keys: async () => [...files.keys()].map((url) => ({ url })),
    delete: async (k: Key) => {
      await change();
      return files.delete(full(k));
    },
  });
  const caches = {
    open: async (name: string) => {
      if (!all.has(name)) all.set(name, new Map());
      return cacheOf(all.get(name)!);
    },
    keys: async () => [...all.keys()],
    delete: async (name: string) => {
      await change();
      return all.delete(name);
    },
    match: async (k: Key, how?: { cacheName?: string }) => {
      for (const [name, files] of all) {
        if (how?.cacheName && how.cacheName !== name) continue;
        const hit = files.get(full(k));
        if (hit) return hit.r.clone();
      }
      return undefined;
    },
  };
  const count = (name: string) => all.get(name)?.size ?? 0;
  /** localStorage of the same browser. */
  const local = new Map<string, string>();
  const has = async (name: string) => all.has(name);
  return {
    all,
    st,
    caches: { ...caches, has },
    used,
    count,
    local,
    names: () => [...all.keys()].filter(count),
  };
}

export function fakeNet() {
  const n = {
    release: "A",
    picture: "p1",
    /** The text of the books, which no file name tells. */
    text: "t1",
    online: true,
    google: true,
    /** The host has the page of the new release, not its files yet. */
    window: false,
    off: false,
    pad: "",
    count: 0,
    dieAfter: Infinity,
    deployAfter: Infinity,
    /** Every answer takes this long, ms. */
    slow: 0,
    /** The n-th request and all after it never get an answer. */
    silentFrom: Infinity,
    /** Addresses whose body breaks off the next time. */
    breaks: new Set<string>(),
    log: [] as string[],
    http: new Map<string, Response>(),
    files: (): Record<string, string> => ({
      [`/assets/index-${n.release}.js`]: `code ${n.release}${n.pad}`,
      [`/assets/reader-${n.release}.css`]: `style ${n.release}${n.pad}`,
      [`/assets/tool-${n.release}.js`]: `tool ${n.release}${n.pad}`,
      [COVER]: `${n.picture}${n.pad}`,
      "/books/web/same.webp": `same${n.pad}`,
    }),
    list: () => {
      const files: Record<string, string> = Object.fromEntries(
        Object.entries(n.files()).map(([k, v]) => [k, shaOf(v)]),
      );
      const pages = ["/ksiazki", PAGE];
      const rev = shaOf(JSON.stringify([files, pages, n.text]));
      const list = { rev, entry: `/assets/index-${n.release}.js`, text: n.text, files, pages };
      return n.off ? { ...list, off: true, files: {} as typeof files, pages: [] } : list;
    },
    answer: (url: URL): Response | null => {
      const { hostname, pathname: p } = url;
      if (hostname.endsWith("googleapis.com"))
        return n.google
          ? new Response("/* latin */ @font-face{src:url(https://fonts.gstatic.com/s/a.woff2)}")
          : null;
      if (hostname.endsWith("gstatic.com")) return n.google ? new Response("face") : null;
      if (p === "/ksiazki-files.json") return new Response(JSON.stringify(n.list()));
      if (p.startsWith("/ksiazki")) return new Response(pageOf(n.release, n.text));
      const text = n.files()[p];
      const code = p.startsWith("/assets/");
      if (text !== undefined && !(code && n.window))
        return new Response(text, code ? { headers: LASTS } : {});
      return new Response("not found", { status: 404, headers: code ? LASTS : {} });
    },
    fetch: async (k: Key, how: RequestInit = {}): Promise<Response> => {
      const url = full(k);
      await new Promise((r) => setImmediate(r));
      const had = n.http.get(url);
      if (had && !["no-cache", "reload", "no-store"].includes(how.cache ?? "")) return had.clone();
      n.count++;
      if (n.count > n.dieAfter) n.online = false;
      if (n.count > n.deployAfter) [n.release, n.picture] = ["B", "p2"];
      if (n.count >= n.silentFrom)
        return new Promise((_, no) => {
          how.signal?.addEventListener("abort", () => no(new DOMException("late", "AbortError")));
        });
      if (n.slow) await new Promise((r) => setTimeout(r, n.slow));
      const r = n.online ? n.answer(new URL(url)) : null;
      if (!r) throw new TypeError("Failed to fetch");
      const path = url.replace(HERE, "");
      n.log.push(path);
      if (n.breaks.delete(path))
        return new Response(
          new ReadableStream({ start: (c) => c.error(new TypeError("network error")) }),
        );
      if (r.headers.get("cache-control")?.includes("immutable")) n.http.set(url, r.clone());
      return r;
    },
  };
  return n;
}
const LASTS = { "cache-control": "public, max-age=31536000, immutable" };
/** Like a real one: made anew for everybody, with the time in it. */
export const pageOf = (release: string, text: string) =>
  `<i>${release}</i><meta name="books-text" content="books-text ${text}"><b>${text}</b><script src="/assets/index-${release}.js"></script><link rel="stylesheet" href="/assets/reader-${release}.css"><img src="${COVER}"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=L"><script>u:${process.hrtime.bigint()}</script>`;

export function fakeWorker(
  box: ReturnType<typeof fakeCaches>,
  net: ReturnType<typeof fakeNet>,
  code = WORKER,
) {
  const heard: Record<string, ((e: unknown) => void) | undefined> = {};
  const waiting: Promise<unknown>[] = [];
  const state = { registered: true };
  const wait = (p: Promise<unknown>) => void waiting.push(p);
  runInNewContext(code, {
    self: {
      addEventListener: (type: string, fn: (e: unknown) => void) => (heard[type] = fn),
      location: { origin: HERE },
      skipWaiting: async () => {},
      clients: { claim: async () => {} },
      registration: { unregister: async () => (state.registered = false) },
    },
    navigator: {
      get onLine() {
        return net.online;
      },
    },
    ...{ caches: box.caches, fetch: net.fetch, URL, Response, console, setTimeout, Date },
  });
  /** Until everything the worker does behind an answer is done. */
  const settled = async () => {
    while (waiting.length) await waiting.shift()?.catch(() => undefined);
  };
  /** A request of the page. `destination` is "" for fetch() of a script, as in a browser. */
  const ask = (k: Key, destination: string, mode = "no-cors", how?: RequestInit) => {
    let answer: Promise<Response> | undefined;
    heard.fetch?.({
      request: { method: "GET", url: full(k), mode, destination },
      respondWith: (r: Promise<Response>) => (answer = r),
      waitUntil: wait,
    });
    return answer ?? net.fetch(k, how);
  };
  return {
    state,
    settled,
    open: (path: string) => ask(path, "document", "navigate"),
    script: (path: string) => ask(path, "script"),
    picture: (path: string) => ask(path, "image"),
    fetch: (k: Key, how?: RequestInit) => ask(k, "", "cors", how),
    fire: async (type: string, more = {}) => {
      heard[type]?.({ ...more, waitUntil: wait });
      await settled();
    },
    post: (data: unknown, ports: unknown[] = []) =>
      heard.message?.({ data, ports, waitUntil: wait }),
  };
}
