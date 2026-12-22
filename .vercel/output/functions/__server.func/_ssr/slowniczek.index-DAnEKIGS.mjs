import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { i as Route$5, w as wordOfDay, j as dayKey, l as listFilter, k as searchEntries, m as countByCategory, E as ENTRIES, n as groupAZ, o as CATEGORY_IDS, q as CATEGORIES, c as SOCIAL, r as pickRandom } from "./router-CqAZIbAQ.mjs";
import { u as ui, T as TITLE, h as hero, L as LEVEL_NAMES, b as LEVELS, f as form, d as CONSENT_TEXT } from "./pl-CnXJZMxx.mjs";
import { N as NoEnglishYet, S as SlowniczekPwa, E as EntryMeta, I as InstallButton } from "./SlowniczekPwa-65BAbLaY.mjs";
import { s as suggestSlowniczekWord } from "./slowniczek.functions-CmNAGqTI.mjs";
import "./index.mjs";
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
import "./createSsrRpc-CHXKE3FY.mjs";
import "./waitlistInput-D865ftYs.mjs";
import "./suggestInput-DlsVewDv.mjs";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
const FIELD_OF = {
  "bad-word": "slw-word",
  "bad-email": "slw-email",
  "no-consent": "slw-consent"
};
const focusOnMount = (el) => el?.focus();
function SuggestForm({
  kind: initialKind,
  word: initialWord
}) {
  const [kind, setKind] = reactExports.useState(initialKind);
  const [email, setEmail] = reactExports.useState("");
  const [status, setStatus] = reactExports.useState("idle");
  const [error, setError] = reactExports.useState("");
  const [done, setDone] = reactExports.useState("no-email");
  reactExports.useEffect(() => {
    if (!error) return;
    document.getElementById(FIELD_OF[error] ?? "slw-form-error")?.focus();
  }, [error]);
  async function onSubmit(ev) {
    ev.preventDefault();
    const f = ev.currentTarget;
    const data = new FormData(f);
    setError("");
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setStatus("error");
      setError("offline");
      return;
    }
    setStatus("sending");
    try {
      const r = await suggestSlowniczekWord({
        data: {
          kind,
          word: String(data.get("word") || ""),
          context: String(data.get("context") || ""),
          email: String(data.get("email") || ""),
          consent: data.get("consent") ? "on" : "",
          hp: String(data.get("website") || "")
        }
      });
      if (r.ok) {
        setDone(r.thanksFailed ? "mail-failed" : r.confirmSent ? "email" : "no-email");
        setStatus("sent");
        f.reset();
        setEmail("");
      } else {
        setStatus("error");
        setError(r.error);
      }
    } catch (err) {
      console.error("[slowniczek] suggestion submit failed", err);
      setStatus("error");
      setError("other");
    }
  }
  if (status === "sent") {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-form slw-done", role: "status", tabIndex: -1, ref: focusOnMount, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: form.doneTitle }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: done === "email" ? form.doneEmail : done === "mail-failed" ? form.doneMailFailed : form.doneNoEmail }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "slw-btn slw-btn-2", onClick: () => setStatus("idle"), children: form.again })
    ] });
  }
  const fieldId = error ? FIELD_OF[error] : void 0;
  const errIdFor = (id) => `${id}-error`;
  const describe = (id, hint) => {
    const ids = [hint, fieldId === id ? errIdFor(id) : void 0].filter(Boolean).join(" ");
    return {
      ...ids ? { "aria-describedby": ids } : {},
      ...fieldId === id ? { "aria-invalid": true } : {}
    };
  };
  const fieldError = (id) => status === "error" && error && fieldId === id ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { id: errIdFor(id), className: "slw-error slw-field-error", role: "alert", children: form.errors[error] }) : null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "slw-form", onSubmit, noValidate: true, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { className: "slw-kind", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("legend", { children: form.kindLabel }),
      Object.keys(form.kinds).map((k) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "slw-chip", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "radio",
            name: "kind",
            value: k,
            checked: kind === k,
            onChange: () => setKind(k)
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: form.kinds[k] })
      ] }, k))
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "slw-field", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: form.wordLabel[kind] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          id: "slw-word",
          name: "word",
          type: "text",
          required: true,
          maxLength: 60,
          defaultValue: initialWord,
          autoComplete: "off",
          ...describe("slw-word")
        }
      )
    ] }),
    fieldError("slw-word"),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "slw-field", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: form.contextLabel[kind] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("textarea", { id: "slw-context", name: "context", maxLength: 500, rows: 3 })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "slw-field", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: form.emailLabel }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          id: "slw-email",
          name: "email",
          type: "email",
          maxLength: 254,
          autoComplete: "email",
          value: email,
          onChange: (e) => setEmail(e.target.value),
          ...describe("slw-email", "slw-email-hint")
        }
      )
    ] }),
    fieldError("slw-email"),
    /* @__PURE__ */ jsxRuntimeExports.jsx("small", { id: "slw-email-hint", className: "slw-hint", children: form.emailHint }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "slw-consent", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          id: "slw-consent",
          name: "consent",
          type: "checkbox",
          required: email.trim() !== "",
          ...describe("slw-consent")
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: CONSENT_TEXT })
    ] }),
    fieldError("slw-consent"),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "slw-hp", "aria-hidden": "true", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { children: [
      form.hpLabel,
      /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "website", type: "text", tabIndex: -1, autoComplete: "off" })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: "slw-btn", disabled: status === "sending", children: status === "sending" ? form.sending : form.submit[kind] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("small", { className: "slw-hint", children: [
      form.note,
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/polityka-prywatnosci", children: form.privacy })
    ] }),
    status === "error" && error && !fieldId && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { id: "slw-form-error", className: "slw-error", role: "alert", tabIndex: -1, children: form.errors[error] })
  ] });
}
const NONE = {
  q: "",
  level: "all"
};
function SlowniczekPage() {
  const {
    day
  } = Route$5.useLoaderData();
  const {
    zglos,
    haslo,
    dzial
  } = Route$5.useSearch();
  const navigate = Route$5.useNavigate();
  const [current, setCurrent] = reactExports.useState(() => wordOfDay(ENTRIES, day));
  const [isToday, setIsToday] = reactExports.useState(true);
  const [n, setN] = reactExports.useState(NONE);
  const f = {
    ...n,
    category: dzial ?? "all"
  };
  const listRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    const today = dayKey(/* @__PURE__ */ new Date());
    if (today !== day) setCurrent(wordOfDay(ENTRIES, today));
  }, [day]);
  const shown = listFilter(f);
  const results = reactExports.useMemo(() => {
    const s = listFilter({
      q: n.q,
      level: n.level,
      category: dzial ?? "all"
    });
    return s ? searchEntries(ENTRIES, s) : [];
  }, [n.q, n.level, dzial]);
  const counts = reactExports.useMemo(() => countByCategory(ENTRIES, n.level), [n.level]);
  const searching = n.q.trim() !== "";
  const groups = reactExports.useMemo(() => searching ? [{
    letter: "",
    entries: results
  }] : groupAZ(results), [results, searching]);
  const tilesRef = reactExports.useRef(null);
  function openCategory(c) {
    void navigate({
      search: (s) => ({
        ...s,
        dzial: c
      }),
      resetScroll: false
    });
    setN({
      ...n,
      q: ""
    });
    requestAnimationFrame(() => {
      const target = c ? listRef.current : tilesRef.current;
      target?.focus({
        preventScroll: true
      });
      target?.scrollIntoView({
        block: "start"
      });
    });
  }
  const reportFor = haslo ? ENTRIES.find((e) => e.slug === haslo)?.haslo ?? "" : "";
  const [drawFrom, setDrawFrom] = reactExports.useState(() => new Set(CATEGORY_IDS));
  function toggleDraw(c) {
    const next = new Set(drawFrom);
    if (next.has(c)) next.delete(c);
    else next.add(c);
    setDrawFrom(next);
  }
  function onRandom() {
    const pool = ENTRIES.filter((e) => drawFrom.has(e.kategoria));
    const next = pickRandom(pool, current?.slug, Math.random());
    if (!next) return;
    setCurrent(next);
    setIsToday(false);
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "slw-page", lang: "pl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(NoEnglishYet, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsx(SlowniczekPwa, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsx("header", { className: "slw-mast", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "slw-vol", children: [
        ui.volume,
        " · ",
        ui.count(ENTRIES.length)
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "slw-title", children: TITLE }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-sub", children: hero.sub }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-plain", children: hero.plain })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "slw-wrap slw-top", "aria-label": ui.dayLabel, children: [
      current && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-day", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-day-label", children: isToday ? ui.dayLabel : ui.randomLabel }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "slw-head", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/slowniczek/$slug", params: {
          slug: current.slug
        }, children: current.haslo }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(EntryMeta, { e: current }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-short", children: current.krotko }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-pair slw-pair-day", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "slw-weak", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
              ui.weak,
              ":"
            ] }),
            " ",
            current.prompty[0].slabo
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "slw-better", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
              ui.better,
              ":"
            ] }),
            " ",
            current.prompty[0].lepiej
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-actions", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "slw-btn", onClick: onRandom, disabled: drawFrom.size === 0, children: ui.random }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { className: "slw-btn slw-btn-2", to: "/slowniczek/$slug", params: {
            slug: current.slug
          }, children: ui.open })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { className: "slw-draw", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("legend", { children: ui.drawFrom }),
          CATEGORY_IDS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "slw-chip", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: drawFrom.has(c), onChange: () => toggleDraw(c) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: CATEGORIES[c].label })
          ] }, c)),
          drawFrom.size === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("small", { className: "slw-hint", children: ui.drawNone })
        ] })
      ] }, current.slug),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-intro", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-lead", children: hero.lead }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: hero.more }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "slw-series", children: [
          hero.series,
          " ",
          hero.followBefore,
          /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: SOCIAL.youtube, target: "_blank", rel: "noopener noreferrer", children: hero.followLink }),
          hero.followAfter
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(InstallButton, {})
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "slw-wrap slw-browse", "aria-labelledby": "slw-az", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "slw-az", className: "slw-h2", ref: tilesRef, tabIndex: -1, children: ui.azLabel }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-filters", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "slw-search", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: ui.searchLabel }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { id: "slw-q", type: "search", value: f.q, placeholder: ui.searchPlaceholder, onChange: (e) => setN({
            ...n,
            q: e.target.value
          }), autoComplete: "off", enterKeyHint: "search" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "slw-select", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: ui.levelLabel }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { id: "slw-lvl", value: String(n.level), onChange: (e) => setN({
            ...n,
            level: e.target.value === "all" ? "all" : Number(e.target.value)
          }), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: ui.all }),
            [1, 2, 3].map((l) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: l, children: LEVEL_NAMES[l] }, l))
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("details", { className: "slw-levels", id: "poziomy", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("summary", { children: LEVELS.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { children: [1, 2, 3].map((l) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: LEVELS[l] }, l)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: LEVELS.order })
      ] }),
      !shown ? /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "slw-tiles", "aria-label": ui.categoriesNav, children: CATEGORY_IDS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", className: "slw-tile", onClick: () => openCategory(c), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "slw-tile-name", children: CATEGORIES[c].label }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "slw-tile-count", children: ui.count(counts[c]) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "slw-tile-hint", children: CATEGORIES[c].hint })
      ] }) }, c)) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-listhead", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "slw-h3", ref: listRef, tabIndex: -1, children: searching ? ui.results : CATEGORIES[f.category].label }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-count", "aria-live": "polite", children: ui.count(results.length) }),
          !searching && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "slw-back", onClick: () => openCategory(void 0), children: ui.allCategories })
        ] }),
        results.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "slw-empty", children: [
          ui.empty,
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "#zglos", children: form.title })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          !searching && groups.length > 3 && /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { className: "slw-letters", "aria-label": ui.lettersNav, children: groups.map((g) => /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: `#litera-${g.letter}`, children: g.letter }, g.letter)) }),
          groups.map((g) => /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "slw-group", id: g.letter ? `litera-${g.letter}` : void 0, children: [
            g.letter && /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "slw-letter", children: g.letter }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "slw-list", children: g.entries.map((e) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/slowniczek/$slug", params: {
              slug: e.slug
            }, className: "slw-item", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "slw-item-head", children: e.haslo }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "slw-item-meta", children: [
                e.czescMowy,
                " · ",
                CATEGORIES[e.kategoria].label,
                " ·",
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("abbr", { title: LEVELS[e.poziom], children: ui.levelShort(e.poziom) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "slw-item-short", children: e.krotko })
            ] }) }, e.slug)) })
          ] }, g.letter || "wyniki"))
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "slw-wrap slw-contrib", id: "zglos", "aria-labelledby": "slw-form-h", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "slw-form-h", className: "slw-h2", children: form.title }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: form.lead }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(SuggestForm, { kind: zglos ?? "slowo", word: reportFor })
    ] })
  ] });
}
export {
  SlowniczekPage as component
};
