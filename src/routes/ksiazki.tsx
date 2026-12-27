import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CoverImage } from "../components/books/CoverImage";
import shelfCss from "../components/books/shelf.css?url";
import { BookApp } from "../components/books/app/BookApp";
import { GuruCorner } from "../components/books/guru/GuruCorner";
import { FlowWaves } from "../components/FlowWaves";
import { usePageLang } from "../hooks/usePageLang";
import { ssrLangFor } from "../hooks/useLang";
import { T, type Lang } from "../i18n";
import { bookAppHead } from "../lib/reader/app";
import { FILES, READER_COPY } from "../lib/reader/copy";
import { chapterCount, resumeAt, resumeLabel } from "../lib/reader/flow";
import { minutes, type BookKey, type PageInfo } from "../lib/reader/pages";
import { openShelf } from "../lib/reader/held";
import { loadPlace, type Place } from "../lib/reader/storage";
import { pageMeta } from "../lib/seo";

/**
 * /ksiazki: the two books (ADR 0019). "Read" opens the text reader, on a phone and on a computer;
 * the files are named by what they are for.
 */

const BOOKS: { key: BookKey; title: string }[] = [
  { key: "short", title: "Simplified Practical Spirituality²" },
  { key: "full", title: "Simplified Practical Spirituality" },
];

type Copy = {
  eyebrow: string;
  editions: Record<BookKey, string>;
  /** Which of the two is for whom. */
  forWhom: Record<BookKey, string>;
  startHere: string;
  /** The edition and the language of the book. */
  size: (edition: string) => string;
  read: string;
  contents: string;
  take: string;
  /** Which file is for which device. */
  devices: string;
};

const COPY: Record<Lang, Copy> = {
  pl: {
    eyebrow: "KSIĄŻKI",
    editions: { short: "Wersja skrócona", full: "Pełny przewodnik" },
    forWhom: {
      short: "Na początek: najważniejsze myśli, praktyki i\u00a0pytania do przemyślenia.",
      full: "Do powolnej pracy: te same tematy szerzej, z większą liczbą ćwiczeń i\u00a0przykładów.",
    },
    size: (edition) => `${edition}, po angielsku`,
    startHere: "Zacznij od tej",
    read: "Czytaj",
    contents: "Spis treści",
    take: "Do pobrania",
    devices:
      "EPUB otworzysz w telefonie i na czytnikach PocketBook i Kobo, a\u00a0na\u00a0Kindle wyślesz go przez Send to Kindle. PDF jest na komputer i do druku.",
  },
  en: {
    eyebrow: "BOOKS",
    editions: { short: "Short version", full: "Complete guidebook" },
    forWhom: {
      short: "For a first meeting: the main ideas, the practices and questions to think over.",
      full: "For working through slowly: the same subjects in depth, with more exercises and examples.",
    },
    size: (edition) => `${edition}, in English`,
    startHere: "Start with this one",
    read: "Read",
    contents: "Contents",
    take: "Download",
    devices:
      "The EPUB opens on phones and on PocketBook and Kobo readers; for a Kindle, use Amazon’s Send to Kindle. The PDF is for a computer and for print.",
  },
};

/** Title and description follow the language in the address; without one they are Polish, like the page. */
const META: Record<Lang, { title: string; description: string; locale: "pl_PL" | "en_US" }> = {
  pl: {
    title: "Simplified Practical Spirituality: duchowość na co dzień | Kamil Jan",
    description:
      "Przewodnik Kamila Jana po duchowości na co dzień, w wersji krótkiej i pełnej, po angielsku. Do czytania od razu, także na telefonie, albo do pobrania jako EPUB i PDF, bezpłatnie i bez zapisu na listę.",
    locale: "pl_PL",
  },
  en: {
    title: "Simplified Practical Spirituality: books for everyday life | Kamil Jan",
    description:
      "A guide by Kamil Jan to spirituality in everyday life, in a short and a full version. Read it right away, also on a phone, or download the EPUB and PDF, free and without signing up.",
    locale: "en_US",
  },
};

export const Route = createFileRoute("/ksiazki")({
  loader: () => openShelf(),
  staleTime: Infinity,
  head: ({ match }) => ({
    meta: [
      ...pageMeta({
        ...META[ssrLangFor("/ksiazki", match.search)],
        url: "https://kamiljan.com/ksiazki",
      }),
      ...bookAppHead.meta,
    ],
    links: [
      ...bookAppHead.links,
      { rel: "stylesheet", href: shelfCss },
      { rel: "canonical", href: "https://kamiljan.com/ksiazki" },
    ],
  }),
  component: BooksPage,
});

function BooksPage() {
  const shelf = Route.useLoaderData();
  const [lang] = usePageLang();
  const b = T[lang].beyond;
  const c = COPY[lang];

  return (
    <div className="svc-page books-page">
      <FlowWaves />
      <main className="container">
        <header className="svc-head shelf-head">
          <span className="svc-eyebrow">{c.eyebrow}</span>
          <h1 className="svc-h1">{b.title}</h1>
          <p className="svc-lead shelf-lead">{b.lead}</p>
          <p className="shelf-facts">{b.facts}</p>
        </header>
        <div className="shelf">
          {BOOKS.map(({ key, title }) => (
            <BookCard key={key} book={key} title={title} size={shelf[key]} lang={lang} />
          ))}
          <p className="shelf-size shelf-devices">{c.devices}</p>
        </div>
        <BookApp lang={lang} look="shelf" />
        <section className="shelf-author" aria-labelledby="shelf-author-h">
          <h2 className="books-reader-h" id="shelf-author-h">
            {b.author}
          </h2>
          <p className="svc-lead shelf-lead">{b.body}</p>
        </section>
      </main>
      <GuruCorner lang={lang} />
    </div>
  );
}

function BookCard({
  book,
  title,
  size,
  lang,
}: {
  book: BookKey;
  title: string;
  size: { words: number; pages: PageInfo[] };
  lang: Lang;
}) {
  const c = COPY[lang];
  const t = READER_COPY[lang];
  const [place, setPlace] = useState<Place | null>(null);
  useEffect(() => {
    setPlace(loadPlace(book));
  }, [book]);
  const count = chapterCount(size.pages);
  const to = resumeAt(size.pages, place);

  return (
    <article className="shelf-book">
      <Link className="shelf-cover" to="/ksiazki/$book" params={{ book }} tabIndex={-1} aria-hidden>
        <CoverImage book={book} className="shelf-cover-img" eager={book === "short"} />
      </Link>
      <div className="shelf-text">
        {book === "short" && <p className="shelf-start">{c.startHere}</p>}
        <h2 className="shelf-title">
          <span lang="en">{title}</span>
        </h2>
        <p className="shelf-for">{c.forWhom[book]}</p>
        <p className="shelf-size">{c.size(c.editions[book])}</p>
      </div>
      <div className="shelf-actions">
        <p className="shelf-whole">{t.whole(count, t.about(minutes(size.words)))}</p>
        <Link
          className={book === "short" ? "btn-primary" : "btn-ghost"}
          to="/ksiazki/$book/$chapter"
          params={{ book, chapter: (to?.page ?? size.pages[0]).id }}
          hash={to?.hash}
        >
          {to ? resumeLabel(to, count, t) : c.read}
          <span className="shelf-hidden" lang="en">
            : {title}
          </span>
        </Link>
        <Link className="shelf-link" to="/ksiazki/$book" params={{ book }}>
          {c.contents}
          <span className="shelf-hidden" lang="en">
            : {title}
          </span>
        </Link>
      </div>
      <ul className="shelf-files" role="list" aria-label={`${c.take}: ${title}`}>
        <li>
          <a href={FILES[book].epub} download>
            <b>{t.epub}</b> {t.epubFor}
          </a>
        </li>
        <li>
          <a href={FILES[book].pdf} download>
            <b>{t.pdf}</b> {t.pdfFor}
          </a>
        </li>
      </ul>
    </article>
  );
}
