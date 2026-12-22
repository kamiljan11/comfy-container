import { j as jsxRuntimeExports, r as reactExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { d as Route$9, u as useLang, f as findPost } from "./router-CqAZIbAQ.mjs";
import { f as formatDate } from "./formatDate-BylTQS6u.mjs";
import { i as inlineSegments } from "./inline-NRtAXHnm.mjs";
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
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
function isVideoId(id) {
  return VIDEO_ID.test(id);
}
function embedUrl(id) {
  if (!isVideoId(id)) throw new Error(`not a YouTube video id: ${id}`);
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
}
function watchUrl(id) {
  if (!isVideoId(id)) throw new Error(`not a YouTube video id: ${id}`);
  return `https://www.youtube.com/watch?v=${id}`;
}
const COPY$1 = {
  pl: {
    play: "Odtwórz film",
    note: "Po kliknięciu film ładuje się z YouTube (Google).",
    open: "Otwórz na YouTube"
  },
  en: {
    play: "Play the video",
    note: "After the click the video loads from YouTube (Google).",
    open: "Open on YouTube"
  }
};
function YouTubePlayer({ id, title }) {
  const frame = reactExports.useRef(null);
  reactExports.useEffect(() => {
    frame.current?.focus();
  }, []);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "iframe",
    {
      ref: frame,
      src: embedUrl(id),
      title,
      allow: "autoplay; encrypted-media; picture-in-picture; fullscreen",
      allowFullScreen: true,
      referrerPolicy: "strict-origin-when-cross-origin"
    }
  );
}
function YouTubeFacade({
  id,
  title,
  poster,
  lang
}) {
  const [playing, setPlaying] = reactExports.useState(false);
  const c = COPY$1[lang];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "post-video", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "post-video-frame", children: playing ? /* @__PURE__ */ jsxRuntimeExports.jsx(YouTubePlayer, { id, title }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        className: "post-video-play",
        onClick: () => setPlaying(true),
        "aria-label": `${c.play}: ${title}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: poster, alt: "", width: 1280, height: 720, loading: "lazy", decoding: "async" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "post-video-icon", "aria-hidden": "true" })
        ]
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("figcaption", { children: [
      c.note,
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: watchUrl(id), target: "_blank", rel: "noreferrer", children: [
        c.open,
        " ↗"
      ] })
    ] })
  ] });
}
const COPY = {
  pl: {
    back: "Wszystkie wpisy",
    repo: "Kod na GitHubie",
    cta: "Chcesz coś podobnego u siebie w firmie?",
    ctaLink: "Bezpłatna konsultacja",
    readOn: "Czytaj cały artykuł na",
    readNote: "Otworzy się w nowej karcie."
  },
  en: {
    back: "All posts",
    repo: "Code on GitHub",
    cta: "Want something like this in your company?",
    ctaLink: "Free consultation",
    readOn: "Read the full article (in Polish) on",
    readNote: "Opens in a new tab."
  }
};
function ExternalRead({
  url,
  source,
  lang
}) {
  const c = COPY[lang];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "post-external", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "btn-primary", href: url, target: "_blank", rel: "noopener", children: [
      c.readOn,
      " ",
      source,
      " ↗"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: c.readNote })
  ] });
}
function Inline({
  text
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: inlineSegments(text).map((s, i) => s.kind === "code" ? /* @__PURE__ */ jsxRuntimeExports.jsx("code", { children: s.text }, i) : s.kind === "bold" ? /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: s.text }, i) : s.kind === "link" ? /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: s.href, ...s.href.startsWith("http") ? {
    target: "_blank",
    rel: "noreferrer"
  } : {}, children: s.text }, i) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: s.text }, i)) });
}
function PostBlock({
  b,
  lang
}) {
  switch (b.t) {
    case "h2":
      return /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: b.id, className: "post-h2", children: b.text });
    case "p":
      return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Inline, { text: b.text }) });
    case "list":
      return /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "post-list", children: b.items.map((it) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Inline, { text: it }) }, it)) });
    case "code":
      return /* @__PURE__ */ jsxRuntimeExports.jsx("pre", { className: "post-code", children: /* @__PURE__ */ jsxRuntimeExports.jsx("code", { children: b.code }) });
    case "img":
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "post-fig", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: b.src, alt: b.alt, width: b.width, height: b.height, loading: "lazy", decoding: "async" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("figcaption", { children: b.caption })
      ] });
    case "youtube":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(YouTubeFacade, { id: b.id, title: b.title, poster: b.poster, lang });
  }
}
function PostPage() {
  const {
    slug
  } = Route$9.useLoaderData();
  const [lang] = useLang("pl");
  const post = findPost(slug);
  if (!post) return null;
  const b = post.body[lang];
  const c = COPY[lang];
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "svc-page post-page", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "post", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/blog", className: "post-back", children: [
      "← ",
      c.back
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("time", { className: "post-date", dateTime: post.date, children: formatDate(post.date, lang) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "post-h1", children: b.title }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "post-lead", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Inline, { text: b.lead }) }),
    post.repo && /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "post-repo", href: post.repo, target: "_blank", rel: "noreferrer", children: [
      c.repo,
      " ↗"
    ] }),
    post.external && /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalRead, { ...post.external, lang }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "post-body", children: b.blocks.map((x, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(PostBlock, { b: x, lang }, i)) }),
    post.external && /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalRead, { ...post.external, lang }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "post-cta", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: c.cta }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/kontakt", className: "btn-primary", children: c.ctaLink })
    ] })
  ] }) });
}
export {
  PostPage as component
};
