import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import HTMLFlipBook from "react-pageflip";
import { type Lang } from "../i18n";
import { BOOK_PAGES, pageSrc, type BookKey } from "../data/bookPages";
import { pagesToLoad } from "../lib/bookWindow";

/**
 * One book as a flipbook (docs/adr/0005). Client-only: /ksiazki mounts it
 * after hydration, because page-flip measures the DOM when it starts.
 *
 * Only the pages around the one being read get an image source (see
 * pagesToLoad), so a phone does not download 199 pages to show one.
 * The arrow keys turn pages as long as the book is open (the page has no other use for them), and prefers-reduced-motion
 * turns the flip animation off; the library does neither on its own.
 *
 * The page elements handed to HTMLFlipBook must stay the same objects: the
 * library rebuilds every page (updateFromHtml) whenever its children change,
 * and doing that on each turn broke the flip mid-animation on phones. So the
 * children are memoised per book, and which pages get an image travels through
 * LoadedPages context instead of props.
 */

type Copy = { prev: string; next: string; page: string; label: string };

const COPY: Record<Lang, Copy> = {
  pl: { prev: "Poprzednia strona", next: "Następna strona", page: "Strona", label: "Książka" },
  en: { prev: "Previous page", next: "Next page", page: "Page", label: "Book" },
};

/** The slice of page-flip's API we use; the package types it as any. */
type PageFlipApi = {
  flipNext: () => void;
  flipPrev: () => void;
};
type FlipBookRef = { pageFlip: () => PageFlipApi | undefined };

const LoadedPages = createContext<ReadonlySet<number>>(new Set());

type PageProps = { book: BookKey; index: number; alt: string; hard: boolean };

const Page = forwardRef<HTMLDivElement, PageProps>(function Page({ book, index, alt, hard }, ref) {
  const load = useContext(LoadedPages);
  return (
    <div className="bf-page" ref={ref} data-density={hard ? "hard" : "soft"}>
      {load.has(index) ? (
        <img src={pageSrc(book, index + 1)} alt={alt} decoding="async" draggable={false} />
      ) : null}
    </div>
  );
});

// a constant, so HTMLFlipBook's memo is not defeated by a new object each render
const BOOK_STYLE = {};

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * On a narrow screen the book shows one page, and page-flip's soft curl then
 * draws the back of the turning page as clipped slivers that swing outside the
 * page: on a phone (Galaxy S25 Ultra, Brave) the page looked like it shattered.
 * Hard pages turn as one rigid sheet around the spine instead.
 */
const NARROW = "(max-width: 767px)";

/** Follows the viewport, so rotating a phone or a split screen switches too. */
function useHardPages(): boolean {
  const [hard, setHard] = useState(() => window.matchMedia(NARROW).matches);
  useEffect(() => {
    const mq = window.matchMedia(NARROW);
    const sync = () => setHard(mq.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return hard;
}

type Props = { book: BookKey; title: string; lang: Lang; hintId?: string };

export function BookFlip({ book, title, lang, hintId }: Props) {
  const c = COPY[lang];
  const meta = BOOK_PAGES[book];
  const bookRef = useRef<FlipBookRef | null>(null);
  const [current, setCurrent] = useState(0);
  const [reduced] = useState(prefersReducedMotion);
  const hard = useHardPages();

  // no reset on a book switch: the parent keys the reader by book, so a
  // switch remounts it and startPage is 0 again

  const api = () => bookRef.current?.pageFlip();
  const next = useCallback(() => api()?.flipNext(), []);
  const prev = useCallback(() => api()?.flipPrev(), []);

  // on the window, not on the book: after "Show the book", after a button and after a click on a page the
  // focus stands somewhere else, and the arrows that the text above promises did nothing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const at = e.target instanceof Element ? e.target : null;
      if (at?.closest("input, textarea, select, [contenteditable], [role='dialog']")) return;
      e.preventDefault();
      if (e.key === "ArrowRight") next();
      else prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const load = useMemo(() => pagesToLoad(current, meta.pages), [current, meta.pages]);
  const onFlip = useCallback((e: { data: number }) => setCurrent(e.data), []);
  const pageWord = c.page.toLowerCase();
  const pages = useMemo(
    () =>
      Array.from({ length: meta.pages }, (_, i) => (
        <Page
          key={i}
          book={book}
          index={i}
          alt={`${title}, ${pageWord} ${String(i + 1)}`}
          hard={hard}
        />
      )),
    [book, meta.pages, title, pageWord, hard],
  );

  return (
    <div className="bf">
      <div
        className="bf-stage"
        tabIndex={0}
        role="region"
        aria-label={`${c.label}: ${title}`}
        aria-describedby={hintId}
      >
        <LoadedPages.Provider value={load}>
          <HTMLFlipBook
            // page-flip reads density once, so a switch remounts on the same page
            key={`${book}-${hard ? "hard" : "soft"}`}
            ref={bookRef}
            className="bf-book"
            style={BOOK_STYLE}
            width={meta.width / 2}
            height={meta.height / 2}
            size="stretch"
            minWidth={260}
            maxWidth={520}
            minHeight={369}
            maxHeight={738}
            startPage={current}
            drawShadow={!reduced}
            flippingTime={reduced ? 1 : 700}
            usePortrait
            startZIndex={0}
            autoSize
            maxShadowOpacity={0.35}
            showCover
            mobileScrollSupport
            clickEventForward={false}
            useMouseEvents
            swipeDistance={30}
            showPageCorners={!reduced}
            disableFlipByClick={false}
            onFlip={onFlip}
          >
            {pages}
          </HTMLFlipBook>
        </LoadedPages.Provider>
      </div>
      <div className="bf-controls">
        <button type="button" className="bf-btn" onClick={prev} aria-label={c.prev}>
          ←
        </button>
        <span className="bf-count" aria-live="polite">
          {c.page} {current + 1} / {meta.pages}
        </span>
        <button type="button" className="bf-btn" onClick={next} aria-label={c.next}>
          →
        </button>
      </div>
    </div>
  );
}
