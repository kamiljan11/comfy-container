import { createFileRoute, notFound, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import readerCss from "../components/books/reader.css?url";
import { Reader } from "../components/books/Reader";
import { Trouble } from "../components/books/Trouble";
import { isStep } from "../components/books/step";
import { bookAppHead } from "../lib/reader/app";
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
        ? [
            ...bookAppHead.meta,
            ...pageMeta({
              title: `${pageName(loaderData.page, READER_COPY.en)} | ${loaderData.book.title} | Kamil Jan`,
              description: pageSummary(loaderData.page) || loaderData.book.title,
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
  component: ChapterRoute,
  errorComponent: Trouble,
});

function ChapterRoute() {
  const { book, page } = Route.useLoaderData();
  const state = useRouterState({ select: (s) => s.location.state });
  const [visit, setVisit] = useState({ chapter: page.id, book: book.key, n: 0 });
  if (visit.chapter !== page.id || visit.book !== book.key) {
    // read on into the next chapter: the page stays as it is, only its address is new
    const n = isStep(state) ? visit.n : visit.n + 1;
    setVisit({ chapter: page.id, book: book.key, n });
  }
  // a chapter opened by a link starts with its own progress, bars and closed panels
  return <Reader key={visit.n} book={book} page={page} />;
}
