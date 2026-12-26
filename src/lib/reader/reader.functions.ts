import type { BookKey } from "./pages";
import { createServerFn } from "@tanstack/react-start";
import { loadBook, loadPlates } from "./books.server";
import {
  findInPages,
  pageInfo,
  readerPages,
  type Hit,
  type PageInfo,
  type ReaderPage,
} from "./pages";
import { forScreen } from "./screen";
import { TEXT_ID } from "./textId";

export interface BookInfo {
  key: BookKey;
  title: string;
  edition: string;
  parts: { title: string }[];
  pages: PageInfo[];
}

/** A whole book for a device that may lose the net (held.ts). */
export interface WholeBook {
  book: BookInfo;
  pages: ReaderPage[];
  /** Which text this is (textId.ts). */
  text?: string;
}

export const isBookKey = (v: unknown): v is BookKey => v === "short" || v === "full";

export function toBookInput(raw: unknown): { book: BookKey } | null {
  const book = (raw as { book?: unknown } | null)?.book;
  return isBookKey(book) ? { book } : null;
}

export function toPageInput(raw: unknown): { book: BookKey; id: string } | null {
  const base = toBookInput(raw);
  const id = (raw as { id?: unknown } | null)?.id;
  return base && typeof id === "string" && /^[a-z0-9-]{1,120}$/.test(id) ? { ...base, id } : null;
}

async function info(key: BookKey): Promise<{ info: BookInfo; pages: ReaderPage[] }> {
  const book = await loadBook(key);
  const pages = readerPages(book, await loadPlates()).map(forScreen);
  return {
    info: {
      key,
      title: book.title,
      edition: book.edition,
      parts: book.parts.map((p) => ({ title: p.title })),
      pages: pages.map(pageInfo),
    },
    pages,
  };
}

/** Title and contents of a book; null when there is no such book. */
export const getBook = createServerFn({ method: "GET" })
  .inputValidator(toBookInput)
  .handler(async ({ data }): Promise<BookInfo | null> =>
    data ? (await info(data.book)).info : null,
  );

/** One chapter with the contents around it; null when the address names nothing. */
export const getPage = createServerFn({ method: "GET" })
  .inputValidator(toPageInput)
  .handler(async ({ data }): Promise<{ book: BookInfo; page: ReaderPage } | null> => {
    if (!data) return null;
    const { info: book, pages } = await info(data.book);
    const page = pages.find((p) => p.id === data.id);
    return page ? { book, page } : null;
  });

/** Every chapter at once: the page asks for it when it has nothing else to do. */
export const getWhole = createServerFn({ method: "GET" })
  .inputValidator(toBookInput)
  .handler(async ({ data }): Promise<WholeBook | null> => {
    if (!data) return null;
    const { info: book, pages } = await info(data.book);
    return { book, pages, text: TEXT_ID };
  });

export function toSearchInput(raw: unknown): { book: BookKey; q: string } | null {
  const base = toBookInput(raw);
  const q = (raw as { q?: unknown } | null)?.q;
  return base && typeof q === "string" ? { ...base, q: q.slice(0, 80) } : null;
}

/** Places in the book where a word stands. */
export const searchBook = createServerFn({ method: "GET" })
  .inputValidator(toSearchInput)
  .handler(async ({ data }): Promise<Hit[]> =>
    data ? findInPages((await info(data.book)).pages, data.q) : [],
  );

/** What the card of a book says; `pages` is what "continue" needs to name the next chapter. */
export const shelfSize = (pages: ReaderPage[]) => ({
  words: pages.reduce((sum, p) => sum + p.words, 0),
  // the headings inside stay out
  pages: pages.map((p) => ({ ...pageInfo(p), sections: undefined })),
});

/** Size of both books, for the cards on /ksiazki. */
export const getShelf = createServerFn({ method: "GET" }).handler(async () => {
  const one = async (key: BookKey) => shelfSize((await info(key)).pages);
  return { short: await one("short"), full: await one("full") };
});
