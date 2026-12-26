import type { BookKey } from "./pages";

/** Which chapters have been read to their end; the contents mark them. On the device only. */

const keyOf = (book: BookKey) => `kj-reader-read-${book}`;
const NONE: ReadonlySet<string> = new Set();
const known = new Map<BookKey, ReadonlySet<string>>();
const listeners = new Set<() => void>();

export function parseRead(raw: string | null): string[] {
  try {
    const v: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(v)
      ? v.filter((id): id is string => typeof id === "string" && /^[a-z0-9-]{1,120}$/.test(id))
      : [];
  } catch {
    return []; // a damaged value reads as "nothing read"
  }
}

export function readPages(book: BookKey): ReadonlySet<string> {
  let set = known.get(book);
  if (!set) {
    try {
      set = new Set(parseRead(localStorage.getItem(keyOf(book))));
    } catch {
      set = NONE; // blocked storage
    }
    known.set(book, set);
  }
  return set;
}

export function markRead(book: BookKey, ids: string[]): void {
  const before = readPages(book);
  if (ids.every((id) => before.has(id))) return;
  const next = new Set([...before, ...ids]);
  known.set(book, next);
  listeners.forEach((fn) => fn());
  try {
    localStorage.setItem(keyOf(book), JSON.stringify([...next]));
  } catch (err) {
    console.warn("[reader] could not save on this device", err);
  }
}

export const readStore = {
  subscribe(fn: () => void): () => void {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  none: () => NONE,
};
