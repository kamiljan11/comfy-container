import { blockStrings, plainText } from "../books/model";
import { fold, type BookKey, type ReaderPage } from "./pages";

/** What a reader leaves in a book: bookmarks, and marked words with a note (ADR 0023). Kept on the device
 *  only. Every one of them knows the words of its paragraph beside its number, so it is found again in a
 *  new version of the text. Pure, except for the few lines at the end. */

export const COLOURS = ["gold", "teal", "rose"] as const;
export type Colour = (typeof COLOURS)[number];

/** A paragraph: its chapter, its 1-based place there and how it begins. */
export interface Anchor {
  chapter: string;
  block: number;
  words: string;
}

interface Kept extends Anchor {
  id: string;
  /** When it was made, ISO. */
  at: string;
}

export interface Bookmark extends Kept {
  kind: "bookmark";
}

export interface Highlight extends Kept {
  kind: "highlight";
  colour: Colour;
  /** The marked words exactly as they stand in the text of the chapter, and where they began. */
  quote: string;
  start: number;
  note?: string;
}

export type Note = Bookmark | Highlight;

const WORDS = 90;
export const MAX_NOTE = 600;
export const MAX_QUOTE = 2000;

/** The first words of a text, cut between two words. */
export function firstWords(text: string, max = WORDS): string {
  const s = text.replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  const cut = s.lastIndexOf(" ", max);
  return `${s.slice(0, cut > 0 ? cut : max)}…`;
}

/** The text of every paragraph of a chapter, in order. */
export const blockTexts = (page: Pick<ReaderPage, "blocks">): string[] =>
  page.blocks.map((b) =>
    blockStrings(b)
      .map((s) => plainText(s).trim())
      .join(" "),
  );

/** Letters and numbers only: a new comma or a curly quote does not make another paragraph. */
const plain = (s: string): string =>
  fold(s)
    .text.replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const wordsOf = (s: string): Set<string> =>
  new Set(
    plain(s)
      .split(" ")
      .filter((w) => w.length > 2),
  );

/** Share of the words of `a` that `b` has too. */
function likeness(a: Set<string>, b: Set<string>): number {
  if (a.size === 0) return 0;
  let both = 0;
  for (const w of a) if (b.has(w)) both++;
  return both / a.size;
}

/** The number of the paragraph an anchor means in the text of today: the same words where they stood, the
 *  same words elsewhere, the paragraph most like them, or, when all of it is new, the old number. */
export function findAgain(texts: string[], anchor: Pick<Anchor, "block" | "words">): number {
  const wanted = plain(anchor.words.replace(/…$/, ""));
  const all = texts.map(plain);
  const near = (hits: number[]) =>
    hits.sort((a, b) => Math.abs(a + 1 - anchor.block) - Math.abs(b + 1 - anchor.block))[0];
  if (wanted) {
    const same = near(all.flatMap((s, i) => (s.startsWith(wanted) ? [i] : [])));
    if (same !== undefined) return same + 1;
    const set = wordsOf(anchor.words);
    const scores = texts.map((s) => likeness(set, wordsOf(firstWords(s, WORDS * 1.5))));
    const best = Math.max(0, ...scores);
    if (best >= 0.5) return near(scores.flatMap((s, i) => (s === best ? [i] : []))) + 1;
  }
  return Math.min(Math.max(1, anchor.block), Math.max(1, texts.length));
}

/** Where the marked words stand in the text of the chapter now; the nearest place to the old one. */
export function findQuote(text: string, note: Pick<Highlight, "quote" | "start">): number {
  let best = -1;
  for (let i = text.indexOf(note.quote); i >= 0; i = text.indexOf(note.quote, i + 1))
    if (best < 0 || Math.abs(i - note.start) < Math.abs(best - note.start)) best = i;
  return best;
}

export const bookmarkAt = (notes: Note[], chapter: string, block: number): Bookmark | undefined =>
  notes.find(
    (n): n is Bookmark => n.kind === "bookmark" && n.chapter === chapter && n.block === block,
  );

/** In the order of the book. `chapters` are the ids of its pages; what is in none of them comes last. */
export function inOrder(notes: Note[], chapters: string[]): Note[] {
  const at = (n: Note) => {
    const i = chapters.indexOf(n.chapter);
    return i < 0 ? chapters.length : i;
  };
  const start = (n: Note) => (n.kind === "highlight" ? n.start : -1);
  return [...notes].sort((a, b) => at(a) - at(b) || a.block - b.block || start(a) - start(b));
}

const isText = (v: unknown, max: number): v is string => typeof v === "string" && v.length <= max;

/** One entry from the device or from a file; null for anything we did not write. */
export function parseNote(raw: unknown): Note | null {
  if (typeof raw !== "object" || raw === null) return null;
  const v = raw as Record<string, unknown>;
  if (!isText(v.id, 60) || !v.id || !isText(v.chapter, 120) || !/^[a-z0-9-]+$/.test(v.chapter))
    return null;
  if (!Number.isInteger(v.block) || (v.block as number) < 1 || !isText(v.words, 400)) return null;
  if (!isText(v.at, 40) || Number.isNaN(Date.parse(v.at))) return null;
  const kept = {
    id: v.id,
    chapter: v.chapter,
    block: v.block as number,
    words: v.words,
    at: v.at,
  };
  if (v.kind === "bookmark") return { ...kept, kind: "bookmark" };
  if (v.kind !== "highlight" || !isText(v.quote, MAX_QUOTE) || !v.quote) return null;
  const note = isText(v.note, MAX_NOTE) && v.note.trim() ? v.note : undefined;
  return {
    ...kept,
    kind: "highlight",
    colour: COLOURS.includes(v.colour as Colour) ? (v.colour as Colour) : COLOURS[0],
    quote: v.quote,
    start: Number.isInteger(v.start) && (v.start as number) >= 0 ? (v.start as number) : 0,
    ...(note ? { note } : {}),
  };
}

/** The entries as they lie on the device, also those this version does not know; null for a damaged value. */
function rowsOf(raw: string | null): unknown[] | null {
  if (!raw) return [];
  try {
    const all: unknown = JSON.parse(raw);
    return Array.isArray(all) ? all : null;
  } catch {
    return null;
  }
}
const known = (rows: unknown[]): Note[] => rows.flatMap((v) => parseNote(v) ?? []);

/** What can be read of it; a damaged value reads as "nothing kept". */
export const parseNotes = (raw: string | null): Note[] => known(rowsOf(raw) ?? []);

/** What one tap changes: entries set by their id, and ids taken away. Never "the whole list": another tab
 *  may have changed it a moment ago. */
export interface Edit {
  put?: Note[];
  drop?: string[];
}

const idOf = (row: unknown): unknown =>
  typeof row === "object" && row !== null ? (row as { id?: unknown }).id : undefined;

/** The list after an edit. Every other entry stays as it is, also one written by a newer version. */
export function applyEdit(rows: unknown[], { put = [], drop = [] }: Edit): unknown[] {
  const gone = new Set<unknown>(drop);
  const next = new Map(put.map((n) => [n.id as unknown, n]));
  const out = rows.flatMap((row) => {
    const id = idOf(row);
    if (gone.has(id)) return [];
    const mine = next.get(id);
    if (!mine) return [row];
    next.delete(id);
    return [{ ...(row as object), ...mine }];
  });
  return [...out, ...next.values()];
}

/* ── on the device ── */

export const notesKey = (book: BookKey) => `kj-reader-notes-${book}`;

const NONE: Note[] = [];
/** The last answer for a book: the same list as long as the device holds the same. */
const last = new Map<BookKey, { raw: string | null; held: Edit[]; notes: Note[] }>();
/** Edits the device did not take. They hold for this visit and go along with the next write. */
const unsaved = new Map<BookKey, Edit[]>();
const NO_EDITS: Edit[] = [];
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((fn) => fn());

function stored(book: BookKey): string | null {
  try {
    return localStorage.getItem(notesKey(book));
  } catch {
    return null; // blocked storage: what is marked holds for this visit
  }
}

/** Always what is on the device now, whoever wrote it. */
export function readNotes(book: BookKey): Note[] {
  const raw = stored(book);
  const held = unsaved.get(book) ?? NO_EDITS;
  const was = last.get(book);
  if (was && was.raw === raw && was.held === held) return was.notes;
  const notes = known(held.reduce(applyEdit, rowsOf(raw) ?? []));
  last.set(book, { raw, held, notes });
  return notes;
}

/** Reads the device anew and changes only what the edit names, so two tabs never undo each other. False
 *  when the device did not take it: it is there for this visit only, and the reader is told. */
export function editNotes(book: BookKey, edit: Edit): boolean {
  const held = [...(unsaved.get(book) ?? NO_EDITS), edit];
  const raw = stored(book);
  const rows = rowsOf(raw);
  let saved = true;
  try {
    // a value nobody can read is put aside before a new one takes its place
    if (rows === null && raw !== null) localStorage.setItem(`${notesKey(book)}-damaged`, raw);
    localStorage.setItem(notesKey(book), JSON.stringify(held.reduce(applyEdit, rows ?? [])));
    unsaved.delete(book);
  } catch (err) {
    console.warn("[reader] could not save on this device", err);
    unsaved.set(book, held);
    saved = false;
  }
  tell();
  return saved;
}

/** Another tab with the same book writes into the same place. */
function onStorage(e: StorageEvent) {
  if (e.key === null || e.key.startsWith("kj-reader-notes-")) tell();
}

export const notesStore = {
  subscribe(fn: () => void): () => void {
    if (listeners.size === 0) window.addEventListener("storage", onStorage);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
      if (listeners.size === 0) window.removeEventListener("storage", onStorage);
    };
  },
  none: () => NONE,
};

export const newId = (): string =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
