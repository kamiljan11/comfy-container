import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { H as HTMLFlipBook } from "../_libs/react-pageflip.mjs";
import "../_libs/page-flip.mjs";
const BOOK_PAGES = {
  short: {
    pages: 99,
    width: 672,
    height: 953
  },
  full: {
    pages: 199,
    width: 672,
    height: 953
  }
};
const pageSrc = (book, n) => `/books/pages/${book}/p-${String(n).padStart(3, "0")}.webp`;
const WINDOW = 4;
function pagesToLoad(current, total, window2 = WINDOW) {
  const pages = /* @__PURE__ */ new Set();
  if (total <= 0) return pages;
  const at = Math.min(Math.max(current, 0), total - 1);
  for (let i = at - window2; i <= at + window2; i++) {
    if (i >= 0 && i < total) pages.add(i);
  }
  return pages;
}
const COPY = {
  pl: { prev: "Poprzednia strona", next: "Następna strona", page: "Strona", label: "Książka" },
  en: { prev: "Previous page", next: "Next page", page: "Page", label: "Book" }
};
const LoadedPages = reactExports.createContext(/* @__PURE__ */ new Set());
const Page = reactExports.forwardRef(function Page2({ book, index, alt, hard }, ref) {
  const load = reactExports.useContext(LoadedPages);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bf-page", ref, "data-density": hard ? "hard" : "soft", children: load.has(index) ? /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: pageSrc(book, index + 1), alt, decoding: "async", draggable: false }) : null });
});
const BOOK_STYLE = {};
function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
const NARROW = "(max-width: 767px)";
function useHardPages() {
  const [hard, setHard] = reactExports.useState(() => window.matchMedia(NARROW).matches);
  reactExports.useEffect(() => {
    const mq = window.matchMedia(NARROW);
    const sync = () => setHard(mq.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return hard;
}
function BookFlip({ book, title, lang, hintId }) {
  const c = COPY[lang];
  const meta = BOOK_PAGES[book];
  const bookRef = reactExports.useRef(null);
  const [current, setCurrent] = reactExports.useState(0);
  const [reduced] = reactExports.useState(prefersReducedMotion);
  const hard = useHardPages();
  const api = () => bookRef.current?.pageFlip();
  const next = reactExports.useCallback(() => api()?.flipNext(), []);
  const prev = reactExports.useCallback(() => api()?.flipPrev(), []);
  const onKey = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };
  const load = reactExports.useMemo(() => pagesToLoad(current, meta.pages), [current, meta.pages]);
  const onFlip = reactExports.useCallback((e) => setCurrent(e.data), []);
  const pageWord = c.page.toLowerCase();
  const pages = reactExports.useMemo(
    () => Array.from({ length: meta.pages }, (_, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      Page,
      {
        book,
        index: i,
        alt: `${title}, ${pageWord} ${String(i + 1)}`,
        hard
      },
      i
    )),
    [book, meta.pages, title, pageWord, hard]
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bf", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "bf-stage",
        tabIndex: 0,
        role: "region",
        "aria-label": `${c.label}: ${title}`,
        "aria-describedby": hintId,
        onKeyDown: onKey,
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoadedPages.Provider, { value: load, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          HTMLFlipBook,
          {
            ref: bookRef,
            className: "bf-book",
            style: BOOK_STYLE,
            width: meta.width / 2,
            height: meta.height / 2,
            size: "stretch",
            minWidth: 260,
            maxWidth: 520,
            minHeight: 369,
            maxHeight: 738,
            startPage: current,
            drawShadow: !reduced,
            flippingTime: reduced ? 1 : 700,
            usePortrait: true,
            startZIndex: 0,
            autoSize: true,
            maxShadowOpacity: 0.35,
            showCover: true,
            mobileScrollSupport: true,
            clickEventForward: false,
            useMouseEvents: true,
            swipeDistance: 30,
            showPageCorners: !reduced,
            disableFlipByClick: false,
            onFlip,
            children: pages
          },
          `${book}-${hard ? "hard" : "soft"}`
        ) })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bf-controls", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "bf-btn", onClick: prev, "aria-label": c.prev, children: "←" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "bf-count", "aria-live": "polite", children: [
        c.page,
        " ",
        current + 1,
        " / ",
        meta.pages
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "bf-btn", onClick: next, "aria-label": c.next, children: "→" })
    ] })
  ] });
}
export {
  BookFlip
};
