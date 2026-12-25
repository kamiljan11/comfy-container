import type { Book, Inline } from "../books/model.ts";

const FILE = /https:\/\/kamiljan\.com\/books\/Simplified-Practical-Spirituality(-Short)?\.pdf/g;

/** The imprint on the site: the lines every form of the book has (Book.imprint), the other edition as a
 *  page to read instead of a file, and what is true of the pictures. Not the author's words. */
export function editionLines(book: Book, sources: boolean): Inline[] {
  const own = book.imprint.map((line) =>
    line.replace(FILE, (_, short?: string) => `/ksiazki/${short ? "short" : "full"}`),
  );
  return [
    `*${book.title}*, ${book.edition}, by Kamil Jan.`,
    ...own,
    `Pictures by other people belong to their makers${
      sources ? "; where each one comes from stands above, under “Picture credits”" : ""
    }. The drawings that open the chapters were made for these books.`,
  ];
}
