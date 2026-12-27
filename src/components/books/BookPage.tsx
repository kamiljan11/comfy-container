import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { FILES, READER_COPY } from "../../lib/reader/copy";
import { chapterCount, resumeAt, resumeLabel } from "../../lib/reader/flow";
import { BACK_ID, DISCLAIMER, minutes } from "../../lib/reader/pages";
import type { BookInfo } from "../../lib/reader/reader.functions";
import { FIRST_LOOK, loadPlace, LOOK_SCRIPT, type Place } from "../../lib/reader/storage";
import { Contents } from "./Contents";
import { CoverImage } from "./CoverImage";
import { BookApp } from "./app/BookApp";
import { GuruCorner } from "./guru/GuruCorner";
import { usePageLang } from "../../hooks/usePageLang";
import { useBrowserColour } from "./useBrowserColour";
import { useLook } from "./useReading";
import { useReadPages } from "./tools/useReadPages";

/** Title page of one book: start or continue, the contents, the files to take away. */
export function BookPage({ book }: { book: BookInfo }) {
  const [lang] = usePageLang();
  const t = READER_COPY[lang];
  const root = useRef<HTMLDivElement>(null);
  const [prefs] = useLook(root);
  const [place, setPlace] = useState<Place | null>(null);
  useEffect(() => {
    const saved = loadPlace(book.key);
    // a chapter renamed since then is no place to go back to
    setPlace(saved && book.pages.some((p) => p.id === saved.id) ? saved : null);
  }, [book]);
  useBrowserColour(prefs.theme);
  const first = book.pages[0];
  const read = useReadPages(book.key);
  const words = book.pages.reduce((sum, p) => sum + p.words, 0);

  return (
    <div className={`rd rd-front ${FIRST_LOOK}`} ref={root} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: LOOK_SCRIPT }} />
      <main>
        <header className="rd-open rd-cover">
          <Link className="rd-shelf" to="/ksiazki" activeOptions={{ exact: true }}>
            <span aria-hidden="true">←</span> {t.shelf}
          </Link>
          <CoverImage book={book.key} className="rd-cover-img" eager />
          <p className="rd-num" lang="en">
            {book.edition}
          </p>
          <h1 className="rd-title" lang="en">
            {book.title}
          </h1>
          <p className="rd-by">Kamil Jan</p>
          <p className="rd-time">{t.whole(chapterCount(book.pages), t.about(minutes(words)))}</p>
          <GoOn book={book} place={place} first={first.id} />
          <p className="rd-advice">
            {t.noAdvice}{" "}
            <Link
              to="/ksiazki/$book/$chapter"
              params={{ book: book.key, chapter: BACK_ID }}
              hash={DISCLAIMER.hash}
            >
              {t.disclaimer}
            </Link>
          </p>
        </header>
        <section className="rd-contents" aria-labelledby="rd-contents-h">
          <h2 id="rd-contents-h">{t.contents}</h2>
          <Contents
            book={book}
            t={t}
            deep
            read={read}
            mark={place ? { id: place.id, label: t.stopped } : undefined}
          />
          <h2 id="files">{t.files}</h2>
          <Files book={book.key} />
          <p className="rd-devices">{t.devices}</p>
          <BookApp lang={lang} look="front" />
        </section>
      </main>
      <GuruCorner lang={lang} />
    </div>
  );
}

/** "Continue" at the paragraph where the reader stopped or, after a finished page, at the next one, or "Start" on the first visit. */
function GoOn({ book, place, first }: { book: BookInfo; place: Place | null; first: string }) {
  const [lang] = usePageLang();
  const t = READER_COPY[lang];
  const to = resumeAt(book.pages, place);
  if (!place || !to) {
    return (
      <Link
        className="rd-go"
        to="/ksiazki/$book/$chapter"
        params={{ book: book.key, chapter: first }}
      >
        {t.start}
      </Link>
    );
  }
  return (
    <Link
      className="rd-go"
      to="/ksiazki/$book/$chapter"
      params={{ book: book.key, chapter: to.page.id }}
      hash={to.hash}
    >
      {resumeLabel(to, chapterCount(book.pages), t)}
      <small>{t.ofBook(Math.round(place.share * 100))}</small>
    </Link>
  );
}

export function Files({ book }: { book: BookInfo["key"] }) {
  const [lang] = usePageLang();
  const t = READER_COPY[lang];
  return (
    <ul className="rd-files" role="list">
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
  );
}
