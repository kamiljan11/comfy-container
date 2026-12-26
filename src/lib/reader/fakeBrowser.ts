import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

/** For tests only: the caches of a browser, a site that can change and go away, and the real worker of the books
 *  (public/ksiazki-sw.js) between them and the page. */
const HERE = "https://x.test";
const full = (k: string | URL | { url: string }): string =>
  new URL(typeof k === "string" ? k : "url" in k ? k.url : k.href, HERE).href;
const short = (url: string) => (url.startsWith(HERE) ? url.slice(HERE.length) : url);

export function fakeCaches() {
  const all = new Map<string, Map<string, Response>>();
  const state = { full: false };
  const cacheOf = (files: Map<string, Response>) => ({
    match: async (k: string) => files.get(full(k))?.clone(),
    put: async (k: string, r: Response) => {
      if (state.full) throw new DOMException("full", "QuotaExceededError");
      files.delete(full(k));
      files.set(full(k), r);
    },
    keys: async () => [...files.keys()].map((url) => ({ url })),
    delete: async (k: string) => files.delete(full(k)),
  });
  const caches = {
    open: async (name: string) => {
      if (!all.has(name)) all.set(name, new Map());
      return cacheOf(all.get(name)!);
    },
    has: async (name: string) => all.has(name),
    keys: async () => [...all.keys()],
    // a handle that is still open goes on writing into nowhere, as in a browser
    delete: async (name: string) => all.delete(name),
    match: async (k: string, how?: { cacheName?: string }) => {
      for (const [name, files] of all) {
        if (how?.cacheName && how.cacheName !== name) continue;
        const hit = files.get(full(k));
        if (hit) return hit.clone();
      }
      return undefined;
    },
  };
  /** What lies in a cache, address by address. */
  const inside = (name: string) => [...(all.get(name)?.keys() ?? [])].map(short);
  const text = async (name: string, k: string) => all.get(name)?.get(full(k))?.clone().text();
  const put = (name: string, k: string, body: string) => {
    if (!all.has(name)) all.set(name, new Map());
    all.get(name)!.set(full(k), new Response(body));
  };
  return { caches, state, names: () => [...all.keys()], inside, text, put };
}

/** `site` = what the server answers now, by path. */
export function fakeWorker(
  box: ReturnType<typeof fakeCaches>,
  net: { site: Record<string, string>; online: boolean },
) {
  const heard: Record<string, (e: unknown) => void> = {};
  const waiting: Promise<unknown>[] = [];
  const direct = async (k: string | { url: string }): Promise<Response> => {
    if (!net.online) throw new TypeError("Failed to fetch");
    const body = net.site[new URL(full(k)).pathname];
    return new Response(body ?? "", { status: body === undefined ? 404 : 200 });
  };
  runInNewContext(readFileSync(new URL("../../../public/ksiazki-sw.js", import.meta.url), "utf8"), {
    self: {
      addEventListener: (type: string, fn: (e: unknown) => void) => (heard[type] = fn),
      location: { origin: HERE },
      skipWaiting: async () => {},
      clients: { claim: async () => {} },
    },
    ...{ caches: box.caches, fetch: direct, URL, Response, console, setTimeout },
  });
  const wait = (p: Promise<unknown>) => void waiting.push(p);
  /** A request of the page. `destination` is "" for fetch() of a script, as in a browser. */
  const ask = (path: string, destination: string, mode = "no-cors"): Promise<Response> => {
    let answer: Promise<Response> | undefined;
    heard.fetch({
      request: { method: "GET", url: full(path), mode, destination },
      respondWith: (r: Promise<Response>) => (answer = r),
      waitUntil: wait,
    });
    return answer ?? direct(path);
  };
  return {
    picture: (path: string) => ask(path, "image"),
    script: (path: string) => ask(path, "script"),
    open: (path: string) => ask(path, "document", "navigate"),
    fetch: (path: string) => ask(path, "", "cors"),
    fire: async (type: string, more = {}) => {
      heard[type]({ ...more, waitUntil: wait });
      await settled();
    },
    settled,
  };
  /** Until everything the worker does behind an answer is done. */
  async function settled() {
    while (waiting.length) await waiting.shift()?.catch(() => undefined);
  }
}
