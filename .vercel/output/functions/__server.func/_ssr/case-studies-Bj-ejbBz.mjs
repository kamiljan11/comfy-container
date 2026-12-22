import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { d as useRouterState, L as Link } from "../_libs/tanstack__react-router.mjs";
import { o as openStudy, h as hashToId } from "./caseStudyHash-DLCl2q8v.mjs";
import { u as useLang, C as CASE_STUDIES, S as SECONDARY, F as FEATURED } from "./router-CqAZIbAQ.mjs";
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
function readMins(cs) {
  const words = [cs.problem, cs.context, cs.myRole, cs.build, cs.evals, cs.limitations, cs.results, cs.principle, ...cs.decisions.flatMap((d) => [d.decision, d.why, d.rejected, d.tradeoff])].join(" ").split(/\s+/).length;
  return Math.max(3, Math.round(words / 200));
}
const CS_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Kamil Jan Włodarczyk | Engineering Case Studies",
  url: "https://kamiljan.com/case-studies",
  hasPart: FEATURED.map((cs) => ({
    "@type": "Article",
    headline: cs.title,
    url: `https://kamiljan.com/case-studies#${cs.slug}`,
    author: {
      "@type": "Person",
      name: "Kamil Jan Włodarczyk"
    }
  }))
};
const UI = {
  en: {
    h1: "Case studies",
    intro: "Twenty-three projects, each written up the same way: the problem, the decisions I made and the alternatives I rejected, how I knew it worked, and what I'd do differently. Open any one to read it in full.",
    problem: "The problem",
    context: "Context & constraints",
    role: "My role.",
    decisions: "The decisions that mattered",
    why: "Why",
    rejected: "Rejected",
    tradeoff: "Trade-off",
    build: "Building & deploying it",
    evals: "How I knew it worked",
    limitations: "What didn't work",
    results: "Results & impact",
    principle: "What I'd carry forward",
    min: "min",
    backTop: "↑ Back to top",
    more: "More work",
    moreSub: "Shorter write-ups: same honesty, less depth."
  },
  pl: {
    h1: "Realizacje",
    intro: "Dwadzieścia trzy projekty, każdy opisany tak samo: problem, decyzje, które podjąłem, i alternatywy, które odrzuciłem, skąd wiedziałem, że działa, i co zrobiłbym inaczej. Otwórz dowolny, żeby przeczytać całość.",
    problem: "Problem",
    context: "Kontekst i ograniczenia",
    role: "Moja rola.",
    decisions: "Decyzje, które miały znaczenie",
    why: "Dlaczego",
    rejected: "Odrzucone",
    tradeoff: "Kompromis",
    build: "Budowa i wdrożenie",
    evals: "Skąd wiedziałem, że działa",
    limitations: "Co nie zadziałało",
    results: "Wyniki i wpływ",
    principle: "Co zabieram dalej",
    min: "min",
    backTop: "↑ Do góry",
    more: "Więcej prac",
    moreSub: "Krótsze opisy: ta sama szczerość, mniej głębi."
  }
};
const PROOF_LINKS = {
  "journeyiceland.is": "https://www.journeyiceland.is",
  "flyt.is": "https://flyt.is",
  "quickfix.is": "https://quickfix.is",
  "reykjawwwik.is": "https://reykjawwwik.is",
  "garage.mountaincar.is": "https://garage.mountaincar.is",
  "mountaincar.is": "https://mountaincar.is",
  "kamiljan.com/case-studies": "https://kamiljan.com/case-studies",
  "github.com/kamiljan11/code-reading-quest": "https://github.com/kamiljan11/code-reading-quest"
};
const PROOF_RE = new RegExp(`(${Object.keys(PROOF_LINKS).sort((a, b) => b.length - a.length).map((d) => d.replace(/[.\\/]/g, "\\$&")).join("|")})`, "g");
function linkify(p, key) {
  const segs = p.split(PROOF_RE);
  if (segs.length === 1) return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: p }, key);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: segs.map((seg, i) => PROOF_LINKS[seg] ? /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: PROOF_LINKS[seg], target: "_blank", rel: "noopener noreferrer", children: seg }, i) : seg) }, key);
}
function Paras({
  text
}) {
  const parts = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: parts.map((p, i) => linkify(p, i)) });
}
function CaseStudiesPage() {
  const [lang] = useLang("en");
  const t = UI[lang];
  const studies = CASE_STUDIES[lang];
  const hash = useRouterState({
    select: (s) => s.location.hash
  });
  reactExports.useEffect(() => {
    openStudy(hashToId(hash), document);
    const onHashChange = () => {
      openStudy(hashToId(window.location.hash), document);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [hash]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "cv-page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "read-progress", "aria-hidden": "true" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("script", { type: "application/ld+json", dangerouslySetInnerHTML: {
      __html: JSON.stringify(CS_SCHEMA)
    } }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "cs-head", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: t.h1 }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "cs-intro", children: t.intro })
    ] }),
    studies.map((cs, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("details", { id: cs.slug, className: "cs-fold", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("summary", { className: "cs-fold-sum", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cs-fold-num", children: String(i + 1).padStart(2, "0") }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "cs-fold-headline", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: cs.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "cs-fold-preview-inline", children: cs.resultsPreview }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "cs-fold-meta", children: [
            cs.stack.slice(0, 3).map((s) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cs-tag", children: s }, s)),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "cs-fold-time", children: [
              readMins(cs),
              " ",
              t.min
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cs-chev", "aria-hidden": "true", children: "▾" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "cs-fold-body", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cs-stack cs-fold-stack", children: cs.stack.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cs-tag", children: s }, s)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cs-sec", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: t.problem }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Paras, { text: cs.problem })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cs-sec", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: t.context }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Paras, { text: cs.context }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "cs-role", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: t.role }),
            " ",
            cs.myRole
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cs-sec", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: t.decisions }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "cs-decisions", children: cs.decisions.map((d, i2) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "cs-decision", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "cs-d-head", children: d.decision }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "cs-d-line", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cs-d-label", children: t.why }),
              " ",
              d.why
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "cs-d-line", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cs-d-label cs-d-rej", children: t.rejected }),
              " ",
              d.rejected
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "cs-d-line", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cs-d-label cs-d-trade", children: t.tradeoff }),
              " ",
              d.tradeoff
            ] })
          ] }, i2)) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cs-sec", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: t.build }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Paras, { text: cs.build })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cs-sec", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: t.evals }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Paras, { text: cs.evals })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cs-sec", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: t.limitations }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Paras, { text: cs.limitations })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cs-sec", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: t.results }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Paras, { text: cs.results })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cs-sec", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: t.principle }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Paras, { text: cs.principle })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "#top", className: "cs-back-top", onClick: (e) => {
          e.preventDefault();
          window.scrollTo({
            top: 0,
            behavior: "smooth"
          });
        }, children: t.backTop })
      ] })
    ] }, cs.slug)),
    SECONDARY.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cs-more", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "cs-more-h", children: t.more }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "cs-more-sub", children: t.moreSub }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cs-more-grid", children: SECONDARY.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "cs-card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: s.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: s.summary }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cs-stack", children: s.stack.map((t2) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cs-tag", children: t2 }, t2)) })
      ] }, s.slug)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "cs-foot", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
        "Want the depth behind any of these?",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "mailto:hello@kamiljan.com", children: "hello@kamiljan.com" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/", className: "cv-back", children: "← back to kamiljan.com" })
    ] })
  ] });
}
export {
  CaseStudiesPage as component
};
