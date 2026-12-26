/** Both books kept on the device as a whole (ADR 0027): every page, picture, script and typeface of the reader
 *  in one cache of the browser. A new one is filled beside the old one and takes its place only when it is
 *  complete, so there is always a whole set. public/ksiazki-sw.js answers from it without the net. */

/** The name is followed by the version. public/ksiazki-sw.js knows both of these. */
export const PACK = "kjb-pack-";
const META = "/ksiazki/-/pack.json";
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

export type Trouble = "net" | "room";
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

/** The complete set on this device, or null. */
export async function currentPack(): Promise<Pack | null> {
  try {
    for (const name of await packNames()) {
      const meta: unknown = await (await (await caches.open(name)).match(META))?.json();
      if (typeof meta === "object" && meta !== null && "rev" in meta) return meta as Pack;
    }
  } catch (err) {
    console.warn("[reader] cannot see what is kept here", err);
  }
  return null;
}

async function writeMeta(cache: Cache, meta: Pack) {
  await cache.put(META, new Response(JSON.stringify(meta)));
}

/** Notes that the set was compared with the site and is of today. */
export async function confirmPack(pack: Pack, now: number): Promise<Pack> {
  const next = { ...pack, at: now };
  await writeMeta(await caches.open(PACK + pack.rev), next);
  return next;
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

/** Fills a set and puts it in the place of the old one. What an attempt that was cut off has brought stays,
 *  and is not asked for again. Throws a PackError. */
export async function makePack(
  wanted: Wanted,
  told: (share: number) => void,
  now: number,
): Promise<Pack> {
  let cache: Cache;
  try {
    cache = await caches.open(PACK + wanted.rev);
  } catch (err) {
    throw new PackError("room", String(err));
  }
  let bytes = 0;
  let done = 0;
  let known = wanted.pages.length + wanted.files.length + 30;
  let said = 0;
  const step = () => {
    done++;
    said = Math.max(said, Math.min(0.99, done / Math.max(known, done + 1)));
    told(said);
  };
  const put = async (url: string, response: Response) => {
    try {
      await cache.put(url, response);
    } catch (err) {
      throw new PackError("room", String(err));
    }
  };
  /** Brings one file unless it is here, and gives its text when somebody wants to look into it. */
  const bring = async (url: string, look = false): Promise<string> => {
    // the name of a file of ours or of Google carries its content: a copy of any age is right
    const lasting = url.startsWith("/assets/") || url.startsWith("https://fonts.gstatic.com/");
    const had = (await cache.match(url)) ?? (lasting ? await caches.match(url) : undefined);
    // an opaque copy has no size and cannot be looked into
    let answer = had?.type === "opaque" ? undefined : had;
    if (!answer) {
      try {
        answer = await ask(url, lasting ? {} : { cache: "no-cache" });
      } catch (err) {
        throw new PackError("net", `${url}: ${String(err)}`);
      }
      if (!answer.ok) throw new PackError("net", `${url}: ${answer.status}`);
    }
    let body: Blob;
    try {
      body = await answer.blob();
    } catch (err) {
      throw new PackError("net", `${url}: ${String(err)}`);
    }
    await put(url, plain(body, answer));
    bytes += body.size;
    step();
    return look ? body.text() : "";
  };

  for (const [url, text] of Object.entries(wanted.ready)) {
    await put(url, new Response(text));
    bytes += text.length;
  }
  const files = new Set(wanted.files);
  const sheets = new Set<string>();
  await each(wanted.pages, async (path) => {
    const html = await bring(path, true);
    filesIn(html).forEach((f) => files.add(f));
    fontSheetsIn(html).forEach((f) => sheets.add(f));
  });
  known = wanted.pages.length + files.size + 30;
  const inside = new Set<string>();
  await each([...files], async (path) => {
    const css = path.endsWith(".css");
    const text = await bring(path, css);
    if (css) filesIn(text).forEach((f) => files.has(f) || inside.add(f));
  });
  await each([...inside], async (path) => void (await bring(path)));

  let fonts = true;
  try {
    const faces = new Set<string>();
    await each([...sheets], async (url) =>
      latinFontsIn(await bring(url, true)).forEach((f) => faces.add(f)),
    );
    await each([...faces], async (url) => void (await bring(url)));
  } catch (err) {
    if (err instanceof PackError && err.why === "room") throw err;
    // the books can be read without them; the reader is told
    console.warn("[reader] the typefaces were not kept", err);
    fonts = false;
  }

  const pack: Pack = { rev: wanted.rev, made: wanted.made, bytes, at: now, fonts };
  try {
    await writeMeta(cache, pack);
  } catch (err) {
    throw new PackError("room", String(err));
  }
  for (const name of await packNames()) if (name !== PACK + wanted.rev) await caches.delete(name);
  told(1);
  return pack;
}
