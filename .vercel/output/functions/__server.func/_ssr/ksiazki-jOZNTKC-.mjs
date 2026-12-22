import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { u as useLang, T } from "./router-CqAZIbAQ.mjs";
import "../_libs/tanstack__react-router.mjs";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "node:stream";
import "../_libs/isbot.mjs";
import "../_libs/radix-ui__react-dialog.mjs";
import "../_libs/radix-ui__primitive.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/radix-ui__react-context.mjs";
import "../_libs/radix-ui__react-id.mjs";
import "../_libs/@radix-ui/react-use-layout-effect+[...].mjs";
import "../_libs/@radix-ui/react-use-controllable-state+[...].mjs";
import "../_libs/@radix-ui/react-dismissable-layer+[...].mjs";
import "../_libs/radix-ui__react-primitive.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/@radix-ui/react-use-callback-ref+[...].mjs";
import "../_libs/@radix-ui/react-use-escape-keydown+[...].mjs";
import "../_libs/radix-ui__react-focus-scope.mjs";
import "../_libs/radix-ui__react-portal.mjs";
import "../_libs/radix-ui__react-presence.mjs";
import "../_libs/radix-ui__react-focus-guards.mjs";
import "../_libs/react-remove-scroll.mjs";
import "tslib";
import "../_libs/react-remove-scroll-bar.mjs";
import "../_libs/react-style-singleton.mjs";
import "../_libs/get-nonce.mjs";
import "../_libs/use-sidecar.mjs";
import "../_libs/use-callback-ref.mjs";
import "../_libs/aria-hidden.mjs";
import "../_libs/clsx.mjs";
import "../_libs/tailwind-merge.mjs";
import "../_libs/cmdk.mjs";
import "./pl-C9l1_hg0.mjs";
import "./pl-CnXJZMxx.mjs";
import "../_libs/lucide-react.mjs";
import "../_libs/zod.mjs";
function FlowWaves() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flow-waves", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flow-wave flow-wave-1" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flow-wave flow-wave-2" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flow-wave flow-wave-3" })
  ] });
}
class BookErrorBoundary extends reactExports.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.error("[books] flipbook crashed", { book: this.props.book, error });
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
const BookFlip = reactExports.lazy(() => import("./BookFlip-CEg0qP3j.mjs").then((m) => ({
  default: m.BookFlip
})).catch((err) => {
  console.error("[books] flipbook failed to load", err);
  return {
    default: BookFlipUnavailable
  };
}));
function BookFlipUnavailable({
  lang
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "books-reader-error", role: "status", children: lang === "pl" ? "Czytnik nie wczytał się. Obie książki są do pobrania jako PDF powyżej." : "The reader did not load. Both books can be downloaded as PDFs above." });
}
function ReaderWait({
  text
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "books-reader-wait", role: "status", children: text });
}
const BOOKS = [{
  key: "short",
  href: "/books/Simplified-Practical-Spirituality-Short.pdf",
  primary: true
}, {
  key: "full",
  href: "/books/Simplified-Practical-Spirituality.pdf",
  primary: false
}];
const COPY = {
  pl: {
    eyebrow: "KSIĄŻKI",
    download: "Pobierz PDF",
    start: "Zacznij tutaj",
    read: "Czytaj na stronie",
    readerTitle: "Czytaj tutaj",
    readerHint: "Przewracaj strony kliknięciem, przesunięciem palca albo strzałkami na klawiaturze.",
    loading: "Wczytuję książkę…",
    switchLabel: "Wybierz książkę"
  },
  en: {
    eyebrow: "BOOKS",
    download: "Download PDF",
    start: "Start here",
    read: "Read on the page",
    readerTitle: "Read here",
    readerHint: "Turn pages with a click, a swipe or the arrow keys.",
    loading: "Loading the book…",
    switchLabel: "Choose a book"
  }
};
function BooksPage() {
  const [lang] = useLang("pl");
  const b = T[lang].beyond;
  const c = COPY[lang];
  const [book, setBook] = reactExports.useState("short");
  const [client, setClient] = reactExports.useState(false);
  reactExports.useEffect(() => setClient(true), []);
  const openReader = (key) => {
    setBook(key);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("books-reader")?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start"
    });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "svc-page books-page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(FlowWaves, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "svc-head", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "svc-eyebrow", children: c.eyebrow }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "svc-h1", children: b.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "svc-lead", children: b.body })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "books-grid", children: BOOKS.map((book2) => /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "books-card", children: [
        book2.primary && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "books-start", children: c.start }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "books-name", children: b[book2.key] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "books-actions", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: book2.primary ? "btn-primary" : "btn-ghost", onClick: () => openReader(book2.key), children: c.read }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("a", { className: "btn-ghost", href: book2.href, download: true, children: c.download })
        ] })
      ] }, book2.key)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "books-hint", children: b.hint }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "books-reader", id: "books-reader", "aria-labelledby": "books-reader-h", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "books-reader-h", id: "books-reader-h", children: c.readerTitle }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "books-tabs", role: "group", "aria-label": c.switchLabel, children: BOOKS.map((x) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", "aria-pressed": book === x.key, className: "books-tab", onClick: () => setBook(x.key), children: b[x.key] }, x.key)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "books-reader-hint", id: "books-reader-hint", children: c.readerHint }),
        client ? /* @__PURE__ */ jsxRuntimeExports.jsx(BookErrorBoundary, { book, fallback: /* @__PURE__ */ jsxRuntimeExports.jsx(BookFlipUnavailable, { lang }), children: /* @__PURE__ */ jsxRuntimeExports.jsx(reactExports.Suspense, { fallback: /* @__PURE__ */ jsxRuntimeExports.jsx(ReaderWait, { text: c.loading }), children: /* @__PURE__ */ jsxRuntimeExports.jsx(BookFlip, { book, title: b[book], lang, hintId: "books-reader-hint" }) }) }, book) : /* @__PURE__ */ jsxRuntimeExports.jsx(ReaderWait, { text: c.loading })
      ] })
    ] })
  ] });
}
export {
  BooksPage as component
};
