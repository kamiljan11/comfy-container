import { Link } from "@tanstack/react-router";
import { memo, useRef, useState, type FocusEvent, type RefObject } from "react";
import { pageName, type ReaderCopy } from "../../lib/reader/copy";
import { chapterCount, placeName } from "../../lib/reader/flow";
import {
  blockClass,
  headingLevel,
  nameLinks,
  type BookKey,
  type PageInfo,
  type ReaderPage,
} from "../../lib/reader/pages";
import type { BookInfo } from "../../lib/reader/reader.functions";
import { useBrowserLayoutEffect } from "./arrival";
import { AfterBook, SmallPrint } from "./AfterBook";
import { BlockView } from "./BlockView";
import { NameLinks } from "./NameLinks";
import { Opener } from "./Opener";

/** The addresses #b1, #b2, ... (and #b3-12 for an entry of a long list) of the paragraphs. */
function address(body: HTMLElement, on: boolean) {
  [...body.children].forEach((block, i) => {
    const id = `b${i + 1}`;
    name(block, on && id);
    for (const entry of block.querySelectorAll<HTMLElement>("[data-entry]"))
      name(entry, on && `${id}-${entry.dataset.entry}`);
  });
}
function name(el: Element, id: string | false) {
  if (id) el.id = id;
  else el.removeAttribute("id");
}

/** Whether the focus is really gone from the block, and not only gone on to its next link or away with the whole
 *  window (then the element still has it). */
const left = (e: FocusEvent<HTMLElement>) =>
  !e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.contains(document.activeElement);

/** The paragraphs. They are drawn once: to draw them anew when the reading goes over to another chapter held a
 *  slow phone for half a second. */
const Blocks = memo(function Blocks({
  book,
  page,
  addressed,
}: {
  book: BookKey;
  page: ReaderPage;
  /** From the server on; later `address` does it. */
  addressed: boolean;
}) {
  const back = page.kind === "back";
  return (
    <NameLinks.Provider value={nameLinks(book, page.id)}>
      {page.blocks.map((b, i) => {
        const id = addressed ? `b${i + 1}` : undefined;
        return (
          <div className={`rd-b rd-b-${blockClass(b)}`} id={id} key={i}>
            {back && b.kind === "p" ? (
              <SmallPrint text={b.text} />
            ) : (
              <BlockView
                block={b}
                book={book}
                level={headingLevel(page.blocks, i)}
                {...(id ? { id } : {})}
              />
            )}
          </div>
        );
      })}
    </NameLinks.Provider>
  );
});

/** One chapter with its opener and the invitation to the next one. The whole book stands on the page while
 *  somebody reads on (useFlow.ts); only the chapter being read (`here`) carries the addresses #b1, #b2, ...
 *  so that a link to a paragraph always means the chapter in the address bar. */
export const Chapter = memo(function Chapter({
  book,
  page,
  t,
  here,
  last,
  body,
}: {
  book: BookInfo;
  page: ReaderPage;
  t: ReaderCopy;
  here: boolean;
  /** Nothing stands below yet. */
  last: boolean;
  /** The text of the chapter being read. */
  body: RefObject<HTMLDivElement | null>;
}) {
  const at = book.pages.findIndex((p) => p.id === page.id);
  const back = page.kind === "back";
  /** The page was opened with this chapter. */
  const [first] = useState(here);
  /** The focus is on the way on: it does not vanish under a keyboard. */
  const [held, setHeld] = useState(false);
  const own = useRef<HTMLDivElement>(null);
  useBrowserLayoutEffect(() => {
    if (!own.current) return;
    address(own.current, here);
    if (here) body.current = own.current;
  }, [here, body]);
  const text = (
    <div
      className={back ? "rd-body rd-print" : "rd-body"}
      id={here ? "text" : undefined}
      tabIndex={-1}
      lang="en"
      ref={own}
    >
      <Blocks book={book.key} page={page} addressed={first} />
    </div>
  );
  return (
    <div className="rd-chapter" data-chapter={page.id} data-here={here ? "" : undefined}>
      <article>
        <Opener page={page} book={book.key} t={t} first={first} />
        {back ? (
          <AfterBook book={book} page={page} t={t}>
            {text}
          </AfterBook>
        ) : (
          text
        )}
      </article>
      {(last || held) && (
        <div onFocus={() => setHeld(true)} onBlur={(e) => left(e) && setHeld(false)}>
          <Onward book={book} previous={book.pages[at - 1]} next={book.pages[at + 1]} t={t} />
        </div>
      )}
    </div>
  );
});

/** The end of what is on the page: for whoever reads without JavaScript, or while the next chapter is still
 *  on its way. As soon as it stands below, this goes and the text simply goes on. */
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
