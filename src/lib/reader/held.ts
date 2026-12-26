import type { BookKey, Hit, ReaderPage } from "./pages";
import { keptSet } from "./pack";
import { findInPages } from "./pages";
import {
  getBook,
  getPage,
  getShelf,
  getWhole,
  isBookKey,
  searchBook,
  shelfSize,
  type BookInfo,
  type WholeBook,
} from "./reader.functions";

/** The book on the device (ADR 0019): once a chapter is open the whole book comes down in the background
 *  (35 to 95 KB on the wire), so the next chapter, the contents and the search need no net. It stays in
 *  memory for this visit and in the browser's cache for the next one. The server never fills this. */

/** public/ksiazki-sw.js clears caches by the same beginning of the name. */
const CACHE = "kjb-books-v1";
const addressOf = (key: BookKey) => `/ksiazki/-/${key}.json`;

const held = new Map<BookKey, WholeBook>();
const coming = new Map<BookKey, Promise<WholeBook | null>>();

const isWhole = (v: unknown): v is WholeBook =>
  typeof v === "object" &&
  v !== null &&
  Array.isArray((v as WholeBook).pages) &&
  Array.isArray((v as WholeBook).book?.pages);

async function toDevice(key: BookKey, whole: WholeBook): Promise<void> {
  try {
    const cache = await caches.open(CACHE);
    await cache.put(addressOf(key), new Response(JSON.stringify(whole)));
  } catch (err) {
    // no room or a private window: the book is still held for this visit
    console.warn("[reader] could not keep the book on this device", err);
  }
}

async function fromDevice(key: BookKey): Promise<WholeBook | null> {
  try {
    // the copy of the last visit with the net is newer than the set, which clears it away when it is made (pack.ts)
    const inSet = (await keptSet())?.files[addressOf(key)] ?? "none";
    const kept: unknown = await (
      (await caches.match(addressOf(key), { cacheName: CACHE })) ?? (await caches.match(inSet))
    )?.json();
    return isWhole(kept) ? kept : null;
  } catch {
    return null; // blocked or damaged storage reads as "nothing kept"
  }
}

const ANSWERS_MS = 45_000;
/** The text of both books as the server has it now, by the address it is kept under. Throws when no answer comes, or
 *  another text than the one asked for. */
export async function freshBooks(text: string): Promise<Record<string, string>> {
  const late = new Promise<never>((_, no) =>
    setTimeout(() => no(new Error("no answer")), ANSWERS_MS),
  );
  const one = async (key: BookKey) => {
    const whole = await Promise.race([getWhole({ data: { book: key } }), late]);
    if (!isWhole(whole) || whole.text !== text) throw new Error("not this text");
    return [addressOf(key), JSON.stringify(whole)] as const;
  };
  return Object.fromEntries(await Promise.all([one("short"), one("full")]));
}

/** Fetches the whole book once; without the net it takes the copy of an earlier visit. */
export function holdBook(key: BookKey): Promise<WholeBook | null> {
  const here = held.get(key);
  if (here) return Promise.resolve(here);
  const running = coming.get(key);
  if (running) return running;
  const job = getWhole({ data: { book: key } })
    .then(async (whole) => {
      if (whole) await toDevice(key, whole);
      return whole;
    })
    .catch(() => fromDevice(key))
    .then((whole) => {
      if (whole) held.set(key, whole);
      return whole;
    })
    .finally(() => coming.delete(key));
  coming.set(key, job);
  return job;
}

export function heldPage(key: string, id: string): { book: BookInfo; page: ReaderPage } | null {
  const whole = isBookKey(key) ? held.get(key) : undefined;
  const page = whole?.pages.find((p) => p.id === id);
  return whole && page ? { book: whole.book, page } : null;
}

/** From the server, or, when it cannot be reached, from the device; throws when neither has it. */
async function orHeld<T>(key: string, ask: () => Promise<T>, take: (w: WholeBook) => T | null) {
  try {
    return await ask();
  } catch (err) {
    const whole = typeof window !== "undefined" && isBookKey(key) ? await holdBook(key) : null;
    const kept = whole && take(whole);
    if (!kept) throw err;
    return kept;
  }
}

export async function openPage(key: string, id: string) {
  return (
    heldPage(key, id) ??
    (await orHeld(
      key,
      () => getPage({ data: { book: key, id } }),
      () => heldPage(key, id),
    ))
  );
}

export async function openBook(key: string): Promise<BookInfo | null> {
  return orHeld(
    key,
    () => getBook({ data: { book: key } }),
    (whole) => whole.book,
  );
}

/** Both books on the shelf; without the net from what the device holds. */
export async function openShelf(): ReturnType<typeof getShelf> {
  try {
    return await getShelf();
  } catch (err) {
    if (typeof window === "undefined") throw err;
    const [short, full] = await Promise.all([holdBook("short"), holdBook("full")]);
    if (!short || !full) throw err;
    return { short: shelfSize(short.pages), full: shelfSize(full.pages) };
  }
}

export async function searchHeld(key: BookKey, q: string): Promise<Hit[]> {
  const whole = held.get(key);
  if (whole) return findInPages(whole.pages, q);
  return orHeld(
    key,
    () => searchBook({ data: { book: key, q } }),
    (kept) => findInPages(kept.pages, q),
  );
}
