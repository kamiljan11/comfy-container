import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { pageName, READER_COPY } from "../../lib/reader/copy";
import type { ReaderPage } from "../../lib/reader/pages";
import type { BookInfo } from "../../lib/reader/reader.functions";
import { EARLY_SCRIPT, LOOK_SCRIPT } from "../../lib/reader/storage";
import { blockClass, CREDITS_TITLE, headingLevel } from "../../lib/reader/pages";
import { BlockView } from "./BlockView";
import { Contents } from "./Contents";
import { Inline } from "./Inline";
import { LookSettings } from "./LookSettings";
import { Opener } from "./Opener";
import { Search } from "./Search";
import { Sheet } from "./Sheet";
import { useArrival } from "./arrival";
import { usePageLang } from "../../hooks/usePageLang";
import { useBrowserColour } from "./useBrowserColour";
import { useKeptBook } from "./useKeptBook";
import { useLook, useReading } from "./useReading";
import { useSteadyLinks } from "./useSteadyLinks";

/** One chapter to read: a page that scrolls, tools at the thumb, nothing that turns by accident.
 *  Without JavaScript the text, the contents link and next/previous still work. */
export function Reader({ book, page }: { book: BookInfo; page: ReaderPage }) {
  const [lang, toggleLang] = usePageLang();
  const t = READER_COPY[lang];
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [prefs, setPrefs] = useLook(root, body);
  const { percent, left, bars, toggleBars, line, current } = useReading(
    body,
    book.key,
    page,
    book.pages,
  );
  const [sheet, setSheet] = useState<"contents" | "look" | null>(null);
  const closeSheet = () => setSheet(null);
  const at = book.pages.findIndex((p) => p.id === page.id);
  const previous = book.pages[at - 1];
  const next = book.pages[at + 1];
  useBrowserColour(prefs.theme);
  useArrival(root, current);
  useKeptBook(book.key, page, next?.id);
  const { net, onLink } = useSteadyLinks();
  useEffect(() => {
    // the answer stands above the bar, where an open panel would hide it
    if (net === "none") setSheet(null);
  }, [net]);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // a tap on "Aa" that came before this script is answered now (EARLY_SCRIPT)
    if (el.dataset.wait) setSheet("look");
    delete el.dataset.wait;
    el.dataset.ready = "";
  }, []);

  const onTap = (e: MouseEvent) => {
    if ((e.target as Element).closest("a, button")) return;
    if (window.getSelection()?.toString()) return;
    toggleBars();
  };
  const openContents = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // the reader wants it in a new tab
    e.preventDefault();
    setSheet("contents");
  };

  return (
    <div
      className="rd"
      data-bars={bars ? "on" : "off"}
      ref={root}
      onClickCapture={onLink}
      suppressHydrationWarning
    >
      <script dangerouslySetInnerHTML={{ __html: LOOK_SCRIPT + EARLY_SCRIPT }} />
      <a className="rd-skip" href="#text">
        {t.skip}
      </a>
      <div className="rd-top">
        <Link to="/ksiazki" activeOptions={{ exact: true }}>
          <span aria-hidden="true">←</span> {t.shelf}
        </Link>
        <span className="rd-top-t" lang="en">
          {book.title}
        </span>
      </div>
      <main onClick={onTap}>
        <article>
          <Opener page={page} book={book.key} t={t} />
          <div className="rd-body" id="text" tabIndex={-1} lang="en" ref={body}>
            {page.blocks.map((b, i) => (
              <div className={`rd-b rd-b-${blockClass(b)}`} id={`b${i + 1}`} key={i}>
                <BlockView block={b} book={book.key} level={headingLevel(page.blocks, i)} />
              </div>
            ))}
          </div>
          {page.sources && (
            <section className="rd-sources" lang="en">
              <h2>{CREDITS_TITLE}</h2>
              <ul role="list">
                {page.sources.map((line) => (
                  <li key={line}>
                    <Inline text={line} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
        <nav className="rd-after" aria-label={t.end}>
          {next && (
            <Link
              className="rd-next"
              to="/ksiazki/$book/$chapter"
              params={{ book: book.key, chapter: next.id }}
              preload="viewport"
              rel="next"
            >
              <span>
                {t.next}
                {next.number !== null ? ` · ${t.chapter(next.number)}` : ""}
              </span>
              <strong lang={next.kind === "chapter" ? "en" : undefined}>{pageName(next, t)}</strong>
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
      </main>
      <p className="rd-net" role="status" data-says={net === "ok" ? undefined : net}>
        <span className="rd-early">{t.early}</span>
        <span>{net === "none" ? t.noNet : net === "opening" ? t.opening : ""}</span>
      </p>
      <div className="rd-bar" role="group" aria-label={t.bar}>
        <div className="rd-line" aria-hidden="true">
          <div ref={line} />
        </div>
        <Link
          className="rd-tool"
          to="/ksiazki/$book"
          activeOptions={{ exact: true }}
          params={{ book: book.key }}
          onClick={openContents}
          aria-haspopup="dialog"
          aria-label={t.contents}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h2M9 6h11M4 12h2M9 12h11M4 18h2M9 18h11" />
          </svg>
        </Link>
        <p className="rd-where">
          <span>{left > 0 ? t.left(left) : t.end}</span>
          <span>{t.ofBook(percent)}</span>
        </p>
        <button
          type="button"
          className="rd-tool rd-tool-look"
          aria-haspopup="dialog"
          aria-label={t.look}
          onClick={() => setSheet("look")}
        >
          <span aria-hidden="true">Aa</span>
        </button>
      </div>
      <Sheet
        name="contents"
        open={sheet === "contents"}
        title={t.contents}
        close={t.close}
        onClose={closeSheet}
      >
        <Search book={book} t={t} onPick={closeSheet}>
          <Contents book={book} t={t} mark={{ id: page.id, label: t.here }} onPick={closeSheet} />
        </Search>
      </Sheet>
      <Sheet
        name="look"
        open={sheet === "look"}
        title={t.look}
        close={t.close}
        onClose={closeSheet}
      >
        <LookSettings t={t} prefs={prefs} onChange={setPrefs} onLanguage={toggleLang} />
      </Sheet>
    </div>
  );
}
