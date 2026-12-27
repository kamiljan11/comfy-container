import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { pageName, READER_COPY } from "../../lib/reader/copy";
import { chapterCount, nameInBar, placeName, sentenceCase } from "../../lib/reader/flow";
import { headingsInside } from "../../lib/reader/inside";
import type { ReaderPage } from "../../lib/reader/pages";
import type { BookInfo } from "../../lib/reader/reader.functions";
import { allowVoice } from "../../lib/reader/speech";
import { TOOLS_COPY } from "../../lib/reader/toolsCopy";
import { EARLY_SCRIPT, FIRST_LOOK, LOOK_SCRIPT, SIZE_STEPS } from "../../lib/reader/storage";
import { useAppLinks } from "./app/useAppLinks";
import { usePack } from "./app/usePack";
import { Chapter } from "./Chapter";
import { Contents } from "./Contents";
import { useReaderGuru } from "./guru/ReaderGuru";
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
import { ProgressLine } from "./tools/ProgressLine";
import { SideContents } from "./tools/SideContents";
import { TopLine } from "./tools/TopLine";
import { useBookmarks } from "./tools/useBookmarks";
import { Covers, SideArrow, StepButton } from "./pages/PageParts";
import { useMissing } from "./pages/useMissing";
import { usePages } from "./pages/usePages";
import { useSteps } from "./pages/useSteps";
import { useTurn } from "./pages/useTurn";
import { useHint } from "./tools/useHint";
import { useKeys } from "./tools/useKeys";
import { useLoaded } from "./tools/useLoaded";
import { useMarking } from "./tools/useMarking";
import { useNotice } from "./tools/useNotice";
import { useReadPages, useWide } from "./tools/useReadPages";
import { useReturn } from "./tools/useReturn";
import { Way } from "./tools/Way";

/** The book to read: chapters that follow each other while one scrolls, tools at the thumb, nothing that
 *  turns by accident. Without JavaScript the text, the contents link and next/previous still work. */
export function Reader({ book: latest, page }: { book: BookInfo; page: ReaderPage }) {
  // every chapter brings the same book as another object: kept, or all of them would be drawn anew with each
  const [book] = useState(latest);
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
  const [sheet, setSheet] = useState<"contents" | "look" | "more" | "notes" | "site" | null>(null);
  const closeSheet = () => setSheet(null);
  /** One panel may open another: the late "closed" of the first must not take the second away. */
  const closed = (name: typeof sheet) => () => setSheet((s) => (s === name ? null : s));
  const [shown, setShown] = useState<number>();
  useEffect(() => {
    // measured when the panel opens and after every change of size
    if (sheet === "look" && body.current) setShown(shownSize(body.current, SIZE_STEPS[prefs.size]));
  }, [sheet, prefs]);
  const at = book.pages.findIndex((p) => p.id === page.id);
  const [previous, next] = [book.pages[at - 1], book.pages[at + 1]];
  const inside = useMemo(() => headingsInside(page), [page]);
  const read = useReadPages(book.key);
  const wide = useWide();
  const { away: isAway, goBack, stay } = useReturn(root);
  const [turn, setTurn] = useTurn();
  const lost = useRef((_id: string) => {});
  const layout = `${prefs.size} ${prefs.spacing} ${prefs.face} ${prefs.side} ${lang}`;
  const { open, entered, lookNow, before } = useFlow({
    root,
    book,
    page,
    paged: turn === "pages",
    layout,
    lost,
  });
  const { notice, say, hold } = useNotice();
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
  const [auto, setAuto] = useState(false);
  const stopAuto = useCallback(() => setAuto(false), []);
  const scroller = useLoaded(
    auto,
    () => import("./tools/AutoScroll"),
    () => {
      setAuto(false);
      notLoaded();
    },
  );
  const [aloud, setAloud] = useState(false);
  const stopAloud = useCallback(() => setAloud(false), []);
  const voice = useLoaded(
    aloud,
    () => import("./tools/ReadAloud"),
    () => {
      setAloud(false);
      notLoaded();
    },
  );
  const marker = useLoaded(
    useMarking(root, notes),
    () => import("./tools/Highlights"),
    () => say({ text: w.notLoaded }),
  );
  const guru = useReaderGuru({ book: book.key, chapter: page.id, root, body, lang });
  const site = useLoaded(sheet === "site", () => import("./tools/SiteMenu"), notLoaded);
  const more = useLoaded(sheet === "more", () => import("./tools/More"), notLoaded);
  useBrowserColour(prefs.theme);
  useAppLinks();
  usePack(lang);
  useArrival(root, current);
  useKeptBook(book.key, page, next?.id);
  const order = useMemo(() => book.pages.map((p) => p.id), [book]);
  const askAgain = useRef((_id: string) => {});
  const {
    on: paged,
    pages,
    turn: turnPage,
    goTo,
  } = usePages({
    root,
    wanted: turn === "pages",
    layout,
    chapters: open.map((p) => p.id).join(),
    order,
    onMissing: (id) => askAgain.current(id),
  });
  const leaf = `${page.id} ${pages?.now ?? ""}`;
  const missing = useMissing({ leaf, look: lookNow, lost, say, t, w });
  useEffect(() => {
    askAgain.current = missing;
  });
  const { hint, away } = useHint(pages ? `${page.id} ${pages.now}` : null);
  const first = !previous && pages?.now === 0;
  const last = !next && !!pages && pages.now === pages.count - 1;
  const ends = useMemo(() => (paged ? { first, last } : null), [paged, first, last]);
  const toEnd = useCallback(() => {
    // the page opens with the panel "what next": the other book, the files
    root.current?.querySelector(".rd-chapter:last-of-type h1")?.scrollIntoView();
  }, []);
  const step = useSteps({ root, book: book.key, pages: ends, turn: turnPage, toEnd, before });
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
    if (e.defaultPrevented || (e.target as Element).closest("a, button")) return;
    if (window.getSelection()?.toString()) return;
    toggleBars();
  };
  const showKeys = useCallback(() => setSheet("more"), []);
  useKeys(root, paged, showKeys);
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

  const shownSide = prefs.side === "on";
  const fold = useCallback(
    (on: boolean) => setPrefs({ ...prefs, side: on ? "on" : "off" }),
    [prefs, setPrefs],
  );
  // a long list that has nothing to do with the page being turned
  const side = useMemo(
    () =>
      wide && (
        <SideContents
          book={book}
          t={t}
          w={w}
          here={page.id}
          inside={inside}
          read={read}
          shown={shownSide}
          onFold={fold}
        />
      ),
    [wide, book, t, w, page.id, inside, read, shownSide, fold],
  );

  const place = sentenceCase(placeName(page, chapterCount(book.pages), t));

  // links cost the most of the frame; they change with the chapter, not with the page
  const topLine = useMemo(
    () => (
      <TopLine
        book={book}
        place={place}
        t={t}
        w={w}
        turn={turn}
        onTurn={(next) => {
          setAuto(false);
          setTurn(next);
        }}
        onMenu={() => setSheet("site")}
      />
    ),
    [book, place, t, w, turn, setTurn],
  );

  return (
    <div
      className={`rd rd-reading rd-alone ${FIRST_LOOK}`}
      data-bars={bars ? "on" : "off"}
      ref={root}
      onClickCapture={onLink}
      suppressHydrationWarning
    >
      <script dangerouslySetInnerHTML={{ __html: LOOK_SCRIPT + EARLY_SCRIPT }} />
      <a className="rd-skip" href="#text">
        {t.skip}
      </a>
      {topLine}
      {side}
      <main onClick={onTap}>
        {paged && <Covers />}
        {open.map((p, i) => (
          <Chapter
            key={p.id}
            book={book}
            page={p}
            t={t}
            here={p.id === page.id}
            last={i === open.length - 1}
            body={body}
          />
        ))}
      </main>
      {paged && <SideArrow to="prev" onStep={step} />}
      {paged && <SideArrow to="next" onStep={step} />}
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
      {isAway && (
        <div className="rd-back-line">
          <button type="button" onClick={goBack}>
            <span aria-hidden="true">←</span> {w.goBack}
          </button>
          <button type="button" aria-label={w.stay} onClick={stay}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      )}
      {hint && !notice && !isAway && <Hint w={w} paged={paged} onAway={away} />}
      <NoticeLine notice={notice} say={say} hold={hold} />
      {aloud && voice && <voice.default root={root} lang={lang} onStop={stopAloud} />}
      {marker ? (
        <marker.default root={root} book={book.key} open={open} lang={lang} w={w} say={say}>
          {guru.offer}
        </marker.default>
      ) : (
        guru.alone
      )}
      {auto && scroller && <scroller.default root={root} lang={lang} onStop={stopAuto} />}
      <div className="rd-bar" role="group" aria-label={t.bar} onClick={hint ? away : undefined}>
        <ProgressLine body={body} line={line} chapter={page.id} w={w} pages={pages} onPage={goTo} />
        <Link
          className="rd-tool rd-tool-contents"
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
        <Way book={book} to={previous} rel="prev" t={t} w={w} />
        <Way book={book} to={next} rel="next" t={t} w={w} />
        <StepButton to="prev" w={w} onStep={step} />
        <StepButton to="next" w={w} onStep={step} />
        <p className="rd-where">
          <span>
            {pages
              ? w.pageOf(pages.now + 1, pages.count)
              : left > 0
                ? t.left(left)
                : next
                  ? t.nextUp(nameInBar(next, t))
                  : t.endMark}
          </span>
          <span>
            {page.number !== null && `${place} · `}
            {pages && left > 0 && <i>{`${w.leftShort(left)} · `}</i>}
            {t.ofBook(percent)}
          </span>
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
        <BarEnd
          w={w}
          prefs={prefs}
          onPrefs={setPrefs}
          say={say}
          onAuto={() => {
            say(turn === "pages" ? { text: w.autoSwitched } : null);
            setTurn("scroll");
            setAloud(false);
            setAuto(true);
          }}
          onMore={() => setSheet("more")}
        />
        {guru.tool}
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
          {sheet === "contents" && (
            <Contents
              book={book}
              t={t}
              mark={{ id: page.id, label: t.here }}
              inside={inside}
              read={read}
              onPick={closeSheet}
            />
          )}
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
        {more && sheet === "more" && (
          <more.MorePanel
            book={book}
            t={t}
            w={w}
            lang={lang}
            leftBook={t.about(leftBook)}
            notes={notes.length}
            turn={paged ? "pages" : "scroll"}
            onNotes={showNotes}
            onAloud={() => {
              allowVoice(); // in the tap itself: an iPhone lets nobody speak first after it
              closeSheet();
              setAloud(true);
            }}
          />
        )}
      </Sheet>
      <Sheet
        name="site"
        open={sheet === "site"}
        title="kamiljan.com"
        close={t.close}
        onClose={closed("site")}
      >
        {site && <site.SiteMenu lang={lang} />}
      </Sheet>
      <Sheet
        name="notes"
        open={sheet === "notes"}
        title={w.notes}
        close={t.close}
        onClose={closed("notes")}
      >
        {list && sheet === "notes" && (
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
