import type { BookKey, PageInfo } from "./pages";
import { inOrder, parseNote, type Note } from "./notes";
import { parsePlace, parsePrefs, type Place, type Prefs } from "./storage";

/** What a reader takes along to another device, or into a letter: a file of ours, and plain text. Pure. */

const APP = "kamiljan.com/ksiazki";
const VERSION = 1;
export const BOOK_KEYS: BookKey[] = ["short", "full"];
/** A file of ours has a few kilobytes; something larger is something else. */
export const MAX_FILE = 5_000_000;

export interface Backup {
  look: Prefs | null;
  books: Record<BookKey, { place: Place | null; notes: Note[] }>;
}

export const toFile = (data: Backup, now: Date): string =>
  JSON.stringify({ app: APP, version: VERSION, saved: now.toISOString(), ...data }, null, 1);

/** Null when the file is not ours; a broken entry in one of ours is left out. */
export function fromFile(raw: string): Backup | null {
  let v: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    v = parsed as Record<string, unknown>;
  } catch {
    return null;
  }
  if (v.app !== APP || typeof v.books !== "object" || v.books === null) return null;
  const books = v.books as Record<string, { place?: unknown; notes?: unknown } | undefined>;
  const one = (key: BookKey) => ({
    place: parsePlace(JSON.stringify(books[key]?.place ?? null)),
    notes: Array.isArray(books[key]?.notes)
      ? (books[key].notes as unknown[]).flatMap((n) => parseNote(n) ?? [])
      : [],
  });
  return {
    look: v.look ? parsePrefs(JSON.stringify(v.look)) : null,
    books: { short: one("short"), full: one("full") },
  };
}

const same = (a: Note, b: Note): boolean =>
  a.id === b.id ||
  (a.kind === b.kind &&
    a.chapter === b.chapter &&
    a.block === b.block &&
    (a.kind === "bookmark" ||
      (b.kind === "highlight" && a.quote === b.quote && a.start === b.start)));

/** Nothing is lost on either side: what the file has and the device has not is added. Of the same entry
 *  the device's stays, with the file's note when it has none. */
export function mergeNotes(here: Note[], file: Note[]): Note[] {
  const all = [...here];
  for (const n of file) {
    const i = all.findIndex((h) => same(h, n));
    if (i < 0) all.push(n);
    else {
      const mine = all[i];
      if (mine.kind === "highlight" && n.kind === "highlight" && !mine.note && n.note)
        all[i] = { ...mine, note: n.note };
    }
  }
  return all;
}

/** Of two places the one further in the book. */
export const furtherPlace = (here: Place | null, file: Place | null): Place | null =>
  !here || (file && file.share > here.share) ? file : here;

/** Everything as text to paste anywhere: chapter by chapter, the author's words in quotes. */
export function asText(
  title: string,
  notes: Note[],
  pages: Pick<PageInfo, "id">[],
  nameOf: (id: string) => string,
  words: { bookmark: string; note: string },
): string {
  const lines = [title];
  let chapter = "";
  for (const n of inOrder(
    notes,
    pages.map((p) => p.id),
  )) {
    if (n.chapter !== chapter) lines.push("", nameOf((chapter = n.chapter)));
    if (n.kind === "bookmark") lines.push(`- ${words.bookmark}: ${n.words}`);
    else {
      lines.push(`- “${n.quote.replace(/\s+/g, " ").trim()}”`);
      if (n.note) lines.push(`  ${words.note}: ${n.note}`);
    }
  }
  return `${lines.join("\n")}\n`;
}
