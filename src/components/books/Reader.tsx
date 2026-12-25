import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { pageName, READER_COPY } from "../../lib/reader/copy";
import { nameInBar } from "../../lib/reader/flow";
import type { ReaderPage } from "../../lib/reader/pages";
import type { BookInfo } from "../../lib/reader/reader.functions";
import { TOOLS_COPY } from "../../lib/reader/toolsCopy";
import { EARLY_SCRIPT, LOOK_SCRIPT, SIZE_STEPS } from "../../lib/reader/storage";
import { Chapter } from "./Chapter";
import { Contents } from "./Contents";
import { LookSettings } from "./LookSettings";
import { Search } from "./Search";
import { Sheet } from "./Sheet";
import { useArrival } from "./arrival";
import { usePageLang } from "../../hooks/usePageLang";
import { useBrowserColour } from "./useBrowserColour";
import { useFlow } from "./useFlow";
import { useKeptBook } from "./useKeptBook";
import { shownSize, useLook, useReading } from "./useReading";
import { useSteadyLinks } from "./useSteadyLinks";
import { BarEnd, BarStart } from "./tools/BarTools";
import { Hint } from "./tools/Hint";
import { NoticeLine } from "./tools/Notice";
import { useBookmarks } from "./tools/useBookmarks";
import { useHint } from "./tools/useHint";
import { useLoaded } from "./tools/useLoaded";
import { useNotice } from "./tools/useNotice";

/** The book to read: chapters that follow each other while one scrolls, tools at the thumb, nothing that
 *  turns by accident. Without JavaScript the text, the contents link and next/previous still work. */
export function Reader({ book, page }: { book: BookInfo; page: ReaderPage }) {
  const [lang, toggleLang] = usePageLang();
  const t = READER_COPY[lang];
  const w = TOOLS_COPY[lang];
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [prefs, setPrefs] = useLook(root, body);
  const { percent, left, leftBook, bars, toggleBars, line, current } = useReading(
    body,
    book.key,
    page,
    book.pages,
  );
  const [sheet, setSheet] = useState<"contents" | "look" | "more" | "notes" | null>(null);
  const closeSheet = () => setSheet(null);
  /** One panel may open another: the late "closed" of the first must not take the second away. */
  const closed = (name: typeof sheet) => () => setSheet((s) => (s === name ? null : s));
  const [shown, setShown] = useState<number>();
  useEffect(() => {
    // measured when the panel opens and after every change of size
    if (sheet === "look" && body.current) setShown(shownSize(body.current, SIZE_STEPS[prefs.size]));
  }, [sheet, prefs]);
  const next = book.pages[book.pages.findIndex((p) => p.id === page.id) + 1];
  const { open, entered } = useFlow(root, book, page);
  const { notice, say } = useNotice();
  const { hint, away } = useHint();
  const notLoaded = () => {
    setSheet(null);
    say({ text: w.notLoaded });
  };
  const showNotes = () => setSheet("notes");
  const { notes, here, toggle } = useBookmarks({
    root,
    book: book.key,
    open,
    w,
    say,
    onList: showNotes,
  });
  const list = useLoaded(sheet === "notes", () => import("./tools/NotesPanel"), notLoaded);
  const more = useLoaded(sheet === "more", () => import("./tools/More"), notLoaded);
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

  const openSearch = () => {
    setSheet("contents");
    // the panel gives the focus to its first button; whoever came to search wants the field
    requestAnimationFrame(() => {
      root.current?.querySelector<HTMLElement>(".rd-search input")?.focus();
    });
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
        {open.map((p) => (
          <Chapter key={p.id} book={book} page={p} t={t} here={p.id === page.id} body={body} />
        ))}
      </main>
      {/* a screen reader hears that the reading has gone over into the next chapter */}
      <p className="rd-hidden" role="status">
        {entered && (
          <>
            {entered.number !== null && t.chapter(entered.number)}{" "}
            <span lang={entered.kind === "chapter" ? "en" : undefined}>{pageName(entered, t)}</span>
          </>
        )}
      </p>
      <p className="rd-net" role="status" data-says={net === "ok" ? undefined : net}>
        <span className="rd-early">{t.early}</span>
        <span>{net === "none" ? t.noNet : net === "opening" ? t.opening : ""}</span>
      </p>
      {hint && !notice && <Hint w={w} onAway={away} />}
      <NoticeLine notice={notice} say={say} />
      <div className="rd-bar" role="group" aria-label={t.bar} onClick={hint ? away : undefined}>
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
          <span className="rd-word">{w.contents}</span>
        </Link>
        <BarStart w={w} bookmarked={here} onBookmark={toggle} onFind={openSearch} />
        <p className="rd-where">
          <span>{left > 0 ? t.left(left) : next ? t.nextUp(nameInBar(next, t)) : t.endMark}</span>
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
          <span className="rd-word">{w.look}</span>
        </button>
        <BarEnd w={w} prefs={prefs} onPrefs={setPrefs} say={say} onMore={() => setSheet("more")} />
      </div>
      <Sheet
        name="contents"
        open={sheet === "contents"}
        title={t.contents}
        close={t.close}
        onClose={closed("contents")}
      >
        <Search book={book} t={t} onPick={closeSheet}>
          {notes.length > 0 && (
            <button type="button" className="rd-to-notes" onClick={showNotes}>
              {w.notes} <small>{notes.length}</small>
            </button>
          )}
          <Contents book={book} t={t} mark={{ id: page.id, label: t.here }} onPick={closeSheet} />
        </Search>
      </Sheet>
      <Sheet
        name="look"
        open={sheet === "look"}
        title={t.look}
        close={t.close}
        onClose={closed("look")}
      >
        <LookSettings
          t={t}
          prefs={prefs}
          shown={shown}
          onChange={setPrefs}
          onLanguage={toggleLang}
        />
      </Sheet>
      <Sheet
        name="more"
        open={sheet === "more"}
        title={w.more.name}
        close={t.close}
        onClose={closed("more")}
      >
        {more && (
          <more.MorePanel
            book={book}
            t={t}
            w={w}
            leftBook={t.about(leftBook)}
            notes={notes.length}
            onNotes={showNotes}
          />
        )}
      </Sheet>
      <Sheet
        name="notes"
        open={sheet === "notes"}
        title={w.notes}
        close={t.close}
        onClose={closed("notes")}
      >
        {list && (
          <list.NotesPanel
            book={book}
            open={open}
            t={t}
            w={w}
            lang={lang}
            onPick={closeSheet}
            onPrefs={setPrefs}
          />
        )}
      </Sheet>
    </div>
  );
}
