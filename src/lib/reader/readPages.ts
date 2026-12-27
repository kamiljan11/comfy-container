import type { BookKey } from "./pages";

/** Which chapters have been read to their end; the contents mark them. On the device only. */

const keyOf = (book: BookKey) => `kj-reader-read-${book}`;
const NONE: ReadonlySet<string> = new Set();
/** The last answer for a book: the same set as long as the device holds the same. */
const last = new Map<
  BookKey,
  { raw: string | null; held: ReadonlySet<string>; all: ReadonlySet<string> }
>();
/** Marks the device did not take. They hold for this visit and go along with the next write. */
const unsaved = new Map<BookKey, ReadonlySet<string>>();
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

function stored(book: BookKey): string | null {
  try {
    return localStorage.getItem(keyOf(book));
  } catch {
    return null; // blocked storage
  }
}

/** Always what is on the device now, whichever tab wrote it. */
export function readPages(book: BookKey): ReadonlySet<string> {
  const raw = stored(book);
  const held = unsaved.get(book) ?? NONE;
  const was = last.get(book);
  if (was && was.raw === raw && was.held === held) return was.all;
  const all = new Set([...parseRead(raw), ...held]);
  last.set(book, { raw, held, all });
  return all;
}

export function markRead(book: BookKey, ids: string[]): void {
  const before = readPages(book);
  if (ids.every((id) => before.has(id))) return;
  const all = [...new Set([...before, ...ids])];
  try {
    localStorage.setItem(keyOf(book), JSON.stringify(all));
    unsaved.delete(book);
  } catch (err) {
    console.warn("[reader] could not save on this device", err);
    unsaved.set(book, new Set([...(unsaved.get(book) ?? NONE), ...ids]));
  }
  listeners.forEach((fn) => fn());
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
