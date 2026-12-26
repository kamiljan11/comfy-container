/** Both books kept on the device as a whole (ADR 0027): every page, picture, script and typeface of the reader
 *  in one cache of the browser. A new one is filled beside the old one and takes its place only when it is
 *  complete, so there is always a whole set. public/ksiazki-sw.js answers from it without the net. */

/** The name is followed by the version. public/ksiazki-sw.js knows both of these. */
export const PACK = "kjb-pack-";
const META = "/ksiazki/-/pack.json";
/** When the filling of a set began. */
const BEGAN = "/ksiazki/-/began";
/** Kept page by page by the worker; a new set is fresher than all of it. */
const OLDER = /^kjb-(pages|pictures)-/;
/** What the button says before anybody has measured; e2e/books-app.spec.ts compares it with the real size. */
export const PACK_MB = 10;

export interface Pack {
  rev: string;
  /** The code of the site and the language it was made with: another one asks for a new set at once. */
  made: string;
  bytes: number;
  /** When it was completed or last found to be of today, ms. */
  at: number;
  /** False when Google Fonts did not answer: the letters are those of the device then. */
  fonts: boolean;
}

/** The net went away, the device is full, or the browser has taken the set away again. */
export type Trouble = "net" | "room" | "lost";
export class PackError extends Error {
  readonly why: Trouble;
  constructor(why: Trouble, message: string) {
    super(message);
    this.name = "PackError";
    this.why = why;
  }
}

/** Files a page or a stylesheet of ours names. Pure. */
export function filesIn(text: string): string[] {
  const found = new Set<string>();
  for (const m of text.matchAll(/["'(](\/(?:assets|books\/web|books\/plates)\/[\w./-]+)["')]/g))
    found.add(m[1]);
  return [...found];
}

/** Stylesheets of Google Fonts a page asks for. Pure. */
export function fontSheetsIn(html: string): string[] {
  const all = html.matchAll(/href="(https:\/\/fonts\.googleapis\.com\/[^"]+)"/g);
  return [
    ...new Set(
      [...all].map((m) => m[1].replaceAll("&amp;", "&")).filter((u) => u.includes("family=")),
    ),
  ];
}

/** The font files for Polish and English out of such a stylesheet, which lists every script there is. Pure. */
export function latinFontsIn(css: string): string[] {
  const faces = [...css.matchAll(/\/\*\s*latin(?:-ext)?\s*\*\/\s*@font-face\s*\{[^}]*\}/g)];
  const from = faces.length ? faces.map((m) => m[0]).join("\n") : css;
  return [...new Set([...from.matchAll(/url\((https:\/\/[^)\s]+)\)/g)].map((m) => m[1]))];
}

const packNames = async () => (await caches.keys()).filter((n) => n.startsWith(PACK));

/** Reads without opening: caches.open() of a set another tab has just deleted would make an empty one. */
async function metaOf(name: string): Promise<Pack | null> {
  const meta: unknown = await (await caches.match(META, { cacheName: name }))?.json();
  return typeof meta === "object" && meta !== null && "rev" in meta ? (meta as Pack) : null;
}

/** The complete set on this device, or null; the newest when there are two for a moment. */
export async function currentPack(): Promise<Pack | null> {
  try {
    const all = await Promise.all((await packNames()).map(metaOf));
    return all.reduce((a, b) => (a && (!b || !isOlder(a, b)) ? a : b), null);
  } catch (err) {
    console.warn("[reader] cannot see what is kept here", err);
    return null;
  }
}

/** Two sets never think of each other as the older one. */
const isOlder = (a: Pack, b: Pack) => a.at < b.at || (a.at === b.at && a.rev < b.rev);

let last: Promise<unknown> = Promise.resolve();
/** One tab at a time changes the sets. A browser without locks (Safari before 15.4) has only the order inside
 *  this tab, and takePlace() is careful enough for the rest. */
function alone<T>(work: (locked: boolean) => Promise<T>): Promise<T> {
  const locks = typeof navigator === "undefined" ? undefined : navigator.locks;
  if (locks) return locks.request("kjb-pack", () => work(true)) as Promise<T>;
  const next = last.then(() => work(false));
  last = next.catch(() => undefined);
  return next;
}

async function writeMeta(cache: Cache, meta: Pack) {
  await cache.put(META, new Response(JSON.stringify(meta)));
}

/** Notes that the set was compared with the site and is of today. Null when it is not there any more. */
export const confirmPack = (pack: Pack, now: number): Promise<Pack | null> =>
  alone(async () => {
    const name = PACK + pack.rev;
    if (!(await metaOf(name))) return null;
    const next = { ...pack, at: now };
    await writeMeta(await caches.open(name), next);
    return metaOf(name);
  });

/** The version of a set. */
export async function revOf(...parts: string[]): Promise<string> {
  const sum = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(parts.join("\n")));
  const hex = Array.from(new Uint8Array(sum).slice(0, 8), (b) => b.toString(16).padStart(2, "0"));
  return hex.join("");
}

/** Without the headers that speak of the way over the net, or of who had asked. */
function plain(body: Blob, from: Response): Response {
  const type = from.headers.get("content-type");
  return new Response(body, { headers: type ? { "content-type": type } : {} });
}

const AT_ONCE = 4;
/** Four at a time. The first failure ends it, but only once the others have finished what they had begun:
 *  nobody may go on telling of progress after the failure was told. */
async function each<T>(all: T[], work: (one: T) => Promise<void>) {
  const queue = [...all];
  const ends = await Promise.allSettled(
    Array.from({ length: AT_ONCE }, async () => {
      for (let one = queue.shift(); one !== undefined; one = queue.shift())
        try {
          await work(one);
        } catch (err) {
          queue.length = 0;
          throw err;
        }
    }),
  );
  const failed = ends.find((e) => e.status === "rejected");
  if (failed) throw failed.reason;
}

/** A phone changes from one net to another in the middle of a hundred files: a file gets two more tries. */
const TRY_AGAIN_MS = [300, 1200];
async function ask(url: string, how: RequestInit): Promise<Response> {
  for (const wait of TRY_AGAIN_MS)
    try {
      return await fetch(url, how);
    } catch {
      await new Promise((r) => setTimeout(r, wait));
    }
  return fetch(url, how);
}

export interface Wanted {
  rev: string;
  made: string;
  pages: string[];
  /** Pictures, signs and scripts that no page names in its text. */
  files: string[];
  /** Answers that are here already, by their address. */
  ready: Record<string, string>;
}

/** Counts files into a share that never goes back. */
function progress(known: number, told: (share: number) => void) {
  let [all, done, said] = [known, 0, 0];
  return {
    expect: (n: number) => void (all = n),
    step: () => {
      done++;
      said = Math.max(said, Math.min(0.99, done / Math.max(all, done + 1)));
      told(said);
    },
  };
}

const roomOr = async (work: Promise<unknown>) => {
  try {
    await work;
  } catch (err) {
    throw new PackError("room", String(err));
  }
};

/** Brings files into a cache. fetch() of a script passes the worker by (public/ksiazki-sw.js), so what comes is
 *  what the site has now, never a copy out of the set before. */
function filler(cache: Cache, step: () => void) {
  let bytes = 0;
  const put = async (url: string, body: Blob, from?: Response) => {
    await roomOr(cache.put(url, from ? plain(body, from) : new Response(body)));
    bytes += body.size;
  };
  const fresh = async (url: string, lasting: boolean): Promise<Response> => {
    const answer = await ask(url, lasting ? {} : { cache: "no-cache" });
    if (!answer.ok) throw new Error(String(answer.status));
    return answer;
  };
  /** Brings one file unless it is here, and gives its text when somebody wants to look into it. */
  const bring = async (url: string, look = false): Promise<string> => {
    // the name of a file of ours or of Google carries its content: a copy of any age is right
    const lasting = url.startsWith("/assets/") || url.startsWith("https://fonts.gstatic.com/");
    const had = (await cache.match(url)) ?? (lasting ? await caches.match(url) : undefined);
    let answer: Response;
    let body: Blob;
    try {
      // an opaque copy has no size and cannot be looked into
      answer = had && had.type !== "opaque" ? had : await fresh(url, lasting);
      body = await answer.blob();
    } catch (err) {
      throw new PackError("net", `${url}: ${String(err)}`);
    }
    await put(url, body, answer);
    step();
    return look ? body.text() : "";
  };
  return { put, bring, bytes: () => bytes };
}
type Bring = ReturnType<typeof filler>["bring"];

/** The pages, and everything they and their stylesheets name. Returns the font stylesheets they ask for. */
async function crawl(bring: Bring, wanted: Wanted, expect: (n: number) => void): Promise<string[]> {
  const files = new Set(wanted.files);
  const sheets = new Set<string>();
  await each(wanted.pages, async (path) => {
    const html = await bring(path, true);
    filesIn(html).forEach((f) => files.add(f));
    fontSheetsIn(html).forEach((f) => sheets.add(f));
  });
  expect(wanted.pages.length + files.size + 30);
  const inside = new Set<string>();
  await each([...files], async (path) => {
    const css = path.endsWith(".css");
    const text = await bring(path, css);
    if (css) filesIn(text).forEach((f) => files.has(f) || inside.add(f));
  });
  await each([...inside], async (path) => void (await bring(path)));
  return [...sheets];
}

/** The typefaces. False when Google did not answer: the books can be read without them, and the reader is told. */
async function bringFonts(bring: Bring, sheets: string[]): Promise<boolean> {
  try {
    const faces = new Set<string>();
    await each(sheets, async (url) =>
      latinFontsIn(await bring(url, true)).forEach((f) => faces.add(f)),
    );
    await each([...faces], async (url) => void (await bring(url)));
    return true;
  } catch (err) {
    if (err instanceof PackError && err.why === "room") throw err;
    console.warn("[reader] the typefaces were not kept", err);
    return false;
  }
}

const DAY_MS = 24 * 3600 * 1000;
/** Whether a set may go now that `pack` is complete. Without locks another tab may be at work: a set that is newer,
 *  or was begun less than a day ago and is not complete, is let be. */
async function mayGo(name: string, pack: Pack, locked: boolean): Promise<boolean> {
  if (name === PACK + pack.rev) return false;
  if (locked) return true;
  const other = await metaOf(name);
  if (other) return isOlder(other, pack);
  const began = Number(await (await caches.match(BEGAN, { cacheName: name }))?.text());
  return !(pack.at - began < DAY_MS);
}

/** Puts a filled set in the place of the one before. Nothing is deleted before this one is seen to be there. */
async function takePlace(cache: Cache, pack: Pack, locked: boolean): Promise<Pack> {
  await roomOr(writeMeta(cache, pack));
  const name = PACK + pack.rev;
  if (!(await metaOf(name))) throw new PackError("lost", `${name} is gone`);
  for (const other of await packNames())
    if (await mayGo(other, pack, locked)) await caches.delete(other);
  // copies from before the set would cover it, and the scripts of those pages may be gone with the old set
  for (const old of await caches.keys()) if (OLDER.test(old)) await caches.delete(old);
  const there = await currentPack();
  if (!there) throw new PackError("lost", `${name} was taken away`);
  return there;
}

/** Fills a set and puts it in the place of the old one. What an attempt that was cut off has brought stays,
 *  and is not asked for again. Throws a PackError. */
export const makePack = (
  wanted: Wanted,
  told: (share: number) => void,
  now: number,
): Promise<Pack> =>
  alone(async (locked) => {
    const name = PACK + wanted.rev;
    // another tab has made the same one while this one was waiting
    const made = await metaOf(name);
    if (made) return made;
    const { expect, step } = progress(wanted.pages.length + wanted.files.length + 30, told);
    let cache!: Cache;
    await roomOr(caches.open(name).then((c) => (cache = c)));
    const { put, bring, bytes } = filler(cache, step);
    await roomOr(cache.put(BEGAN, new Response(String(now))));
    for (const [url, text] of Object.entries(wanted.ready)) await put(url, new Blob([text]));
    const sheets = await crawl(bring, wanted, expect);
    const fonts = await bringFonts(bring, sheets);
    const { rev, made: by } = wanted;
    const pack = await takePlace(cache, { rev, made: by, bytes: bytes(), at: now, fonts }, locked);
    told(1);
    return pack;
  });
