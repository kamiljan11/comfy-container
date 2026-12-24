import type { Inline } from "../books/model";

/** Year and edition of the books on the site. A new edition is a change here, and in the imprint of the
 *  printed book (scripts/books/pdf/meta.mjs). */
export const EDITION_DATA = { name: "First book edition", month: "December 2026", year: 2026 };

/** The imprint of the site's version, in the language of the book. Only facts: no price, and no promise
 *  about what it will cost later. */
export function editionLines(book: { title: string; edition: string }, sources: boolean): Inline[] {
  const { name, month, year } = EDITION_DATA;
  return [
    `*${book.title}*, ${book.edition}, by Kamil Jan.`,
    `${name}, ${month}. The text first appeared online at MySpiritWay, the author’s earlier project.`,
    `© ${year} Kamil Jan. Free to read and to share. Pictures by other people belong to their makers${
      sources ? "; where each one comes from stands above, under “Picture credits”" : ""
    }.`,
    "The drawings that open the chapters were made for these books.",
    "Found a mistake, or have a question? Write to hello@kamiljan.com.",
  ];
}
