import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { u as useLang, A as AREAS } from "./router-CqAZIbAQ.mjs";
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
  en: {
    eyebrow: "AREAS",
    h1: "Where automation lands in a company",
    lead: "Six places where the same kinds of work show up: sales, customer service, administration, HR, data, and the processes that fit no template.",
    cta: "Not sure where to start?",
    button: "Book a free consultation",
    ctaLead: "One conversation is usually enough to see which area to start with."
  },
  pl: {
    eyebrow: "OBSZARY",
    h1: "Gdzie w firmie ląduje automatyzacja",
    lead: "Sześć miejsc, w których pojawia się ta sama praca: sprzedaż, obsługa klienta, administracja, HR, dane i procesy, do których nie pasuje żaden szablon.",
    cta: "Nie wiesz, od czego zacząć?",
    button: "Umów bezpłatną konsultację",
    ctaLead: "Jedna rozmowa zwykle wystarcza, żeby zobaczyć, od którego obszaru zacząć."
  }
};
function AreasIndex() {
  const [lang] = useLang("pl");
  const c = COPY[lang];
  const list = AREAS[lang];
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "svc-page", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "svc-head", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "svc-eyebrow", children: c.eyebrow }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: c.h1 }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "svc-lead", children: c.lead })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "svc-index-grid", children: list.map((a, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/obszary/$slug", params: {
      slug: a.slug
    }, className: "svc-index-card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "svc-index-num", children: String(i + 1).padStart(2, "0") }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "svc-index-body", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "svc-index-title", children: a.navLabel }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "svc-index-sub", children: a.h1 })
      ] })
    ] }, a.slug)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "svc-cta", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: c.cta }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: c.ctaLead }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { className: "btn-primary", to: "/kontakt", children: c.button })
    ] })
  ] }) });
}
export {
  AreasIndex as component
};
