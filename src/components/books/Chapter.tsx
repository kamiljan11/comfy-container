import { Link } from "@tanstack/react-router";
import { memo, type RefObject } from "react";
import { pageName, type ReaderCopy } from "../../lib/reader/copy";
import { chapterCount, placeName } from "../../lib/reader/flow";
import {
  blockClass,
  headingLevel,
  nameLinks,
  type PageInfo,
  type ReaderPage,
} from "../../lib/reader/pages";
import type { BookInfo } from "../../lib/reader/reader.functions";
import { AfterBook, SmallPrint } from "./AfterBook";
import { BlockView } from "./BlockView";
import { NameLinks } from "./NameLinks";
import { Opener } from "./Opener";

/** One chapter with its opener and the invitation to the next one. Several of them stand on the page while
 *  somebody reads on (useFlow.ts); only the one being read (`here`) carries the addresses #b1, #b2, ...
 *  so that a link to a paragraph always means the chapter in the address bar. */
export const Chapter = memo(function Chapter({
  book,
  page,
  t,
  here,
  body,
}: {
  book: BookInfo;
  page: ReaderPage;
  t: ReaderCopy;
  here: boolean;
  /** The text of the chapter being read. */
  body: RefObject<HTMLDivElement | null>;
}) {
  const at = book.pages.findIndex((p) => p.id === page.id);
  const back = page.kind === "back";
  const text = (
    <div
      className={back ? "rd-body rd-print" : "rd-body"}
      id={here ? "text" : undefined}
      tabIndex={-1}
      lang="en"
      ref={here ? body : undefined}
    >
      <NameLinks.Provider value={nameLinks(book.key, page.id)}>
        {page.blocks.map((b, i) => {
          const id = here ? `b${i + 1}` : undefined;
          return (
            <div className={`rd-b rd-b-${blockClass(b)}`} id={id} key={i}>
              {back && b.kind === "p" ? (
                <SmallPrint text={b.text} />
              ) : (
                <BlockView
                  block={b}
                  book={book.key}
                  level={headingLevel(page.blocks, i)}
                  {...(id ? { id } : {})}
                />
              )}
            </div>
          );
        })}
      </NameLinks.Provider>
    </div>
  );
  return (
    <div className="rd-chapter" data-chapter={page.id} data-here={here ? "" : undefined}>
      <article>
        <Opener page={page} book={book.key} t={t} first={here} />
        {back ? (
          <AfterBook book={book} page={page} t={t}>
            {text}
          </AfterBook>
        ) : (
          text
        )}
      </article>
      <Onward book={book} previous={book.pages[at - 1]} next={book.pages[at + 1]} t={t} />
    </div>
  );
});

/** The end of what is on the page: for whoever reads without JavaScript, or while the next chapter is still
 *  on its way. As soon as it stands below, this goes (reader.css) and the text simply goes on. */
function Onward({
  book,
  previous,
  next,
  t,
}: {
  book: BookInfo;
  previous: PageInfo | undefined;
  next: PageInfo | undefined;
  t: ReaderCopy;
}) {
  const named = next && (next.number !== null || next.kind !== "chapter");
  return (
    <nav className="rd-after" aria-label={t.end}>
      {next && (
        <Link
          className="rd-next"
          to="/ksiazki/$book/$chapter"
          params={{ book: book.key, chapter: next.id }}
          preload="viewport"
          rel="next"
        >
          <span>{named ? t.goOnTo(placeName(next, chapterCount(book.pages), t)) : t.goOn} </span>
          <strong lang={next.kind === "chapter" ? "en" : undefined}>{pageName(next, t)}</strong>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M6 13l6 6 6-6" />
          </svg>
        </Link>
      )}
      <div className="rd-after-more">
        {previous && (
          <Link
            to="/ksiazki/$book/$chapter"
            params={{ book: book.key, chapter: previous.id }}
            rel="prev"
          >
            <span aria-hidden="true">←</span> {t.previous}
          </Link>
        )}
        <Link to="/ksiazki/$book" params={{ book: book.key }} activeOptions={{ exact: true }}>
          {t.contents}
        </Link>
      </div>
    </nav>
  );
}
