import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { u as useLang } from "./router-CqAZIbAQ.mjs";
import { C as ConsultForm } from "./ConsultForm-BCmK23_O.mjs";
import "./index.mjs";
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
import "./lead.functions-DlCOXqAM.mjs";
import "./createSsrRpc-CHXKE3FY.mjs";
import "./leadInput-rydJx54J.mjs";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
const COPY = {
  pl: {
    eyebrow: "BEZPŁATNA KONSULTACJA · 30 MIN",
    h1: "Pokaż mi proces, który zjada najwięcej czasu",
    lead: "W 30 minut przejdziemy przez jeden proces w Twojej firmie. Powiem wprost, co warto zautomatyzować, czego nie ruszać i od czego zacząć. Bez zobowiązań i bez prezentacji sprzedażowej.",
    prepTitle: "Jak się przygotować",
    prep: [{
      title: "Wybierz jeden proces",
      body: "Ten, o który najczęściej ktoś pyta albo który najczęściej się sypie: faktury, wyceny, zamówienia, raport w arkuszu."
    }, {
      title: "Policz go z grubsza",
      body: "Ile razy w tygodniu, ile osób, ile minut za każdym razem. Wystarczy szacunek, dokładne liczby ustalimy razem."
    }, {
      title: "Miej przykład pod ręką",
      body: "Jeden dokument, arkusz albo mail, na którym ten proces dziś stoi. Na przykładzie widać więcej niż w opisie."
    }],
    getTitle: "Co wyniesiesz z rozmowy",
    get: ["Ocenę, czy ten proces w ogóle warto automatyzować, oraz uczciwe „nie”, jeśli rachunek nie wychodzi", "Kolejność kroków: co najpierw, co później, co zostawić ludziom", "Rozeznanie, czy wystarczy mniejsze wdrożenie, czy potrzebny jest większy zespół (z rzeszowskim software house'em CetusPro)"],
    formTitle: "Umów konsultację"
  },
  en: {
    eyebrow: "FREE CONSULTATION · 30 MIN",
    h1: "Show me the process that eats the most time",
    lead: "In 30 minutes we go through one process in your company. I will tell you plainly what is worth automating, what to leave alone and where to start. No commitment and no sales deck.",
    prepTitle: "How to prepare",
    prep: [{
      title: "Pick one process",
      body: "The one people ask about most, or the one that breaks most often: invoices, quotes, orders, the report in a spreadsheet."
    }, {
      title: "Size it roughly",
      body: "How many times a week, how many people, how many minutes each time. An estimate is enough; we will pin the numbers down together."
    }, {
      title: "Have an example ready",
      body: "One document, spreadsheet or email the process runs on today. An example shows more than a description."
    }],
    getTitle: "What you leave with",
    get: ["A view on whether this process is worth automating at all, and an honest “no” if the numbers do not work", "An order of steps: what first, what later, what to leave with people", "A sense of whether a small build is enough or a bigger team is needed (with CetusPro, a Rzeszów software house)"],
    formTitle: "Book the consultation"
  }
};
function ContactPage() {
  const [lang] = useLang("pl");
  const c = COPY[lang];
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "svc-page kontakt-page", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "svc-head", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "svc-eyebrow", children: c.eyebrow }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "svc-h1", children: c.h1 }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "svc-lead", children: c.lead })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kontakt-grid", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kontakt-info", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "kontakt-h2", children: c.prepTitle }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "kontakt-steps", children: c.prep.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: p.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: p.body })
        ] }, p.title)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "kontakt-h2", children: c.getTitle }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "kontakt-get", children: c.get.map((g) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: g }, g)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kontakt-card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "kontakt-h2", children: c.formTitle }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ConsultForm, { lang, source: "/kontakt", idPrefix: "kontakt" })
      ] })
    ] })
  ] }) });
}
export {
  ContactPage as component
};
