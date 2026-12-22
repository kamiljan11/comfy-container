import { j as jsxRuntimeExports, r as reactExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { u as useLang, y as SW_URL, z as SW_SCOPE, B as precacheUrls, E as ENTRIES, q as CATEGORIES, v as getEntry, D as installMode, x as linkMentions, G as isIos } from "./router-CqAZIbAQ.mjs";
import { u as ui, L as LEVEL_NAMES, b as LEVELS } from "./pl-CnXJZMxx.mjs";
function Linked({ text, self }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: linkMentions(text, ENTRIES, self).map(
    (p, i) => typeof p === "string" ? p : /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/slowniczek/$slug", params: { slug: p.slug }, className: "slw-mention", children: p.text }, i)
  ) });
}
function EntryMeta({ e }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "slw-meta", children: [
    e.wymowa && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "slw-say", children: [
      "/",
      e.wymowa,
      "/ "
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("i", { children: e.czescMowy }),
    e.en && e.en.toLowerCase() !== e.haslo.toLowerCase() && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      " ",
      "· ",
      ui.englishShort,
      " ",
      e.en
    ] }),
    e.inaczej && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      " ",
      "· ",
      ui.alsoCalled,
      " ",
      e.inaczej.join(", ")
    ] }),
    " · ",
    CATEGORIES[e.kategoria].label,
    " ·",
    " ",
    /* @__PURE__ */ jsxRuntimeExports.jsx("abbr", { title: LEVELS[e.poziom], children: LEVEL_NAMES[e.poziom] })
  ] });
}
function CopyButton({ text }) {
  const [label, setLabel] = reactExports.useState(ui.copy);
  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel(ui.copied);
    } catch (err) {
      console.warn("[slowniczek] clipboard refused", err);
      setLabel(ui.copyFailed);
    }
    window.setTimeout(() => setLabel(ui.copy), 2500);
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "slw-copy", onClick: onCopy, "aria-live": "polite", children: label });
}
function EntryView({ e, headingLevel = 1 }) {
  const H = headingLevel === 1 ? "h1" : "h2";
  const related = e.powiazane.map(getEntry).filter((x) => !!x);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "slw-entry", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(H, { className: "slw-head", children: e.haslo }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(EntryMeta, { e }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-short", children: e.krotko }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-long", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Linked, { text: e.dluzej, self: e.slug }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-why", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: ui.whyLabel }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: e.poCo })
    ] }),
    e.przyAi && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-why slw-why-ai", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: ui.whyAiLabel }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: e.przyAi })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "slw-prompts", children: e.prompty.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "slw-pair", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "slw-weak", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
          ui.weak,
          ":"
        ] }),
        " ",
        p.slabo
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-better", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
            ui.better,
            ":"
          ] }),
          " ",
          p.lepiej
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CopyButton, { text: p.lepiej })
      ] }),
      p.dlaczego && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-because", children: p.dlaczego })
    ] }, p.lepiej)) }),
    e.glebiej.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-deeper", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: ui.deeperLabel }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { children: e.glebiej.map((g) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
          LEVEL_NAMES[g.poziom],
          ":"
        ] }),
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx(Linked, { text: g.tekst, self: e.slug })
      ] }, g.poziom)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("dl", { className: "slw-foot", children: [
      related.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: ui.relatedLabel }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: related.map((r, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          i > 0 && ", ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/slowniczek/$slug", params: { slug: r.slug }, children: r.haslo })
        ] }, r.slug)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: ui.sourceLabel }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: e.zrodla.map((z, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        i > 0 && "; ",
        z.url ? /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: z.url, rel: "noopener noreferrer", target: "_blank", children: z.nazwa }) : z.nazwa
      ] }, z.nazwa)) })
    ] }),
    e.film && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("a", { className: "slw-film", href: e.film, rel: "noopener noreferrer", target: "_blank", children: ui.filmLabel }) })
  ] });
}
function SlowniczekPwa() {
  const [offline, setOffline] = reactExports.useState(false);
  reactExports.useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register(SW_URL, { scope: SW_SCOPE }).then(() => navigator.serviceWorker.ready).then((reg) => {
        const conn = navigator.connection;
        if (conn?.saveData) return;
        reg.active?.postMessage({
          type: "precache",
          urls: precacheUrls(ENTRIES.map((e) => e.slug))
        });
      }).catch((err) => console.warn("[slowniczek] service worker not registered", err));
    }
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  if (!offline) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-offline", role: "status", children: ui.offline });
}
let deferred = null;
let installed = false;
const listeners = /* @__PURE__ */ new Set();
const notify = () => listeners.forEach((l) => l());
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    notify();
  });
}
function currentMode() {
  if (typeof window === "undefined") return "none";
  const nav = navigator;
  return installMode({
    standalone: installed || window.matchMedia?.("(display-mode: standalone)").matches || nav.standalone === true,
    hasPrompt: deferred !== null,
    ios: isIos(nav.userAgent, nav.platform, nav.maxTouchPoints)
  });
}
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
function InstallButton({ compact = false }) {
  const mode = reactExports.useSyncExternalStore(subscribe, currentMode, () => "none");
  const [showIos, setShowIos] = reactExports.useState(false);
  if (mode === "none") return null;
  async function onClick() {
    if (mode === "ios") {
      setShowIos((v) => !v);
      return;
    }
    const ev = deferred;
    if (!ev) return;
    try {
      await ev.prompt();
      await ev.userChoice;
    } catch (err) {
      console.warn("[slowniczek] install prompt failed", err);
    }
    deferred = null;
    notify();
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: compact ? "slw-install slw-install-compact" : "slw-install", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        className: compact ? "slw-btn slw-btn-2" : "slw-btn",
        onClick,
        "aria-expanded": mode === "ios" ? showIos : void 0,
        children: ui.install
      }
    ),
    !compact && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "slw-install-hint", children: ui.installHint }),
    mode === "ios" && showIos && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-install-ios", children: ui.installIos })
  ] });
}
function NoEnglishYet() {
  const [lang] = useLang("pl");
  if (lang !== "en") return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-noen", lang: "en", role: "note", children: ui.noEnglishYet });
}
export {
  EntryMeta as E,
  InstallButton as I,
  NoEnglishYet as N,
  SlowniczekPwa as S,
  EntryView as a
};
