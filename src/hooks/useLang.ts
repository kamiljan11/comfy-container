import { useCallback, useEffect, useSyncExternalStore } from "react";
import { type Lang } from "../i18n";

/**
 * One language for the whole site. The header lives in __root and every page
 * reads the same value, so a switch in the header changes the page under it.
 * Each route used to keep its own useState copy; with a global header that
 * would have meant flipping the flag without changing a word of the page.
 *
 * Resolution order: ?lang= in the URL, then localStorage, then the browser.
 * A language that arrived through ?lang= is saved as well, so following a
 * plain link to another page keeps it.
 *
 * `ssrDefault` is what the server renders, before any of that is knowable.
 * It matters for search: the service pages carry Polish slugs and Polish meta,
 * so rendering English body copy underneath would hand Google a page whose
 * title and content disagree about their language. Hydration renders the
 * server value first, then switches to the reader's own preference.
 */

const KEY = "kj-lang";

const isLang = (v: string | null | undefined): v is Lang => v === "en" || v === "pl";

/** Pure: which language a visit resolves to. Exported for tests. */
export function resolveLang(search: string, saved: string | null, browser: string): Lang {
  const fromUrl = new URLSearchParams(search).get("lang");
  if (isLang(fromUrl)) return fromUrl;
  if (isLang(saved)) return saved;
  return browser.toLowerCase().startsWith("pl") ? "pl" : "en";
}

/** Pure: what the server renders on a given path. Polish-first pages are the
 *  ones with Polish slugs and Polish meta. Exported for tests.
 *  The language in the address (?lang=en) counts on the server already, so a
 *  shared English link has an English title and text. Not on /kurs and
 *  /slowniczek: the course is only in Polish, the dictionary has its own rule.
 *  A chapter of the books without a language is English, like its title. */
export function ssrLangFor(pathname: string, search?: { lang?: unknown }): Lang {
  if (
    pathname === "/" ||
    /^\/(uslugi|obszary|kontakt|blog|o-mnie|ksiazki|polityka-prywatnosci|case-studies)(\/|$)/.test(
      pathname,
    )
  ) {
    if (search?.lang === "en" || search?.lang === "pl") return search.lang;
    if (/^\/ksiazki\/./.test(pathname)) return "en";
  }
  return /^\/(uslugi|obszary|kontakt|blog|o-mnie|ksiazki|polityka-prywatnosci|kurs|slowniczek)(\/|$)/.test(
    pathname,
  )
    ? "pl"
    : "en";
}

let current: Lang | null = null;
// true when the reader picked the language (the address or a saved choice), false when it only
// follows the browser's language
let chosen = false;
const listeners = new Set<() => void>();

function persist(lang: Lang) {
  try {
    localStorage.setItem(KEY, lang);
  } catch (err) {
    // private mode / blocked storage: the choice still holds for this page view
    console.warn("[lang] could not save the language choice", err);
  }
}

function readSaved(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // blocked storage reads as "nothing saved", same as a first visit
  }
}

function snapshot(): Lang {
  if (current) return current;
  const saved = readSaved();
  const inUrl = isLang(new URLSearchParams(window.location.search).get("lang"));
  current = resolveLang(window.location.search, saved, navigator.language);
  chosen = inUrl || isLang(saved);
  if (inUrl) persist(current);
  return current;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function setLang(next: Lang) {
  current = next;
  chosen = true;
  persist(next);
  listeners.forEach((fn) => fn());
}

function isChosen(): boolean {
  snapshot();
  return chosen;
}

/** The store behind useLang, exported so its behaviour is testable without a DOM. */
export const langStore = { get: snapshot, set: setLang, subscribe, chosen: isChosen };

/**
 * Whether the reader picked the language (address, saved choice or the switch) rather than getting
 * the browser's. For pages that must not change language on their own: a search engine's browser
 * reports English, and a Polish page that switched for it would be indexed in English.
 */
export function useLangChosen(): boolean {
  return useSyncExternalStore(subscribe, isChosen, () => false);
}

export function useLang(ssrDefault: Lang = "en"): [Lang, () => void] {
  const lang = useSyncExternalStore(subscribe, snapshot, () => ssrDefault);

  // keep ?lang= in the address bar, so a shared link opens in the same language
  useEffect(() => {
    const u = new URL(window.location.href);
    if (u.searchParams.get("lang") !== lang) {
      u.searchParams.set("lang", lang);
      window.history.replaceState(window.history.state, "", u);
    }
  }, [lang]);

  const toggle = useCallback(() => setLang(snapshot() === "en" ? "pl" : "en"), []);
  return [lang, toggle];
}
