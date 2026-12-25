import type { Book } from "../books/model.ts";
import { readerPages } from "./pages.ts";

const SITE = "https://kamiljan.com/ksiazki";

/** Title page and chapters of the books for search engines; opening pages and disclaimer are left out. */
export function bookSitemap(books: Book[]): string {
  const urls = books.flatMap((book) => [
    `${SITE}/${book.key}`,
    ...readerPages(book)
      .filter((page) => page.kind === "chapter")
      .map((page) => `${SITE}/${book.key}/${page.id}`),
  ]);
  const entries = urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}
