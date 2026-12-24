import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { BookErrorBoundary } from "../components/BookErrorBoundary";
import { CoverImage } from "../components/books/CoverImage";
import shelfCss from "../components/books/shelf.css?url";
import { FlowWaves } from "../components/FlowWaves";
import { usePageLang } from "../hooks/usePageLang";
import { ssrLangFor } from "../hooks/useLang";
import { T, type Lang } from "../i18n";
import { FILES, READER_COPY } from "../lib/reader/copy";
import { minutes, type BookKey } from "../lib/reader/pages";
import { getShelf } from "../lib/reader/reader.functions";
import { loadPlace, placeHash, type Place } from "../lib/reader/storage";
import { pageMeta } from "../lib/seo";

/**
 * /ksiazki: the two free books (ADR 0019). "Read" opens the text reader, on a phone and on a computer;
 * the files are named by what they are for. The page-turning pictures of the printed pages (ADR 0005)
 * stay for wide screens and load only when somebody asks for them.
 */

const BookFlip = lazy(() =>
  import("../components/BookFlip")
    .then((m) => ({ default: m.BookFlip }))
    .catch((err: unknown) => {
      console.error("[books] flipbook failed to load", err);
      return { default: BookFlipUnavailable };
    }),
);

function BookFlipUnavailable({ lang }: { lang: Lang }) {
  return (
    <p className="books-reader-error" role="status">
      {COPY[lang].failed}
    </p>
  );
}

const BOOKS: { key: BookKey; title: string }[] = [
  { key: "short", title: "Simplified Practical Spirituality²" },
  { key: "full", title: "Simplified Practical Spirituality" },
];

type Copy = {
  eyebrow: string;
  editions: Record<BookKey, string>;
  chapters: (n: number) => string;
  startHere: string;
  english: string;
  read: string;
  goOn: string;
  contents: string;
  take: string;
  flip: string;
  flipLead: string;
  flipHint: string;
  flipOpen: Record<BookKey, string>;
  loading: string;
  failed: string;
};

const COPY: Record<Lang, Copy> = {
  pl: {
    eyebrow: "KSIĄŻKI",
    editions: { short: "Wersja skrócona", full: "Pełny przewodnik" },
    chapters: (n) => `${n} rozdziałów`,
    startHere: "Zacznij od tej",
    english: "Książki są po angielsku.",
    read: "Czytaj",
    goOn: "Czytaj dalej",
    contents: "Spis treści",
    take: "Do pobrania",
    flip: "Przejrzyj strony wydania drukowanego",
    flipLead:
      "Tak wygląda książka w pliku PDF, strona po stronie. To są obrazy; ten sam tekst do czytania i słuchania otwiera „Czytaj” powyżej.",
    flipHint: "Przewracaj strony kliknięciem albo strzałkami na klawiaturze.",
    flipOpen: { short: "Pokaż wersję skróconą", full: "Pokaż pełny przewodnik" },
    loading: "Wczytuję książkę…",
    failed: "Podgląd stron nie wczytał się. Obie książki są do czytania i pobrania powyżej.",
  },
  en: {
    eyebrow: "BOOKS",
    editions: { short: "Short version", full: "Complete guidebook" },
    chapters: (n) => `${n} chapters`,
    startHere: "Start with this one",
    english: "The books are in English.",
    read: "Read",
    goOn: "Continue reading",
    contents: "Contents",
    take: "Download",
    flip: "Leaf through the printed edition",
    flipLead:
      "This is how the book looks in the PDF, page by page. These are pictures; “Read” above opens the same text to read or to hear.",
    flipHint: "Turn pages with a click or the arrow keys.",
    flipOpen: { short: "Show the short version", full: "Show the complete guidebook" },
    loading: "Loading the book…",
    failed: "The page preview did not load. Both books can be read and downloaded above.",
  },
};

/** Title and description follow the language in the address; without one they are Polish, like the page. */
const META: Record<Lang, { title: string; description: string; locale: "pl_PL" | "en_US" }> = {
  pl: {
    title: "Książki | Simplified Practical Spirituality | Kamil Jan",
    description:
      "Dwie darmowe książki Kamila Jana: praktyczny przewodnik ponad tradycjami, w wersji skróconej i pełnej. Po angielsku, do czytania na telefonie albo do pobrania jako PDF i EPUB, bez zapisu na listę.",
    locale: "pl_PL",
  },
  en: {
    title: "Books | Simplified Practical Spirituality | Kamil Jan",
    description:
      "Two free books by Kamil Jan: a practical guidebook beyond traditions, short and complete. Read them on a phone or download the PDF and EPUB, without signing up.",
    locale: "en_US",
  },
};

export const Route = createFileRoute("/ksiazki")({
  loader: () => getShelf(),
  staleTime: Infinity,
  head: ({ match }) => ({
    meta: pageMeta({
      ...META[ssrLangFor("/ksiazki", match.search)],
      url: "https://kamiljan.com/ksiazki",
    }),
    links: [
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
        </header>
        <div className="shelf">
          {BOOKS.map(({ key, title }) => (
            <BookCard key={key} book={key} title={title} size={shelf[key]} lang={lang} />
          ))}
        </div>
        <p className="svc-lead shelf-lead">{b.body}</p>
        <p className="shelf-note">{c.english}</p>
        <Flip lang={lang} />
      </main>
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
  size: { chapters: number; words: number; ids: string[] };
  lang: Lang;
}) {
  const c = COPY[lang];
  const t = READER_COPY[lang];
  const [place, setPlace] = useState<Place | null>(null);
  useEffect(() => {
    const saved = loadPlace(book);
    // a chapter renamed since then is no place to go back to
    setPlace(saved && size.ids.includes(saved.id) ? saved : null);
  }, [book, size]);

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
        <p className="shelf-size">
          {c.editions[book]}, {c.chapters(size.chapters)}, {t.about(minutes(size.words))}
        </p>
      </div>
      <div className="shelf-actions">
        <Link
          className={book === "short" ? "btn-primary" : "btn-ghost"}
          to="/ksiazki/$book/$chapter"
          params={{ book, chapter: place?.id ?? size.ids[0] }}
          hash={placeHash(place)}
        >
          {place ? `${c.goOn} · ${Math.round(place.share * 100)}%` : c.read}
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

/** Pictures of the printed pages. Hidden on narrow screens (shelf.css), where they were too small to
 *  read; nothing of it is fetched before a click. */
function Flip({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const [book, setBook] = useState<BookKey | null>(null);
  return (
    <section className="shelf-flip" aria-labelledby="shelf-flip-h">
      <h2 className="books-reader-h" id="shelf-flip-h">
        {c.flip}
      </h2>
      <p className="books-reader-hint" id="shelf-flip-hint">
        {book ? c.flipHint : c.flipLead}
      </p>
      <div className="books-tabs" role="group" aria-labelledby="shelf-flip-h">
        {BOOKS.map(({ key }) => (
          <button
            key={key}
            type="button"
            aria-pressed={book === key}
            className="books-tab"
            onClick={() => setBook(key)}
          >
            {c.flipOpen[key]}
          </button>
        ))}
      </div>
      {book && (
        <BookErrorBoundary key={book} book={book} fallback={<BookFlipUnavailable lang={lang} />}>
          <Suspense
            fallback={
              <div className="books-reader-wait" role="status">
                {c.loading}
              </div>
            }
          >
            <BookFlip book={book} title={c.editions[book]} lang={lang} hintId="shelf-flip-hint" />
          </Suspense>
        </BookErrorBoundary>
      )}
    </section>
  );
}
