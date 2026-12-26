import { createFileRoute, notFound } from "@tanstack/react-router";
import readerCss from "../components/books/reader.css?url";
import { BookPage } from "../components/books/BookPage";
import { Trouble } from "../components/books/Trouble";
import { bookAppHead } from "../lib/reader/app";
import { readerFonts } from "../lib/reader/copy";
import { openBook } from "../lib/reader/held";
import { pageMeta } from "../lib/seo";

/** /ksiazki/short and /ksiazki/full: title page and contents of a book. */
export const Route = createFileRoute("/ksiazki_/$book/")({
  loader: async ({ params }) => {
    const book = await openBook(params.book);
    if (!book) throw notFound();
    return book;
  },
  staleTime: Infinity,
  preloadStaleTime: Infinity,
  preloadGcTime: Infinity,
  head: ({ params, loaderData: book }) => {
    const url = `https://kamiljan.com/ksiazki/${params.book}`;
    return {
      meta: book
        ? [
            ...bookAppHead.meta,
            ...pageMeta({
              title: `${book.title}: ${book.edition} | Kamil Jan`,
              description: `Read “${book.title}” (${book.edition}) by Kamil Jan online, free, chapter by chapter, also on a phone.`,
              url,
              locale: "en_US",
            }),
          ]
        : [],
      links: [
        ...bookAppHead.links,
        ...readerFonts,
        { rel: "stylesheet", href: readerCss },
        { rel: "canonical", href: url },
      ],
    };
  },
  errorComponent: Trouble,
  component: function BookRoute() {
    return <BookPage book={Route.useLoaderData()} />;
  },
});
