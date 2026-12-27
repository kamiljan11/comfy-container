/** Put in by the build (scripts/books/offline-list.ts): one mark for the text of both books. It stands in every page and
 *  in the text as data, because a release that corrects only the text keeps the names of all its files. */
declare const __BOOKS_TEXT__: string | undefined;
export const TEXT_ID = typeof __BOOKS_TEXT__ === "undefined" ? "none" : __BOOKS_TEXT__;
/** How the mark stands in a page. */
export const textMark = (id: string) => `content="books-text ${id}"`;
