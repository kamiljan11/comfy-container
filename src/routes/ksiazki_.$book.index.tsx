import { createFileRoute, notFound } from "@tanstack/react-router";
import readerCss from "../components/books/reader.css?url";
import { BookPage } from "../components/books/BookPage";
import { readerFonts } from "../lib/reader/copy";
import { getBook } from "../lib/reader/reader.functions";
import { pageMeta } from "../lib/seo";

/** /ksiazki/short and /ksiazki/full: title page and contents of a book. */
export const Route = createFileRoute("/ksiazki_/$book/")({
  loader: async ({ params }) => {
    const book = await getBook({ data: { book: params.book } });
    if (!book) throw notFound();
    return book;
  },
  staleTime: Infinity,
  head: ({ params, loaderData: book }) => {
    const url = `https://kamiljan.com/ksiazki/${params.book}`;
    return {
      meta: book
        ? pageMeta({
            title: `${book.title}: ${book.edition} | Kamil Jan`,
            description: `Read „${book.title}” (${book.edition}) by Kamil Jan online, free, chapter by chapter, also on a phone.`,
            url,
            locale: "en_US",
          })
        : [],
      links: [
        ...readerFonts,
        { rel: "stylesheet", href: readerCss },
        { rel: "canonical", href: url },
      ],
    };
  },
  component: function BookRoute() {
    return <BookPage book={Route.useLoaderData()} />;
  },
});
