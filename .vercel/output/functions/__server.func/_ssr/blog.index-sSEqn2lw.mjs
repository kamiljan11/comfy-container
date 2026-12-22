import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { u as useLang, P as POSTS } from "./router-CqAZIbAQ.mjs";
import { f as formatDate } from "./formatDate-BylTQS6u.mjs";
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
const COPY = {
  pl: {
    eyebrow: "BLOG",
    h1: "Dzielę się tym, co robię z AI",
    lead: "Czego się uczę, nad czym pracuję i wdrożenia, którymi mogę się podzielić publicznie.",
    read: "Czytaj",
    source: "Opublikowane na"
  },
  en: {
    eyebrow: "BLOG",
    h1: "Sharing what I'm building with AI",
    lead: "What I'm learning, what I'm working on, and public implementations I can share.",
    read: "Read",
    source: "Published on"
  }
};
function BlogPage() {
  const [lang] = useLang("pl");
  const c = COPY[lang];
  const posts = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "svc-page blog-page", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "svc-head", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "svc-eyebrow", children: c.eyebrow }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "svc-h1", children: c.h1 }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "svc-lead", children: c.lead })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "blog-list", children: posts.map((p) => {
      const b = p.body[lang];
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "blog-item", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/blog/$slug", params: {
          slug: p.slug
        }, className: "blog-thumb", tabIndex: -1, "aria-hidden": "true", children: /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: p.cover.src, alt: p.cover.alt[lang], width: p.cover.width, height: p.cover.height, loading: "lazy", decoding: "async" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("time", { dateTime: p.date, children: formatDate(p.date, lang) }),
        p.external && // the full text lives on another site (ADR 0007); the card
        // still opens our teaser, which links out in a new tab
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "blog-source", children: [
          c.source,
          " ",
          p.external.source
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/blog/$slug", params: {
          slug: p.slug
        }, children: b.title }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: b.description }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/blog/$slug", params: {
          slug: p.slug
        }, className: "blog-more", children: [
          c.read,
          " →"
        ] })
      ] }, p.slug);
    }) })
  ] }) });
}
export {
  BlogPage as component
};
