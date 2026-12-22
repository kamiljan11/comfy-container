import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as Route$4, v as getEntry, E as ENTRIES } from "./router-CqAZIbAQ.mjs";
import { T as TITLE, u as ui } from "./pl-CnXJZMxx.mjs";
import { N as NoEnglishYet, S as SlowniczekPwa, a as EntryView, I as InstallButton } from "./SlowniczekPwa-65BAbLaY.mjs";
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
import "../_libs/lucide-react.mjs";
import "../_libs/zod.mjs";
function EntryPage() {
  const {
    slug
  } = Route$4.useParams();
  const e = getEntry(slug);
  if (!e) return null;
  const i = ENTRIES.findIndex((x) => x.slug === slug);
  const prev = ENTRIES[i - 1];
  const next = ENTRIES[i + 1];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "slw-page", lang: "pl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(NoEnglishYet, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsx(SlowniczekPwa, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-wrap slw-entry-page", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "slw-crumbs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/slowniczek", children: [
          "← ",
          ui.back
        ] }),
        " · ",
        TITLE
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(EntryView, { e }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-report", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/slowniczek", search: {
        zglos: "blad",
        haslo: e.slug
      }, hash: "zglos", children: ui.reportError }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(InstallButton, { compact: true }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("nav", { className: "slw-pager", "aria-label": ui.pagerNav, children: [
        prev ? /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/slowniczek/$slug", params: {
          slug: prev.slug
        }, rel: "prev", children: [
          "← ",
          prev.haslo
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", {}),
        next && /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/slowniczek/$slug", params: {
          slug: next.slug
        }, rel: "next", children: [
          next.haslo,
          " →"
        ] })
      ] })
    ] })
  ] });
}
export {
  EntryPage as component
};
