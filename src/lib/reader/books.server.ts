import type { Book } from "../books/model";
import type { BookKey, Plates } from "./pages";
import { curlBook } from "./quotes";

/** The whole books stay on the server; a visitor's browser gets one chapter at a time.
 *  The files are written by scripts/books/build-model.ts from the Book type, which JSON cannot carry. */
const FILES: Record<BookKey, () => Promise<unknown>> = {
  short: () => import("../../data/books/short.json").then((m) => m.default),
  full: () => import("../../data/books/full.json").then((m) => m.default),
};

/** The files hold straight quotes, a page shows typographic ones; done once, not for every visitor. */
const ready = new Map<BookKey, Promise<Book>>();

export function loadBook(key: BookKey): Promise<Book> {
  let book = ready.get(key);
  if (!book) {
    book = FILES[key]().then((data) => curlBook(data as Book));
    ready.set(key, book);
  }
  return book;
}

/** Drawings of the chapters: their descriptions and the words of the old picture slides. */
export async function loadPlates(): Promise<Plates> {
  const plates: unknown = (await import("../../data/books/plates.json")).default;
  return curlBook(plates as Plates);
}
