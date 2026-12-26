/** Both books kept on the device as a whole (ADR 0027). The build writes a list of everything they need, each file
 *  with its hash (scripts/books/offline-list.ts). A saving fetches what is on the list and not here yet, checks it,
 *  and last of all writes one entry that names the files: that entry IS the set. public/ksiazki-sw.js reads it. */
import type { FileList } from "../../../scripts/books/offline-list";

/** The worker knows these two names. */
export const SET_CACHE = "kjb-set-v1";
export const SET = "/ksiazki/-/set.json";
const LIST = "/ksiazki-files.json";
/** Kept page by page by the worker for whoever has no set; a set has all of it. */
const ONE_BY_ONE = /^kjb-(pages|pictures|fonts)-/;
/** What the button says before anybody has measured; e2e/books-app.spec.ts compares it with the real size. */
export const PACK_MB = 10;

export interface Kept {
  rev: string;
  lang: string;
  bytes: number;
  /** False when Google Fonts did not answer: the letters are those of the device, and are asked for again. */
  fonts: boolean;
  /** Address -> key in SET_CACHE. A key has the hash or the version in it, so nothing is ever written over. */
  files: Record<string, string>;
}

/** The net is gone, the device is full, the site was renewed meanwhile, the browser has cleared its room, or it has no
 *  worker that could open the books. */
export type Trouble = "net" | "room" | "renewed" | "lost" | "browser";
export class PackError extends Error {
  readonly why: Trouble;
  constructor(why: Trouble, message: string) {
    super(message);
    this.name = "PackError";
    this.why = why;
  }
}

/** Stylesheets of Google Fonts a page asks for. Pure. */
export function fontSheetsIn(html: string): string[] {
  const all = html.matchAll(/href="(https:\/\/fonts\.googleapis\.com\/[^"]+)"/g);
  const urls = [...all].map((m) => m[1].replaceAll("&amp;", "&"));
  return [...new Set(urls.filter((u) => u.includes("family=")))];
}

/** The font files for Polish and English out of such a stylesheet, which lists every script there is. Pure. */
export function latinFontsIn(css: string): string[] {
  const faces = [...css.matchAll(/\/\*\s*latin(?:-ext)?\s*\*\/\s*@font-face\s*\{[^}]*\}/g)];
  const from = faces.length ? faces.map((m) => m[0]).join("\n") : css;
  return [...new Set([...from.matchAll(/url\((https:\/\/[^)\s]+)\)/g)].map((m) => m[1]))];
}

async function hashOf(body: Blob): Promise<string> {
  const sum = await crypto.subtle.digest("SHA-256", await body.arrayBuffer());
  const hex = Array.from(new Uint8Array(sum).slice(0, 8), (b) => b.toString(16).padStart(2, "0"));
  return hex.join("");
}

/** The set on this device, or null. */
export async function keptSet(): Promise<Kept | null> {
  try {
    const kept: unknown = await (await caches.match(SET, { cacheName: SET_CACHE }))?.json();
    return typeof kept === "object" && kept !== null && "files" in kept ? (kept as Kept) : null;
  } catch (err) {
    console.warn("[reader] cannot see what is kept here", err);
    return null;
  }
}

/** Gives the room back. */
export const dropSet = () => caches.delete(SET_CACHE);

/** Tries of one file: how long each may take, body included, and the pause before it. A silent net ends after a minute
 *  and a half; a deploy, during which the host mixes two releases, takes up to 20 s (assetReload.ts). */
const TRIES = [
  { pause: 0, limit: 15_000 },
  { pause: 3_000, limit: 25_000 },
  { pause: 12_000, limit: 35_000 },
];

/** Brings one address past the browser's own cache, which may hold a 404 of the minute of a deploy for a year. An
 *  answer that is not `right` is asked for again too. */
async function ask(url: string, right: (body: Blob) => boolean | Promise<boolean>): Promise<Blob> {
  let failed = new PackError("net", url);
  for (const { pause, limit } of TRIES) {
    if (pause) await new Promise((r) => setTimeout(r, pause));
    const clock = new AbortController();
    const timer = setTimeout(() => clock.abort(), limit);
    try {
      const r = await fetch(url, { cache: pause ? "reload" : "no-cache", signal: clock.signal });
      const body = r.ok ? await r.blob() : null;
      if (body && (await right(body))) return body;
      failed = new PackError("renewed", `${url}: ${body ? "another content" : r.status}`);
    } catch (err) {
      failed = new PackError("net", `${url}: ${String(err)}`);
    } finally {
      clearTimeout(timer);
    }
  }
  throw failed;
}

async function askList(): Promise<FileList> {
  const body = await ask(LIST, async (b) => (await b.text()).startsWith("{"));
  return JSON.parse(await body.text()) as FileList;
}

const AT_ONCE = 4;
/** Four at a time. The first failure ends it, once the others have finished what they had begun. */
async function each<T>(all: T[], work: (one: T) => Promise<void>) {
  const queue = [...all];
  const one = async () => {
    for (let next = queue.shift(); next !== undefined; next = queue.shift())
      await work(next).catch((err: unknown) => {
        queue.length = 0;
        throw err;
      });
  };
  const ends = await Promise.allSettled(Array.from({ length: AT_ONCE }, one));
  const failed = ends.find((e) => e.status === "rejected");
  if (failed) throw failed.reason;
}

/** Takes out what no set names: of a saving that was cut off, or of the set before. */
async function sweep(cache: Cache, files: string[]) {
  const named = new Set([SET, ...files].map((k) => new URL(k, location.href).href));
  for (const { url } of await cache.keys()) if (!named.has(url)) await cache.delete(url);
}

/** The text of a book as data; comes from the server function of the open page. */
export type Texts = () => Promise<Record<string, string>>;

/** Fetches everything of one release that is not here, and returns the entry that names it all. */
async function fill(
  cache: Cache,
  list: FileList,
  lang: string,
  texts: Texts,
  told: (share: number) => void,
): Promise<Kept> {
  const files: Kept["files"] = {};
  const keyOf = (url: string, mark: string) => `${url}${url.includes("?") ? "&" : "?"}kept=${mark}`;
  let [all, done] = [Object.keys(list.files).length + list.pages.length + 12, 0];
  const put = async (url: string, mark: string, body: Blob) => {
    try {
      await cache.put(keyOf(url, mark), new Response(body)); // the type of the body goes along
    } catch (err) {
      throw new PackError("room", String(err));
    }
    files[url] = keyOf(url, mark);
  };
  const bring = async (
    url: string,
    mark: string,
    right: (b: Blob) => boolean | Promise<boolean>,
  ) => {
    let body = await (await cache.match(keyOf(url, mark)))?.blob();
    if (body) files[url] = keyOf(url, mark);
    else await put(url, mark, (body = await ask(url, right)));
    told(Math.min(0.99, ++done / (all = Math.max(all, done + 1))));
    return body;
  };

  await each(Object.entries(list.files), async ([url, hash]) => {
    await bring(url, hash, async (b) => (await hashOf(b)) === hash);
  });
  // a page is made anew for every visitor, with the time in it, so it has no hash of its own: it is of this release
  // when it starts with the script of this release
  const sheets = new Set<string>();
  await each(list.pages, async (path) => {
    const html = await (
      await bring(`${path}?lang=${lang}`, list.rev, async (b) =>
        (await b.text()).includes(list.entry),
      )
    ).text();
    fontSheetsIn(html).forEach((s) => sheets.add(s));
  });
  const text = await texts().catch((err: unknown) => {
    // an open tab of an older release may ask for a function that is gone; a lost net shows in saveBooks()
    throw new PackError("renewed", `the text did not come: ${String(err)}`);
  });
  for (const [url, book] of Object.entries(text))
    await put(url, list.rev, new Blob([book], { type: "application/json" }));

  let fonts = true;
  try {
    const faces = new Set<string>();
    const some = (b: Blob) => b.size > 0;
    await each([...sheets], async (url) =>
      latinFontsIn(await (await bring(url, list.rev, some)).text()).forEach((f) => faces.add(f)),
    );
    await each([...faces], async (url) => void (await bring(url, "face", some)));
  } catch (err) {
    if (err instanceof PackError && err.why === "room") throw err;
    // the books can be read without them; the reader is told, and the next look asks again
    console.warn("[reader] the typefaces were not kept", err);
    fonts = false;
  }
  return { rev: list.rev, lang, bytes: 0, fonts, files };
}

/** The last step: looks that every file is there, writes the entry, and clears up behind it. */
async function changeOver(cache: Cache, kept: Kept): Promise<Kept> {
  for (const key of Object.values(kept.files)) {
    const body = await (await cache.match(key))?.blob();
    if (!body) throw new PackError("lost", `${key} is gone`);
    kept.bytes += body.size;
  }
  try {
    await cache.put(SET, new Response(JSON.stringify(kept)));
  } catch (err) {
    throw new PackError("room", String(err));
  }
  if ((await keptSet())?.rev !== kept.rev) throw new PackError("lost", "the set is gone");
  await sweep(cache, Object.values(kept.files));
  for (const name of await caches.keys()) if (ONE_BY_ONE.test(name)) await caches.delete(name);
  return kept;
}

/** Keeps both books as the site has them now, or finds that they are kept already. Null = switched off, and the room is
 *  given back. Runs under the lock of usePack.ts only. Throws a PackError. */
export async function saveBooks(
  lang: string,
  texts: Texts,
  told: (share: number) => void,
): Promise<Kept | null> {
  let list = await askList();
  for (let again = false; ; again = true) {
    if (list.off) {
      await dropSet();
      return null;
    }
    const old = await keptSet();
    if (old && old.rev === list.rev && old.lang === lang && old.fonts) return old;
    let cache: Cache | undefined;
    try {
      cache = await caches.open(SET_CACHE);
      return await changeOver(cache, await fill(cache, list, lang, texts, told));
    } catch (err) {
      const why = err instanceof PackError ? err.why : "room"; // caches.open() itself
      if (why === "room" && cache) await sweep(cache, Object.values(old?.files ?? {}));
      // the site may have changed in the middle, then once more by the list of now; or the net is gone, says askList()
      const now = why === "renewed" ? await askList() : list;
      if (again || now.rev === list.rev)
        throw err instanceof PackError ? err : new PackError(why, String(err));
      list = now;
    }
  }
}
