import type { Book } from "../books/model";
import type { BookKey, Plates } from "./pages";

/** The whole books stay on the server; a visitor's browser gets one chapter at a time.
 *  The files are written by scripts/books/build-model.ts from the Book type, which JSON cannot carry. */
const FILES: Record<BookKey, () => Promise<unknown>> = {
  short: () => import("../../data/books/short.json").then((m) => m.default),
  full: () => import("../../data/books/full.json").then((m) => m.default),
};

export async function loadBook(key: BookKey): Promise<Book> {
  return (await FILES[key]()) as Book;
}

/** Drawings of the chapters: their descriptions and the words of the old picture slides. */
export async function loadPlates(): Promise<Plates> {
  const plates: unknown = (await import("../../data/books/plates.json")).default;
  return plates as Plates;
}
