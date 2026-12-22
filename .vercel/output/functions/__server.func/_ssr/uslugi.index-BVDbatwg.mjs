import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { u as useLang, b as SERVICES } from "./router-CqAZIbAQ.mjs";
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
    eyebrow: "SERVICES",
    h1: "What I build for companies",
    lead: "Six kinds of work. Each one is running at a client right now, and each page says where it stops working, including when I would tell you not to build it.",
    cta: "Talk it through",
    button: "Book a free consultation",
    ctaLead: "One conversation is usually enough to see whether there is anything worth automating."
  },
  pl: {
    eyebrow: "USŁUGI",
    h1: "Co buduję dla firm",
    lead: "Sześć rodzajów pracy. Każdy działa dziś u któregoś klienta, a na każdej stronie piszę, gdzie się kończy sens, łącznie z sytuacjami, w których odradzam wdrożenie.",
    cta: "Porozmawiajmy",
    button: "Umów bezpłatną konsultację",
    ctaLead: "Jedna rozmowa zwykle wystarcza, żeby zobaczyć, czy jest tu w ogóle co automatyzować."
  }
};
function ServicesIndex() {
  const [lang] = useLang("pl");
  const c = COPY[lang];
  const list = SERVICES[lang];
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "svc-page", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "svc-head", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "svc-eyebrow", children: c.eyebrow }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: c.h1 }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "svc-lead", children: c.lead })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "svc-index-grid", children: list.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/uslugi/$slug", params: {
      slug: s.slug
    }, className: "svc-index-card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "svc-index-num", children: String(i + 1).padStart(2, "0") }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "svc-index-body", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "svc-index-title", children: s.navLabel }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "svc-index-sub", children: s.h1 })
      ] })
    ] }, s.slug)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "svc-cta", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: c.cta }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: c.ctaLead }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { className: "btn-primary", to: "/kontakt", children: c.button })
    ] })
  ] }) });
}
export {
  ServicesIndex as component
};
