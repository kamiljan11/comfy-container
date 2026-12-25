import { createFileRoute, notFound } from "@tanstack/react-router";
import readerCss from "../components/books/reader.css?url";
import { Reader } from "../components/books/Reader";
import { Trouble } from "../components/books/Trouble";
import { pageName, READER_COPY, readerFonts } from "../lib/reader/copy";
import { pageSummary } from "../lib/reader/pages";
import { openPage } from "../lib/reader/held";
import { pageMeta } from "../lib/seo";

/** /ksiazki/short/what-is-spirituality: one chapter as real text. */
export const Route = createFileRoute("/ksiazki_/$book/$chapter")({
  loader: async ({ params }) => {
    const found = await openPage(params.book, params.chapter);
    if (!found) throw notFound();
    return found;
  },
  // a book does not change while somebody reads it: a chapter fetched ahead is used as it is
  staleTime: Infinity,
  preloadStaleTime: Infinity,
  preloadGcTime: Infinity,
  head: ({ params, loaderData }) => {
    const url = `https://kamiljan.com/ksiazki/${params.book}/${params.chapter}`;
    return {
      meta: loaderData
        ? pageMeta({
            title: `${pageName(loaderData.page, READER_COPY.en)} | ${loaderData.book.title} | Kamil Jan`,
            description: pageSummary(loaderData.page) || loaderData.book.title,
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
  component: ChapterRoute,
  errorComponent: Trouble,
});

function ChapterRoute() {
  const { book, page } = Route.useLoaderData();
  // a new chapter starts with its own progress, bars and closed panels
  return <Reader key={page.id} book={book} page={page} />;
}
